//! Query mutations: importing a result the analyst ran in their own SIEM, and
//! marking a proposal skipped or inconclusive.

use axum::{
    extract::{Form, Path, State},
    http::HeaderMap,
    response::{IntoResponse, Response},
    Json,
};
use serde::Deserialize;

use crate::{
    audit::audit,
    engine,
    repo,
    routes::{error_page, AppState},
};

const MAX_RESULT_BYTES: usize = 900_000;

#[derive(Deserialize)]
pub struct ImportForm {
    pub result_json: String,
}

pub async fn import(
    State(state): State<AppState>,
    headers: HeaderMap,
    Path(id): Path<String>,
    Form(form): Form<ImportForm>,
) -> Response {
    let Some(query) = ({
        let conn = state.db.lock();
        repo::find_query(&conn, &id)
    }) else {
        return error_page(axum::http::StatusCode::NOT_FOUND, "Requête introuvable.", "/");
    };
    let back = format!("/cases/{}", query.investigation_id);

    let wants_json = headers
        .get(axum::http::header::ACCEPT)
        .and_then(|value| value.to_str().ok())
        .map(|accept| accept.contains("application/json"))
        .unwrap_or(false);

    let reject = |message: &str| -> Response {
        if wants_json {
            return (
                axum::http::StatusCode::BAD_REQUEST,
                Json(serde_json::json!({ "ok": false, "error": message })),
            )
                .into_response();
        }
        error_page(axum::http::StatusCode::BAD_REQUEST, message, &back)
    };

    {
        let conn = state.db.lock();
        if let Some(investigation) = repo::find_investigation(&conn, &query.investigation_id) {
            if investigation.status == "archived" {
                return reject("Investigation archivée : lecture seule.");
            }
        } else {
            return reject("Investigation introuvable.");
        }
    }
    if query.status == "skipped" {
        return reject("Une requête ignorée ne peut plus recevoir de résultat.");
    }
    if form.result_json.len() > MAX_RESULT_BYTES {
        return reject("Le résultat dépasse 900 Ko : SOCIA refuse les documents plus volumineux.");
    }

    // Deterministic description; a 0 is never read as absence of activity.
    let Ok((summary, row_count, meta_json)) = engine::describe_imported_result(&form.result_json) else {
        return reject("JSON invalide : collez la sortie brute de votre SIEM.");
    };

    {
        let conn = state.db.lock();
        let stored = repo::import_query_result(
            &conn,
            &query.id,
            &query.investigation_id,
            form.result_json.trim(),
            &meta_json,
            &summary,
            row_count,
        );
        match stored {
            Ok(()) => {
                audit(
                    &conn,
                    "result.imported",
                    "query",
                    &query.id,
                    Some(&query.investigation_id),
                    serde_json::json!({
                        "rowCount": row_count,
                        "resultChars": form.result_json.chars().count(),
                    }),
                );
            }
            Err(error) => {
                tracing::error!(%error, "import result failed");
                return reject("Enregistrement impossible.");
            }
        }
    }

    let location = back.clone();
    if wants_json {
        Json(serde_json::json!({ "ok": true, "location": location })).into_response()
    } else {
        axum::response::Redirect::to(&location).into_response()
    }
}

#[derive(Deserialize)]
pub struct StatusForm {
    pub status: String,
}

pub async fn set_status(
    State(state): State<AppState>,
    Path(id): Path<String>,
    Form(form): Form<StatusForm>,
) -> Response {
    let allowed = ["proposed", "skipped", "inconclusive"];
    if !allowed.contains(&form.status.as_str()) {
        return error_page(axum::http::StatusCode::BAD_REQUEST, "Statut inconnu.", "/");
    }
    let investigation_id = {
        let conn = state.db.lock();
        let Some(query) = repo::find_query(&conn, &id) else {
            return error_page(axum::http::StatusCode::NOT_FOUND, "Requête introuvable.", "/");
        };
        if let Some(investigation) = repo::find_investigation(&conn, &query.investigation_id) {
            if investigation.status == "archived" {
                return error_page(
                    axum::http::StatusCode::CONFLICT,
                    "Investigation archivée : lecture seule.",
                    &format!("/cases/{}", query.investigation_id),
                );
            }
        }
        let _ = repo::set_query_status(&conn, &query.id, &query.investigation_id, &form.status);
        audit(
            &conn,
            "query.status_changed",
            "query",
            &query.id,
            Some(&query.investigation_id),
            serde_json::json!({ "status": form.status }),
        );
        query.investigation_id
    };
    axum::response::Redirect::to(&format!("/cases/{investigation_id}")).into_response()
}

//! Case list, new case form, case creation.

use askama::Template;
use axum::{
    extract::{Form, State},
    http::HeaderMap,
    response::{IntoResponse, Redirect, Response},
};
use serde::Deserialize;

use crate::{
    audit::audit,
    domain::{alert, now_utc},
    ids::new_id,
    repo::{self, InvestigationRow},
    routes::{encode_query, error_page, AppState},
    views,
};

#[derive(askama::Template)]
#[template(path = "cases.html")]
pub struct CasesTemplate {
    pub stats: views::CaseStatsView,
    pub cases: Vec<views::CaseLine>,
    pub llama_label: String,
}

pub async fn list(State(state): State<AppState>) -> Response {
    let (items, stats) = {
        let conn = state.db.lock();
        (repo::list_cases(&conn), repo::case_stats(&conn))
    };
    let template = CasesTemplate {
        stats: views::CaseStatsView {
            draft: stats.draft,
            in_progress: stats.in_progress,
            concluded: stats.concluded,
            archived: stats.archived,
        },
        cases: items.iter().map(views::case_line).collect(),
        llama_label: state.cfg.model_label.clone(),
    };
    axum::response::Html(template.render().unwrap_or_default()).into_response()
}

#[derive(askama::Template)]
#[template(path = "new_case.html")]
pub struct NewCaseTemplate {
    pub error: Option<String>,
    pub llama_label: String,
}

#[derive(Deserialize)]
pub struct NewFormQuery {
    pub err: Option<String>,
}

pub async fn new_form(
    State(state): State<AppState>,
    axum::extract::Query(query): axum::extract::Query<NewFormQuery>,
) -> Response {
    axum::response::Html(
        NewCaseTemplate {
            error: query.err,
            llama_label: state.cfg.model_label.clone(),
        }
        .render()
        .unwrap_or_default(),
    )
    .into_response()
}

#[derive(Deserialize)]
pub struct NewCaseForm {
    pub alert_json: String,
    #[serde(default)]
    pub rule_definition: String,
    #[serde(default)]
    pub observations: String,
    #[serde(default)]
    pub prior_searches: String,
}

const MAX_ALERT_BYTES: usize = 1_500_000;

pub async fn create(
    State(state): State<AppState>,
    headers: HeaderMap,
    Form(form): Form<NewCaseForm>,
) -> Response {
    let error = validate_new_case(&form);
    let Some(error) = error else {
        return create_case(&state, &headers, &form).await;
    };
    if wants_json(&headers) {
        return (
            axum::http::StatusCode::BAD_REQUEST,
            axum::Json(serde_json::json!({ "ok": false, "error": error })),
        )
            .into_response();
    }
    Redirect::to(&format!("/cases/new?err={}", encode_query(&error))).into_response()
}

fn validate_new_case(form: &NewCaseForm) -> Option<String> {
    if form.alert_json.trim().is_empty() {
        return Some("Collez le JSON de l'alerte Elastic.".to_string());
    }
    if form.alert_json.len() > MAX_ALERT_BYTES {
        return Some("L'alerte dépasse 1,5 Mo : SOCIA refuse les documents plus volumineux.".to_string());
    }
    match alert::parse_alert_json(&form.alert_json) {
        Ok(_) => None,
        Err(error) => Some(error),
    }
}

async fn create_case(state: &AppState, headers: &HeaderMap, form: &NewCaseForm) -> Response {
    let Ok(value) = alert::parse_alert_json(&form.alert_json) else {
        return error_page(axum::http::StatusCode::BAD_REQUEST, "JSON invalide.", "/cases/new");
    };
    let summary = alert::summarize_alert(&value);
    let title = alert::alert_title(&summary);
    let now = now_utc();
    let row = InvestigationRow {
        id: new_id(),
        title,
        status: "draft".to_string(),
        severity: summary.severity.clone(),
        verdict: None,
        confidence: None,
        conclusion_justification: String::new(),
        model_label: state.cfg.model_label.clone(),
        alert_raw: form.alert_json.trim().to_string(),
        alert_summary_json: serde_json::to_string(&summary).unwrap_or_else(|_| "{}".to_string()),
        rule_definition: cap(&form.rule_definition, 20_000),
        observations: cap(&form.observations, 20_000),
        prior_searches: cap(&form.prior_searches, 20_000),
        current_analysis_id: None,
        created_at: now.clone(),
        updated_at: now.clone(),
        last_activity_at: now,
        closed_at: None,
    };
    let id = row.id.clone();
    let insert = {
        let conn = state.db.lock();
        let result = repo::insert_investigation(&conn, &row);
        if result.is_ok() {
            audit(
                &conn,
                "investigation.created",
                "investigation",
                &id,
                Some(&id),
                serde_json::json!({
                    "alertChars": row.alert_raw.chars().count(),
                    "ruleDefinition": !form.rule_definition.trim().is_empty(),
                }),
            );
        }
        result
    };
    match insert {
        Ok(()) => {
            let location = format!("/cases/{id}");
            if wants_json(headers) {
                axum::Json(serde_json::json!({ "ok": true, "location": location })).into_response()
            } else {
                Redirect::to(&location).into_response()
            }
        }
        Err(error) => {
            tracing::error!(%error, "insert investigation failed");
            error_page(axum::http::StatusCode::INTERNAL_SERVER_ERROR, "Enregistrement impossible.", "/cases/new")
        }
    }
}

fn cap(value: &str, max: usize) -> String {
    let mut text = value.trim().to_string();
    if text.len() > max {
        text.truncate(max);
    }
    text
}

fn wants_json(headers: &HeaderMap) -> bool {
    headers
        .get(axum::http::header::ACCEPT)
        .and_then(|value| value.to_str().ok())
        .map(|accept| accept.contains("application/json"))
        .unwrap_or(false)
}

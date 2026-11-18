//! Single case view and its mutations: analyze, comment, close, reopen, archive,
//! hypothesis status, and the analysis polling endpoint.

use askama::Template;
use axum::{
    extract::{Form, Path, Query, State},
    http::StatusCode,
    response::{IntoResponse, Redirect, Response},
    Json,
};
use serde::Deserialize;

use crate::{
    audit::audit,
    domain::{labels, report},
    engine,
    repo::{self},
    routes::{encode_query, error_page, AppState},
    views::{self, CaseData, CaseView},
};

#[derive(askama::Template)]
#[template(path = "case.html")]
pub struct CaseTemplate {
    pub case: CaseView,
    pub llama_label: String,
}

#[derive(Deserialize)]
pub struct CaseQuery {
    pub err: Option<String>,
}

pub async fn view(
    State(state): State<AppState>,
    Path(id): Path<String>,
    Query(query): Query<CaseQuery>,
) -> Response {
    let Some(investigation) = find_case(&state, &id) else {
        return error_page(StatusCode::NOT_FOUND, "Investigation introuvable.", "/");
    };
    let data = load_case_data(&state, &id);
    let view_model = views::build_case_view(
        &investigation,
        &data,
        query.err,
        &state.cfg.model_label,
    );
    let template = CaseTemplate {
        case: view_model,
        llama_label: state.cfg.model_label.clone(),
    };
    axum::response::Html(template.render().unwrap_or_default()).into_response()
}

fn find_case(state: &AppState, id: &str) -> Option<repo::InvestigationRow> {
    let conn = state.db.lock();
    repo::find_investigation(&conn, id)
}

fn load_case_data(state: &AppState, id: &str) -> CaseData {
    let conn = state.db.lock();
    CaseData {
        analysis: repo::load_current_analysis(&conn, id),
        hypotheses: repo::load_current_hypotheses(&conn, id),
        queries: repo::load_queries(&conn, id),
        timeline: repo::load_timeline(&conn, id),
        comments: repo::load_comments(&conn, id),
        audit: repo::load_audit(&conn, id, 40),
        last_run: repo::last_run(&conn, id),
    }
}

// --- analyze ---------------------------------------------------------------

pub async fn analyze(State(state): State<AppState>, Path(id): Path<String>) -> Response {
    let Some(investigation) = find_case(&state, &id) else {
        return error_page(StatusCode::NOT_FOUND, "Investigation introuvable.", "/");
    };
    if investigation.status == "archived" {
        return error_page(StatusCode::CONFLICT, "Une investigation archivée est en lecture seule.", &format!("/cases/{id}"));
    }
    // Pre-flight: refuse immediately with the exact reason instead of recording
    // a doomed failed run. Loading (503) or a wrong port both stop here.
    if let Err(reason) = state.llama.health().await {
        return (
            StatusCode::CONFLICT,
            Json(serde_json::json!({ "ok": false, "error": reason })),
        )
            .into_response();
    }
    let kind = if repo::load_current_analysis(&state.db.lock(), &id).is_some() {
        "reanalysis"
    } else {
        "initial"
    };
    // One analysis at a time per case.
    let run_id = {
        let conn = state.db.lock();
        if repo::has_running_analysis(&conn, &id) {
            None
        } else {
            engine::start_analysis_run(&conn, &id, kind, &state.cfg.model_label).ok()
        }
    };
    let Some(run_id) = run_id else {
        return Json(serde_json::json!({
            "ok": false,
            "error": "Une analyse est déjà en cours pour cette investigation."
        }))
        .into_response();
    };

    let cfg = state.cfg.clone();
    let llama = (*state.llama).clone();
    let db_path = state.cfg.db_path.clone();
    let case_id = id.clone();
    let run = run_id.clone();
    tokio::spawn(async move {
        engine::run_analysis(cfg, llama, db_path, case_id, run, kind.to_string()).await;
    });

    Json(serde_json::json!({ "ok": true, "run": run_id })).into_response()
}

#[derive(Deserialize)]
pub struct AnalysisStatusQuery {}

pub async fn analysis_status(
    State(state): State<AppState>,
    Path(id): Path<String>,
) -> Json<serde_json::Value> {
    let conn = state.db.lock();
    let run = repo::last_run(&conn, &id);
    let status = run
        .as_ref()
        .map(|run| run.status.clone())
        .unwrap_or_else(|| "unknown".to_string());
    Json(serde_json::json!({ "status": status }))
}

// --- comment ---------------------------------------------------------------

#[derive(Deserialize)]
pub struct CommentForm {
    pub body: String,
}

pub async fn comment(State(state): State<AppState>, Path(id): Path<String>, Form(form): Form<CommentForm>) -> Response {
    let Some(investigation) = find_case(&state, &id) else {
        return error_page(StatusCode::NOT_FOUND, "Investigation introuvable.", "/");
    };
    if investigation.status == "archived" {
        return error_page(StatusCode::CONFLICT, "Investigation archivée : lecture seule.", &format!("/cases/{id}"));
    }
    let body: String = form.body.trim().chars().take(4_000).collect();
    if body.is_empty() {
        return Redirect::to(&format!("/cases/{id}?err={}", encode_query("Un commentaire vide n'est pas enregistré."))).into_response();
    }
    {
        let conn = state.db.lock();
        let _ = repo::insert_comment(&conn, &id, &body);
        audit(&conn, "comment.created", "comment", &id, Some(&id), serde_json::json!({ "chars": body.chars().count() }));
    }
    Redirect::to(&format!("/cases/{id}")).into_response()
}

// --- close -----------------------------------------------------------------

#[derive(Deserialize)]
pub struct CloseForm {
    pub verdict: String,
    pub confidence: Option<i64>,
    #[serde(default)]
    pub justification: String,
}

pub async fn close(State(state): State<AppState>, Path(id): Path<String>, Form(form): Form<CloseForm>) -> Response {
    let Some(investigation) = find_case(&state, &id) else {
        return error_page(StatusCode::NOT_FOUND, "Investigation introuvable.", "/");
    };
    if investigation.status != "in_progress" {
        return error_page(StatusCode::CONFLICT, "Seule une investigation en cours peut être clôturée.", &format!("/cases/{id}"));
    }

    let Some(error) = validate_close(&state, &investigation, &form) else {
        return close_case(&state, &investigation, &form).await;
    };
    Redirect::to(&format!("/cases/{id}?err={}", encode_query(&error))).into_response()
}

fn validate_close(
    state: &AppState,
    investigation: &repo::InvestigationRow,
    form: &CloseForm,
) -> Option<String> {
    if !repo::is_valid_verdict(&form.verdict) {
        return Some("Verdict inconnu.".to_string());
    }
    if investigation.status == "archived" {
        return Some("Une investigation archivée est en lecture seule.".to_string());
    }
    // Founding rule: without imported evidence, no definitive verdict. An empty
    // or missing result is never proof of absence.
    let executed = {
        let conn = state.db.lock();
        repo::count_executed_queries(&conn, &investigation.id)
    };
    if labels::is_final_verdict(&form.verdict) && executed == 0 {
        return Some(
            "Un verdict définitif exige au moins un résultat de recherche importé. Choisissez « À surveiller » ou importez des preuves.".to_string(),
        );
    }
    let justification: String = form.justification.trim().chars().take(8_000).collect();
    if justification.is_empty() {
        return Some("Une clôture exige une justification humaine.".to_string());
    }
    if let Some(confidence) = form.confidence {
        if !(0..=100).contains(&confidence) {
            return Some("La confiance doit être entre 0 et 100.".to_string());
        }
    }
    None
}

async fn close_case(state: &AppState, investigation: &repo::InvestigationRow, form: &CloseForm) -> Response {
    let id = investigation.id.clone();
    let justification: String = form.justification.trim().chars().take(8_000).collect();
    let confidence = form.confidence.map(|c| c.clamp(0, 100));

    let report_markdown = {
        let conn = state.db.lock();
        let _ = repo::close_investigation(&conn, &id, &form.verdict, confidence, &justification);
        audit(
            &conn,
            "investigation.closed",
            "investigation",
            &id,
            Some(&id),
            serde_json::json!({
                "verdict": form.verdict,
                "confidence": confidence,
                "justificationChars": justification.chars().count(),
            }),
        );
        // The report is deterministic from the persisted state.
        let analysis = repo::load_current_analysis(&conn, &id);
        let content = report::build_report_content(&report_input(&conn, &id, &form.verdict, confidence, &justification, analysis.as_ref()));
        let markdown = report::report_to_markdown(&content);
        let version = repo::next_report_version(&conn, &id);
        let _ = repo::insert_report(
            &conn,
            &id,
            version,
            &form.verdict,
            confidence,
            &serde_json::to_string(&content).unwrap_or_else(|_| "{}".to_string()),
            &markdown,
            &investigation.model_label,
        );
        audit(&conn, "report.generated", "report", &id, Some(&id), serde_json::json!({ "version": version }));
        markdown
    };
    let _ = report_markdown;
    Redirect::to(&format!("/cases/{id}/report")).into_response()
}

fn report_input(
    conn: &rusqlite::Connection,
    id: &str,
    verdict: &str,
    confidence: Option<i64>,
    justification: &str,
    analysis: Option<&crate::domain::analysis::Analysis>,
) -> report::ReportInput {
    let investigation = repo::find_investigation(conn, id)
        .expect("investigation exists (checked by caller)");
    let hypotheses: Vec<report::ReportHypothesis> = repo::load_current_hypotheses(conn, id)
        .into_iter()
        .map(|row| report::ReportHypothesis {
            statement: row.statement,
            status: row.status,
            confidence: row.confidence,
            rationale: row.rationale,
            evidence: row.evidence,
        })
        .collect();
    let queries: Vec<report::ReportQuery> = repo::load_queries(conn, id)
        .into_iter()
        .map(|row| report::ReportQuery {
            question: row.question,
            rationale: row.rationale,
            kql: row.kql,
            target_index: row.target_index,
            time_range: row.time_range,
            status: row.status,
            result_summary: row.result_summary,
            result_row_count: row.result_row_count,
            imported_at: row.imported_at,
        })
        .collect();
    let comments: Vec<String> = repo::load_comments(conn, id)
        .into_iter()
        .map(|row| row.body)
        .collect();
    let alert_summary = investigation.alert_summary();
    report::ReportInput {
        investigation_id: investigation.id,
        title: investigation.title,
        severity: investigation.severity,
        created_at: investigation.created_at,
        alert_summary,
        closed_at: investigation.closed_at,
        model_label: if investigation.model_label.is_empty() {
            "llama.cpp (local)".to_string()
        } else {
            investigation.model_label.clone()
        },
        analysis: analysis.cloned(),
        hypotheses,
        queries,
        verdict: verdict.to_string(),
        confidence,
        justification: justification.to_string(),
        analyst_comments: comments,
        generated_at: crate::domain::now_utc(),
    }
}

// --- reopen / archive -------------------------------------------------------

pub async fn reopen(State(state): State<AppState>, Path(id): Path<String>) -> Response {
    let Some(investigation) = find_case(&state, &id) else {
        return error_page(StatusCode::NOT_FOUND, "Investigation introuvable.", "/");
    };
    if investigation.status != "concluded" {
        return error_page(StatusCode::CONFLICT, "Seule une investigation clôturée peut être rouverte.", &format!("/cases/{id}"));
    }
    {
        let conn = state.db.lock();
        let _ = repo::reopen_investigation(&conn, &id);
        audit(&conn, "investigation.reopened", "investigation", &id, Some(&id), serde_json::json!({}));
    }
    Redirect::to(&format!("/cases/{id}")).into_response()
}

pub async fn archive(State(state): State<AppState>, Path(id): Path<String>) -> Response {
    let Some(investigation) = find_case(&state, &id) else {
        return error_page(StatusCode::NOT_FOUND, "Investigation introuvable.", "/");
    };
    if investigation.status != "concluded" {
        return error_page(StatusCode::CONFLICT, "Seule une investigation clôturée peut être archivée.", &format!("/cases/{id}"));
    }
    {
        let conn = state.db.lock();
        let _ = repo::archive_investigation(&conn, &id);
        audit(&conn, "investigation.archived", "investigation", &id, Some(&id), serde_json::json!({}));
    }
    Redirect::to(&format!("/cases/{id}")).into_response()
}

// --- hypothesis status -------------------------------------------------------

#[derive(Deserialize)]
pub struct HypothesisStatusForm {
    pub status: String,
}

pub async fn hypothesis_status(
    State(state): State<AppState>,
    Path(id): Path<String>,
    Form(form): Form<HypothesisStatusForm>,
) -> Response {
    if !labels::is_hypothesis_status(&form.status) {
        return error_page(StatusCode::BAD_REQUEST, "Statut d'hypothèse inconnu.", "/");
    }
    // id is the hypothesis row id here.
    let (investigation_id, ok) = {
        let conn = state.db.lock();
        let hypothesis = conn
            .query_row(
                "SELECT investigation_id FROM hypotheses WHERE id = ?1",
                rusqlite::params![id],
                |row| row.get::<_, String>(0),
            )
            .ok();
        let Some(investigation_id) = hypothesis else {
            return error_page(StatusCode::NOT_FOUND, "Hypothèse introuvable.", "/");
        };
        let ok = repo::set_hypothesis_status(&conn, &id, &form.status).is_ok();
        if ok {
            audit(
                &conn,
                "hypothesis.status_changed",
                "hypothesis",
                &id,
                Some(&investigation_id),
                serde_json::json!({ "status": form.status }),
            );
        }
        (investigation_id, ok)
    };
    if ok {
        Redirect::to(&format!("/cases/{investigation_id}")).into_response()
    } else {
        error_page(StatusCode::CONFLICT, "Hypothèse introuvable ou obsolète.", &format!("/cases/{investigation_id}"))
    }
}

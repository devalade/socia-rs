//! Deterministic report page and Markdown export.

use askama::Template;
use axum::{
    extract::{Path, State},
    http::{header, StatusCode},
    response::{IntoResponse, Response},
};

use crate::{
    domain::report as domain_report,
    repo,
    routes::{error_page, AppState},
    views,
};

fn build_report(state: &AppState, id: &str) -> Option<(domain_report::ReportContent, repo::InvestigationRow)> {
    let conn = state.db.lock();
    let investigation = repo::find_investigation(&conn, id)?;
    let analysis = repo::load_current_analysis(&conn, id);
    let hypotheses: Vec<domain_report::ReportHypothesis> = repo::load_current_hypotheses(&conn, id)
        .into_iter()
        .map(|row| domain_report::ReportHypothesis {
            statement: row.statement,
            status: row.status,
            confidence: row.confidence,
            rationale: row.rationale,
            evidence: row.evidence,
        })
        .collect();
    let queries: Vec<domain_report::ReportQuery> = repo::load_queries(&conn, id)
        .into_iter()
        .map(|row| domain_report::ReportQuery {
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
    let comments: Vec<String> = repo::load_comments(&conn, id)
        .into_iter()
        .map(|row| row.body)
        .collect();
    let input = domain_report::ReportInput {
        investigation_id: investigation.id.clone(),
        title: investigation.title.clone(),
        severity: investigation.severity.clone(),
        created_at: investigation.created_at.clone(),
        closed_at: investigation.closed_at.clone(),
        model_label: if investigation.model_label.is_empty() {
            state.cfg.model_label.clone()
        } else {
            investigation.model_label.clone()
        },
        alert_summary: investigation.alert_summary(),
        analysis: analysis.clone(),
        hypotheses,
        queries,
        verdict: investigation.verdict.clone().unwrap_or_else(|| "undetermined".to_string()),
        confidence: investigation.confidence,
        justification: investigation.conclusion_justification.clone(),
        analyst_comments: comments,
        generated_at: crate::domain::now_utc(),
    };
    Some((domain_report::build_report_content(&input), investigation))
}

#[derive(askama::Template)]
#[template(path = "report.html")]
pub struct ReportTemplate {
    pub report: views::ReportView,
    pub case_id: String,
    pub generated_at: String,
    pub model_label: String,
    pub llama_label: String,
    pub created_at: String,
    pub closed_at: Option<String>,
}

pub async fn view(State(state): State<AppState>, Path(id): Path<String>) -> Response {
    let Some((content, investigation)) = build_report(&state, &id) else {
        return error_page(StatusCode::NOT_FOUND, "Investigation introuvable.", "/");
    };
    let _ = &investigation;
    let template = ReportTemplate {
        report: views::report_view(&content),
        case_id: content.investigation_id.clone(),
        generated_at: content.generated_at.clone(),
        model_label: content.model_label.clone(),
        llama_label: state.cfg.model_label.clone(),
        created_at: content.created_at.clone(),
        closed_at: content.closed_at.clone(),
    };
    axum::response::Html(template.render().unwrap_or_default()).into_response()
}

pub async fn markdown(State(state): State<AppState>, Path(id): Path<String>) -> Response {
    let Some((content, _)) = build_report(&state, &id) else {
        return error_page(StatusCode::NOT_FOUND, "Investigation introuvable.", "/");
    };
    let body = domain_report::report_to_markdown(&content);
    let filename = format!("socia-{}.md", content.investigation_id);
    (
        StatusCode::OK,
        [
            (header::CONTENT_TYPE, "text/markdown; charset=utf-8"),
            (
                header::CONTENT_DISPOSITION,
                Box::leak(format!("attachment; filename=\"{filename}\"").into_boxed_str()),
            ),
        ],
        body,
    )
        .into_response()
}

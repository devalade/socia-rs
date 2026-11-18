//! Router, shared state and embedded static assets.

use std::{path::PathBuf, sync::Arc};

use axum::{
    body::Body,
    extract::State,
    http::{header, StatusCode},
    response::{IntoResponse, Response},
    routing::{get, post},
    Json, Router,
};

use crate::{
    ai::LlamaClient,
    config::Config,
    db::Db,
};

pub mod case;
pub mod cases;
pub mod queries;
pub mod report;

#[derive(Clone)]
pub struct AppState {
    pub db: Arc<Db>,
    pub cfg: Arc<Config>,
    pub llama: Arc<LlamaClient>,
}

const APP_CSS: &[u8] = include_bytes!("../../static/app.css");
const UI_JS: &[u8] = include_bytes!("../../static/assets/ui.js");

fn asset(content_type: &'static str, bytes: &'static [u8]) -> Response {
    (
        StatusCode::OK,
        [
            (header::CONTENT_TYPE, content_type),
            (header::CACHE_CONTROL, "public, max-age=3600"),
        ],
        bytes,
    )
        .into_response()
}

async fn app_css() -> Response {
    asset("text/css; charset=utf-8", APP_CSS)
}

async fn ui_js() -> Response {
    asset("text/javascript; charset=utf-8", UI_JS)
}

async fn favicon() -> Response {
    (StatusCode::NO_CONTENT, Body::empty()).into_response()
}

/// llama-server lives on this machine; if it is down the UI says so instead of
/// failing the whole page.
async fn health(State(state): State<AppState>) -> Json<serde_json::Value> {
    let llama = match state.llama.health().await {
        Ok(()) => "reachable",
        Err(_) => "unreachable",
    };
    Json(serde_json::json!({
        "ok": true,
        "llama": llama,
        "model": state.cfg.model_label,
    }))
}

pub fn router(state: AppState) -> Router {
    Router::new()
        .route("/", get(cases::list))
        .route("/cases/new", get(cases::new_form).post(cases::create))
        .route("/cases/{id}", get(case::view))
        .route("/cases/{id}/analyze", post(case::analyze))
        .route("/cases/{id}/analysis-status", get(case::analysis_status))
        .route("/cases/{id}/comment", post(case::comment))
        .route("/cases/{id}/close", post(case::close))
        .route("/cases/{id}/reopen", post(case::reopen))
        .route("/cases/{id}/archive", post(case::archive))
        .route("/cases/{id}/report", get(report::view))
        .route("/cases/{id}/report.md", get(report::markdown))
        .route("/queries/{id}/import", post(queries::import))
        .route("/queries/{id}/status", post(queries::set_status))
        .route("/hypotheses/{id}/status", post(case::hypothesis_status))
        .route("/health", get(health))
        .route("/static/app.css", get(app_css))
        .route("/static/assets/ui.js", get(ui_js))
        .route("/favicon.ico", get(favicon))
        // The semantic caps (1.5 MB alert, 900 KB result) are enforced in the
        // handlers; the transport limit just needs headroom for urlencoding,
        // which can inflate a JSON body by ~30%.
        .layer(axum::extract::DefaultBodyLimit::max(4 * 1024 * 1024))
        .with_state(state)
}

/// Minimal styled error page. Never echoes untrusted content beyond its own
/// fixed messages.
pub fn error_page(status: StatusCode, message: &str, back_to: &str) -> Response {
    let html = format!(
        r#"<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>SOCIA · Erreur</title>\
<link rel="stylesheet" href="/static/app.css"></head>\
<body class="error-page"><main class="error-card"><p class="error-code">{}</p><h1>{}</h1>\
<p><a class="btn" href="{}">← Retour</a></p></main></body></html>"#,
        status.as_u16(),
        crate::views::escape_html(message),
        back_to
    );
    (status, axum::response::Html(html)).into_response()
}

/// Percent-encode a short French error message into a query parameter.
pub fn encode_query(value: &str) -> String {
    let mut out = String::new();
    for byte in value.bytes() {
        match byte {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' | b'.' | b'~' => {
                out.push(byte as char)
            }
            _ => out.push_str(&format!("%{byte:02X}")),
        }
    }
    out
}

pub fn db_path_of(state: &AppState) -> PathBuf {
    state.cfg.db_path.clone()
}

use socia_rs::{
    ai::LlamaClient,
    config::Config,
    db::Db,
    domain::now_utc,
    engine,
    ids::new_id,
    repo::{self, InvestigationRow},
};

use axum::{routing::{get, post}, Json, Router};
use std::{path::PathBuf, sync::Arc, time::Duration};

/// A minimal llama-server double: /health plus /v1/chat/completions answering
/// with the canned analysis. Enough to exercise the real engine end to end.
#[derive(Clone, Copy)]
enum MockMode {
    /// A normal chat completion with the canned content.
    Content,
    /// HTTP 500 with an error JSON body.
    Http500,
    /// HTTP 200 whose body carries an OpenAI-style error object: a trap for
    /// clients that only look at choices[0].
    Error200,
}

async fn spawn_llama_mock(content: &'static str, mode: MockMode) -> u16 {
    let app = Router::new().route(
        "/health",
        get(|| async { Json(serde_json::json!({ "status": "ok" })) }),
    );
    let app = app.route(
        "/v1/chat/completions",
        post(move || async move {
            let (status, body) = match mode {
                MockMode::Http500 => (
                    axum::http::StatusCode::INTERNAL_SERVER_ERROR,
                    serde_json::json!({ "error": { "message": "boom" } }),
                ),
                MockMode::Error200 => (
                    axum::http::StatusCode::OK,
                    serde_json::json!({ "error": { "message": "contexte dépassé" } }),
                ),
                MockMode::Content => (
                    axum::http::StatusCode::OK,
                    serde_json::json!({
                        "choices": [{ "message": { "role": "assistant", "content": content } }],
                        "usage": { "prompt_tokens": 10, "completion_tokens": 20 }
                    }),
                ),
            };
            (status, Json(body))
        }),
    );
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let port = listener.local_addr().unwrap().port();
    tokio::spawn(async move { axum::serve(listener, app).await.unwrap() });
    port
}

const ANALYSIS_RESPONSE: &str = r#"{"summary":"Commande PowerShell encodée détectée sur wkstn-042, lancée depuis winword.exe. Ligne de commande en base64 décodable, destination IP suspecte.","ruleExplanation":"La règle détecte les invocations PowerShell avec paramètre -enc.","triggeringEvent":"winword.exe a lancé powershell.exe -enc <base64>.","contextReconstruction":"L'hôte appartient au service comptabilité. Le document parent est un processus Office, ce qui correspond à un scénario de macro malveillante.","timeline":[{"timestamp":"2026-11-18T09:12:44Z","event":"powershell.exe lancé par winword.exe","source":"process","certainty":"fact"}],"facts":["Le processus parent est winword.exe.","La ligne de commande contient -enc.","Le service comptabilité n'utilise pas PowerShell dans ses procédures."],"deductions":["L'encodage base64 sert probablement à masquer une commande de téléchargement."],"hypotheses":[{"statement":"Macro Office malveillante exécutant un stager","status":"open","confidence":60,"rationale":"Lignée Office vers PowerShell encodé, schéma classique.","evidence":"Aucun résultat de recherche importé pour l'instant."},{"statement":"Script d'administration légitime","status":"refuted","confidence":15,"rationale":"Le service comptabilité ne lance pas de scripts encodés.","evidence":"Déclaré par l'analyste dans les observations."}],"missingInformation":["Hash du document parent.","Journal du proxy pour 192.168.4.111."],"investigationAxes":[{"question":"Quels processus enfants de powershell.exe ?","why":"Identifier un éventuel stager.","priority":"high","kql":"process.parent.name:\"powershell.exe\"","targetIndex":"logs-*","timeRange":"Dernières 24 heures","expectedSignal":"Processus enfants suspects (curl, bitsadmin)."},{"question":"Quelles connexions réseau de wkstn-042 ?","why":"Vérifier une exfiltration ou un C2.","priority":"high","kql":"host.name:\"wkstn-042\" and event.category:network","targetIndex":"logs-*","timeRange":"Dernières 24 heures","expectedSignal":"Connexions sortantes inhabituelles."},{"question":"Quelles exécutions de winword.exe cette semaine ?","why":"Contexte du document parent.","priority":"medium","kql":"process.name:\"winword.exe\"","targetIndex":"logs-*","timeRange":"7 derniers jours","expectedSignal":"Vagues d'exécutions rapprochées."},{"question":"Vérification SPL à rejeter","why":"Ne doit jamais apparaître","priority":"low","kql":"search in (index=main) | stats count"}],"provisionalAssessment":{"verdict":"watch","confidence":55,"rationale":"Schéma compatible avec une macro malveillante, sans preuve importée."}}"#;

fn temp_db() -> (PathBuf, Db) {
    let dir = std::env::temp_dir().join(format!("socia-it-{}", new_id()));
    std::fs::create_dir_all(&dir).unwrap();
    let path = dir.join("it.db");
    let db = Db::open(&path).unwrap();
    (dir, db)
}

fn investigation(db: &Db) -> InvestigationRow {
    let alert = r#"{"rule":{"name":"Suspicious PowerShell Encoded Command","severity":"high"},"@timestamp":"2026-11-18T09:12:44Z","host":{"name":"wkstn-042"},"user":{"name":"jdoe"},"process":{"name":"powershell.exe"},"message":"Encoded PowerShell command line detected"}"#;
    let row = InvestigationRow {
        id: new_id(),
        title: "Suspicious PowerShell Encoded Command".to_string(),
        status: "draft".to_string(),
        severity: "high".to_string(),
        verdict: None,
        confidence: None,
        conclusion_justification: String::new(),
        model_label: String::new(),
        alert_raw: alert.to_string(),
        alert_summary_json: "{}".to_string(),
        rule_definition: String::new(),
        observations: "Poste du service comptabilité.".to_string(),
        prior_searches: String::new(),
        current_analysis_id: None,
        created_at: now_utc(),
        updated_at: now_utc(),
        last_activity_at: now_utc(),
        closed_at: None,
    };
    repo::insert_investigation(&db.lock(), &row).unwrap();
    row
}

async fn run_engine(db_path: PathBuf, port: u16, investigation_id: &str) {
    let cfg = Arc::new(Config {
        bind: "127.0.0.1:0".to_string(),
        llama_url: url::Url::parse(&format!("http://127.0.0.1:{port}")).unwrap(),
        db_path: db_path.clone(),
        analysis_timeout: Duration::from_secs(10),
        model_label: "mock (local)".to_string(),
    });
    let llama = LlamaClient::new(cfg.llama_url.clone(), cfg.analysis_timeout).unwrap();
    let conn = rusqlite::Connection::open(&db_path).unwrap();
    let run_id = engine::start_analysis_run(&conn, investigation_id, "initial", "mock (local)").unwrap();
    engine::run_analysis(cfg, llama, db_path, investigation_id.to_string(), run_id, "initial".to_string()).await;
}

#[tokio::test]
async fn engine_completes_and_persists_a_valid_analysis() {
    let (dir, db) = temp_db();
    let row = investigation(&db);
    let port = spawn_llama_mock(ANALYSIS_RESPONSE, MockMode::Content).await;

    run_engine(db_path_of(&dir), port, &row.id).await;

    let conn = db.lock();
    let updated = repo::find_investigation(&conn, &row.id).unwrap();
    assert_eq!(updated.status, "in_progress");
    assert!(updated.current_analysis_id.is_some());
    assert_eq!(updated.model_label, "mock (local)");

    let analysis = repo::load_current_analysis(&conn, &row.id).expect("analysis persisted");
    assert!(analysis.summary.contains("wkstn-042"));
    assert_eq!(analysis.hypotheses.len(), 2);
    // The SPL pipeline was filtered out; three KQL axes remain.
    assert_eq!(analysis.investigation_axes.len(), 3);
    assert!(analysis.investigation_axes.iter().all(|q| q.kql != "search in (index=main) | stats count"));

    let hypotheses = repo::load_current_hypotheses(&conn, &row.id);
    assert_eq!(hypotheses.len(), 2);

    let timeline = repo::load_timeline(&conn, &row.id);
    assert_eq!(timeline.len(), 1);

    let queries = repo::load_queries(&conn, &row.id);
    assert_eq!(queries.len(), 3);
    assert!(queries.iter().all(|q| q.status == "proposed"));

    let run = repo::last_run(&conn, &row.id).unwrap();
    assert_eq!(run.status, "completed");
    assert!(run.content_json.is_some());

    let audit = repo::load_audit(&conn, &row.id, 10);
    assert!(audit.iter().any(|entry| entry.action == "analysis.completed"));

    drop(conn);
    std::fs::remove_dir_all(&dir).ok();
}

#[tokio::test]
async fn engine_failure_restores_the_previous_status_and_logs_it() {
    let (dir, db) = temp_db();
    let row = investigation(&db);
    let port = spawn_llama_mock("", MockMode::Http500).await;

    run_engine(db_path_of(&dir), port, &row.id).await;

    let conn = db.lock();
    // No completed run exists, so the case falls back to draft, never stuck in analyzing.
    let updated = repo::find_investigation(&conn, &row.id).unwrap();
    assert_eq!(updated.status, "draft");
    let run = repo::last_run(&conn, &row.id).unwrap();
    assert_eq!(run.status, "failed");
    assert!(run.error.unwrap().contains("500"));
    let audit = repo::load_audit(&conn, &row.id, 10);
    assert!(audit.iter().any(|entry| entry.action == "analysis.failed"));

    drop(conn);
    std::fs::remove_dir_all(&dir).ok();
}

#[tokio::test]
async fn engine_surfaces_an_error_embedded_in_a_200_response() {
    let (dir, db) = temp_db();
    let row = investigation(&db);
    let port = spawn_llama_mock("", MockMode::Error200).await;

    run_engine(db_path_of(&dir), port, &row.id).await;

    let conn = db.lock();
    let run = repo::last_run(&conn, &row.id).unwrap();
    assert_eq!(run.status, "failed");
    // The embedded reason must be surfaced, not lost behind "aucun contenu".
    let error = run.error.unwrap();
    assert!(error.contains("200 avec une erreur"), "message : {error}");
    assert!(error.contains("contexte dépassé"), "message : {error}");
    // The case fell back to draft, not stuck in analyzing.
    let updated = repo::find_investigation(&conn, &row.id).unwrap();
    assert_eq!(updated.status, "draft");

    drop(conn);
    std::fs::remove_dir_all(&dir).ok();
}

fn db_path_of(dir: &std::path::Path) -> PathBuf {
    dir.join("it.db")
}

use std::{process::ExitCode, sync::Arc};

use socia_rs::{ai::LlamaClient, config, db, routes, routes::AppState};

fn fail(message: &str) -> ExitCode {
    eprintln!("SOCIA : {message}");
    ExitCode::FAILURE
}

#[tokio::main]
async fn main() -> ExitCode {
    tracing_subscriber::fmt()
        .with_env_filter(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "socia_rs=info".into()),
        )
        .init();

    let cfg = match config::Config::from_env() {
        Ok(cfg) => Arc::new(cfg),
        Err(error) => return fail(&error),
    };
    let db = match db::Db::open(&cfg.db_path) {
        Ok(db) => Arc::new(db),
        Err(error) => {
            return fail(&format!(
                "ouverture de {} impossible : {error}",
                cfg.db_path.display()
            ))
        }
    };
    if let Err(error) = db::repair_interrupted(&db.lock()) {
        tracing::warn!(%error, "startup repair failed");
    }
    let llama = match LlamaClient::new(cfg.llama_url.clone(), cfg.analysis_timeout) {
        Ok(client) => Arc::new(client),
        Err(error) => return fail(&error),
    };

    let db_path = cfg.db_path.display().to_string();
    let bind = cfg.bind.clone();
    let llama_url = cfg.llama_url.to_string();
    let state = AppState {
        db,
        cfg,
        llama,
    };
    let app = routes::router(state);

    let listener = match tokio::net::TcpListener::bind(&bind).await {
        Ok(listener) => listener,
        Err(error) => return fail(&format!("écoute sur {bind} impossible : {error}")),
    };

    println!("SOCIA (Rust) : http://{bind}");
    println!("llama-server : {llama_url} (localhost uniquement)");
    println!("Base          : {db_path}");
    println!("Ctrl+C pour arrêter.");

    match axum::serve(listener, app).await {
        Ok(()) => ExitCode::SUCCESS,
        Err(error) => fail(&format!("serveur arrêté : {error}")),
    }
}

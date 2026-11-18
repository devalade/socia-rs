//! Background analysis. The route inserts the running row and spawns this task;
//! the task owns its own SQLite connection (rusqlite connections cannot cross
//! await points) and persists the outcome whatever it is.

use std::{path::PathBuf, sync::Arc, time::Instant};

use crate::{
    ai::LlamaClient,
    audit::audit,
    config::Config,
    domain::{
        self,
        alert::AlertSummary,
        analysis::{self, Analysis},
        now_utc,
        prompt::{self, PromptInput, PromptMode, PromptQuery},
        result,
    },
    ids::new_id,
    repo::{self, AnalysisRunRow},
};

pub async fn run_analysis(
    cfg: Arc<Config>,
    llama: LlamaClient,
    db_path: PathBuf,
    investigation_id: String,
    run_id: String,
    kind: String,
) {
    let started = Instant::now();
    // Prefer the model's own name over the configured label; a report should say
    // what really read the alert.
    let model_label = llama.model_name().await.unwrap_or_else(|| cfg.model_label.clone());
    let conn = match rusqlite::Connection::open(&db_path) {
        Ok(conn) => conn,
        Err(error) => {
            tracing::error!(%error, "analysis: cannot open db");
            return;
        }
    };
    if let Err(error) = conn.pragma_update(None, "foreign_keys", "ON") {
        tracing::error!(%error, "analysis: pragma");
    }

    let Some(investigation) = repo::find_investigation(&conn, &investigation_id) else {
        tracing::warn!(%investigation_id, "analysis: investigation vanished");
        return;
    };
    let queries = repo::load_queries(&conn, &investigation_id);
    let prior_analysis = repo::load_current_analysis(&conn, &investigation_id);

    let mode = if kind == "initial" {
        PromptMode::Initial
    } else {
        PromptMode::Reanalysis
    };
    let prompt_queries: Vec<PromptQuery> = queries
        .iter()
        .map(|query| PromptQuery {
            question: query.question.clone(),
            kql: query.kql.clone(),
            target_index: query.target_index.clone(),
            time_range: query.time_range.clone(),
            status: query.status.clone(),
            result_row_count: query.result_row_count,
            result_summary: query.result_summary.clone(),
            result_raw: query.result_raw.clone(),
        })
        .collect();

    let alert_summary: AlertSummary =
        serde_json::from_str(&investigation.alert_summary_json).unwrap_or_default();
    let input = PromptInput {
        mode,
        title: investigation.title.clone(),
        severity: investigation.severity.clone(),
        alert_raw: investigation.alert_raw.clone(),
        alert_summary,
        rule_definition: investigation.rule_definition.clone(),
        observations: investigation.observations.clone(),
        prior_searches: investigation.prior_searches.clone(),
        analysis: prior_analysis.clone(),
        queries: prompt_queries,
    };
    let system = prompt::build_system_prompt();
    let user = prompt::build_user_prompt(&input);

    let outcome = llama
        .chat_json(
            &cfg.model_label,
            &system,
            &user,
            analysis::analysis_json_schema(),
            // The full analysis (timeline, hypotheses, 8-24 KQL axes in French)
            // legitimately needs more than 8k tokens: a cap too low cuts the
            // JSON mid-list. 12k fits the 16k slot context with the prompt.
            12_288,
        )
        .await;

    if let Ok(chat) = &outcome {
        chat.log_usage();
    }
    match outcome {
        Ok(chat) => match analysis::parse_analysis(&chat.content) {
            Ok(mut parsed) => {
                // Small local models sometimes leave the KQL axes empty even
                // when every other section is filled. One narrow follow-up
                // task, then merge: the analyst always gets their queries.
                let axes_completion = if parsed.investigation_axes.is_empty() {
                    let axes_prompt = prompt::build_axes_prompt(&input);
                    let second = llama
                        .chat_json(
                            &model_label,
                            &system,
                            &axes_prompt,
                            analysis::axes_json_schema(),
                            12_288,
                        )
                        .await;
                    match second {
                        Ok(chat) => match analysis::parse_axes(&chat.content) {
                            Ok(axes) if !axes.is_empty() => {
                                parsed.investigation_axes = axes;
                                true
                            }
                            Ok(_) => false,
                            Err(reason) => {
                                tracing::warn!(%reason, "axes completion pass produced nothing usable");
                                false
                            }
                        },
                        Err(reason) => {
                            tracing::warn!(%reason, "axes completion pass failed");
                            false
                        }
                    }
                } else {
                    false
                };
                persist_success(&conn, &investigation_id, &run_id, &kind, &chat.content, parsed, &model_label, started, axes_completion);
            }
            Err(error) => {
                persist_failure(&conn, &investigation_id, &run_id, &chat.content, &error, &kind);
            }
        },
        Err(error) => {
            persist_failure(&conn, &investigation_id, &run_id, "", &error, &kind);
        }
    }
}

#[allow(clippy::too_many_arguments)]
fn persist_success(
    conn: &rusqlite::Connection,
    investigation_id: &str,
    run_id: &str,
    kind: &str,
    raw_response: &str,
    parsed: Analysis,
    model_label: &str,
    started: Instant,
    axes_completion: bool,
) {
    let content_json = serde_json::to_string(&parsed).unwrap_or_else(|_| "{}".to_string());
    let duration_ms = started.elapsed().as_millis() as i64;

    if let Err(error) =
        repo::complete_analysis_run(conn, run_id, &content_json, raw_response, duration_ms)
    {
        tracing::error!(%error, "analysis: cannot complete run row");
        return;
    }
    // The run row was created with the configured label; record what really ran.
    let _ = conn.execute(
        "UPDATE analysis_runs SET model_label = ?1 WHERE id = ?2",
        rusqlite::params![model_label, run_id],
    );
    let mut failure = None;
    if let Err(error) = repo::insert_hypotheses(conn, investigation_id, run_id, &parsed) {
        failure = Some(format!("hypotheses : {error}"));
    }
    if let Err(error) = repo::replace_timeline(conn, investigation_id, run_id, &parsed) {
        failure = Some(failure.unwrap_or_default() + &format!(" timeline : {error}"));
    }
    let inserted = repo::insert_new_queries(conn, investigation_id, run_id, &parsed)
        .unwrap_or(0);
    if let Err(error) = repo::set_current_analysis(conn, investigation_id, run_id, model_label) {
        failure = Some(failure.unwrap_or_default() + &format!(" investigation : {error}"));
    }
    // draft/analyzing -> in_progress. A concluded or archived case keeps its state:
    // the analyst decides whether to reopen.
    if let Err(error) = conn.execute(
        "UPDATE investigations SET status = CASE \
         WHEN status IN ('draft', 'analyzing') THEN 'in_progress' ELSE status END, \
         updated_at = ?1 WHERE id = ?2",
        rusqlite::params![now_utc(), investigation_id],
    ) {
        tracing::error!(%error, "analysis: cannot update investigation status");
    }

    audit(
        conn,
        "analysis.completed",
        "analysis_run",
        run_id,
        Some(investigation_id),
        serde_json::json!({
            "kind": kind,
            "durationMs": duration_ms,
            "hypotheses": parsed.hypotheses.len(),
            "timelineEvents": parsed.timeline.len(),
            "queriesInserted": inserted,
            "axesCompletionPass": axes_completion,
        }),
    );
    if let Some(detail) = failure {
        tracing::error!(%detail, %investigation_id, "analysis: partial persistence failure");
    }
}

#[allow(clippy::too_many_arguments)]
fn persist_failure(
    conn: &rusqlite::Connection,
    investigation_id: &str,
    run_id: &str,
    raw_response: &str,
    error: &str,
    kind: &str,
) {
    if let Err(db_error) = repo::fail_analysis_run(conn, run_id, error) {
        tracing::error!(%db_error, "analysis: cannot fail run row");
        return;
    }
    if !raw_response.trim().is_empty() {
        if let Err(db_error) = conn.execute(
            "UPDATE analysis_runs SET raw_response = ?1 WHERE id = ?2",
            rusqlite::params![raw_response, run_id],
        ) {
            tracing::error!(%db_error, "analysis: cannot store raw response");
        }
    }
    // Fall back to the previous stable state: in_progress if a completed run
    // exists, draft otherwise. Never leave a case stuck in analyzing.
    if let Err(db_error) = conn.execute(
        "UPDATE investigations SET status = CASE \
         WHEN EXISTS (SELECT 1 FROM analysis_runs r WHERE r.investigation_id = investigations.id AND r.status = 'completed') \
         THEN 'in_progress' ELSE 'draft' END, updated_at = ?1 WHERE id = ?2 AND status = 'analyzing'",
        rusqlite::params![now_utc(), investigation_id],
    ) {
        tracing::error!(%db_error, "analysis: cannot restore investigation status");
    }
    audit(
        conn,
        "analysis.failed",
        "analysis_run",
        run_id,
        Some(investigation_id),
        serde_json::json!({ "kind": kind, "errorChars": error.len() }),
    );
}

/// Creates the running row, flags the case as analyzing and returns the run id.
/// Called synchronously from the route so the UI reflects the state immediately.
pub fn start_analysis_run(
    conn: &rusqlite::Connection,
    investigation_id: &str,
    kind: &str,
    model_label: &str,
) -> rusqlite::Result<String> {
    let run_id = new_id();
    repo::insert_analysis_run(
        conn,
        &AnalysisRunRow {
            id: run_id.clone(),
            investigation_id: investigation_id.to_string(),
            kind: kind.to_string(),
            status: "running".to_string(),
            model_label: model_label.to_string(),
            content_json: None,
            error: None,
            created_at: domain::now_utc(),
        },
    )?;
    repo::set_investigation_status(conn, investigation_id, "analyzing")?;
    audit(
        conn,
        "analysis.started",
        "analysis_run",
        &run_id,
        Some(investigation_id),
        serde_json::json!({ "kind": kind }),
    );
    Ok(run_id)
}

/// Deterministic post-import description of a raw result document. The raw text
/// is stored as pasted; only the deterministic meta is derived here.
pub fn describe_imported_result(raw: &str) -> Result<(String, Option<i64>, String), String> {
    let parsed = result::parse_result_json(raw)?;
    let meta = result::describe_result(&parsed);
    let meta_json = serde_json::to_string(&meta).unwrap_or_else(|_| "{}".to_string());
    Ok((meta.summary.clone(), meta.row_count, meta_json))
}

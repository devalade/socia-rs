//! Persistence: row models and the queries the routes and engine need. Every
//! access goes through these functions; no route builds SQL inline.

use rusqlite::{params, Connection, OptionalExtension};

use crate::domain::{
    alert::AlertSummary,
    analysis::Analysis,
    labels,
};

#[derive(Clone, Debug)]
pub struct InvestigationRow {
    pub id: String,
    pub title: String,
    pub status: String,
    pub severity: String,
    pub verdict: Option<String>,
    pub confidence: Option<i64>,
    pub conclusion_justification: String,
    pub model_label: String,
    pub alert_raw: String,
    pub alert_summary_json: String,
    pub rule_definition: String,
    pub observations: String,
    pub prior_searches: String,
    pub current_analysis_id: Option<String>,
    pub created_at: String,
    pub updated_at: String,
    pub last_activity_at: String,
    pub closed_at: Option<String>,
}

impl InvestigationRow {
    pub fn alert_summary(&self) -> AlertSummary {
        serde_json::from_str(&self.alert_summary_json).unwrap_or_default()
    }
}

#[derive(Clone, Debug)]
pub struct QueryRow {
    pub id: String,
    pub investigation_id: String,
    pub question: String,
    pub rationale: String,
    pub kql: String,
    pub target_index: String,
    pub time_range: String,
    pub priority: String,
    pub status: String,
    pub result_raw: Option<String>,
    pub result_meta_json: Option<String>,
    pub result_summary: Option<String>,
    pub result_row_count: Option<i64>,
    pub imported_at: Option<String>,
    pub created_at: String,
}

#[derive(Clone, Debug)]
pub struct HypothesisRow {
    pub id: String,
    pub statement: String,
    pub status: String,
    pub confidence: Option<i64>,
    pub rationale: String,
    pub evidence: String,
}

#[derive(Clone, Debug)]
pub struct TimelineRow {
    pub id: String,
    pub timestamp_text: String,
    pub event: String,
    pub source: String,
    pub certainty: String,
}

#[derive(Clone, Debug)]
pub struct CommentRow {
    pub id: String,
    pub body: String,
    pub created_at: String,
}

#[derive(Clone, Debug)]
pub struct AnalysisRunRow {
    pub id: String,
    pub investigation_id: String,
    pub kind: String,
    pub status: String,
    pub model_label: String,
    pub content_json: Option<String>,
    pub error: Option<String>,
    pub created_at: String,
}

#[derive(Clone, Debug)]
pub struct CaseListItem {
    pub id: String,
    pub title: String,
    pub status: String,
    pub severity: String,
    pub verdict: Option<String>,
    pub updated_at: String,
    pub executed_count: i64,
    pub proposed_count: i64,
}

fn row_to_investigation(row: &rusqlite::Row<'_>) -> rusqlite::Result<InvestigationRow> {
    Ok(InvestigationRow {
        id: row.get("id")?,
        title: row.get("title")?,
        status: row.get("status")?,
        severity: row.get("severity")?,
        verdict: row.get("verdict")?,
        confidence: row.get("confidence")?,
        conclusion_justification: row.get("conclusion_justification")?,
        model_label: row.get("model_label")?,
        alert_raw: row.get("alert_raw")?,
        alert_summary_json: row.get("alert_summary_json")?,
        rule_definition: row.get("rule_definition")?,
        observations: row.get("observations")?,
        prior_searches: row.get("prior_searches")?,
        current_analysis_id: row.get("current_analysis_id")?,
        created_at: row.get("created_at")?,
        updated_at: row.get("updated_at")?,
        last_activity_at: row.get("last_activity_at")?,
        closed_at: row.get("closed_at")?,
    })
}

static INVESTIGATION_COLUMNS: &str =
    "id, title, status, severity, verdict, confidence, conclusion_justification, model_label, \
     alert_raw, alert_summary_json, rule_definition, observations, prior_searches, \
     current_analysis_id, created_at, updated_at, last_activity_at, closed_at";

pub fn find_investigation(conn: &Connection, id: &str) -> Option<InvestigationRow> {
    conn.query_row(
        &format!("SELECT {INVESTIGATION_COLUMNS} FROM investigations WHERE id = ?1"),
        params![id],
        row_to_investigation,
    )
    .optional()
    .ok()
    .flatten()
}

pub fn list_cases(conn: &Connection) -> Vec<CaseListItem> {
    let sql = format!(
        "SELECT i.id, i.title, i.status, i.severity, i.verdict, i.updated_at, \
         SUM(CASE WHEN q.status = 'executed' THEN 1 ELSE 0 END) AS executed_count, \
         SUM(CASE WHEN q.status = 'proposed' THEN 1 ELSE 0 END) AS proposed_count \
         FROM investigations i LEFT JOIN queries q ON q.investigation_id = i.id \
         GROUP BY i.id ORDER BY i.updated_at DESC LIMIT 200"
    );
    let Ok(mut stmt) = conn.prepare(&sql) else {
        return Vec::new();
    };
    let rows = stmt.query_map([], |row| {
        Ok(CaseListItem {
            id: row.get("id")?,
            title: row.get("title")?,
            status: row.get("status")?,
            severity: row.get("severity")?,
            verdict: row.get("verdict")?,
            updated_at: row.get("updated_at")?,
            executed_count: row.get::<_, Option<i64>>("executed_count")?.unwrap_or(0),
            proposed_count: row.get::<_, Option<i64>>("proposed_count")?.unwrap_or(0),
        })
    });
    match rows {
        Ok(iter) => iter.filter_map(Result::ok).collect(),
        Err(_) => Vec::new(),
    }
}

pub struct CaseStats {
    pub draft: i64,
    pub in_progress: i64,
    pub concluded: i64,
    pub archived: i64,
}

pub fn case_stats(conn: &Connection) -> CaseStats {
    let count = |status: &str| -> i64 {
        conn.query_row(
            "SELECT COUNT(*) FROM investigations WHERE status = ?1",
            params![status],
            |row| row.get(0),
        )
        .unwrap_or(0)
    };
    CaseStats {
        draft: count("draft"),
        in_progress: count("in_progress"),
        concluded: count("concluded"),
        archived: count("archived"),
    }
}

pub fn insert_investigation(conn: &Connection, row: &InvestigationRow) -> rusqlite::Result<()> {
    conn.execute(
        "INSERT INTO investigations (id, title, status, severity, model_label, alert_raw, alert_summary_json, \
         rule_definition, observations, prior_searches, created_at, updated_at, last_activity_at) \
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13)",
        params![
            row.id,
            row.title,
            row.status,
            row.severity,
            row.model_label,
            row.alert_raw,
            row.alert_summary_json,
            row.rule_definition,
            row.observations,
            row.prior_searches,
            row.created_at,
            row.updated_at,
            row.last_activity_at,
        ],
    )?;
    Ok(())
}

fn touch(conn: &Connection, id: &str) -> rusqlite::Result<()> {
    conn.execute(
        "UPDATE investigations SET updated_at = ?1, last_activity_at = ?1 WHERE id = ?2",
        params![crate::domain::now_utc(), id],
    )?;
    Ok(())
}

pub fn set_investigation_status(conn: &Connection, id: &str, status: &str) -> rusqlite::Result<()> {
    conn.execute(
        "UPDATE investigations SET status = ?1, updated_at = ?2 WHERE id = ?3",
        params![status, crate::domain::now_utc(), id],
    )?;
    Ok(())
}

pub fn close_investigation(
    conn: &Connection,
    id: &str,
    verdict: &str,
    confidence: Option<i64>,
    justification: &str,
) -> rusqlite::Result<()> {
    conn.execute(
        "UPDATE investigations SET status = 'concluded', verdict = ?1, confidence = ?2, \
         conclusion_justification = ?3, closed_at = ?4, updated_at = ?4 WHERE id = ?5",
        params![verdict, confidence, justification, crate::domain::now_utc(), id],
    )?;
    Ok(())
}

pub fn reopen_investigation(conn: &Connection, id: &str) -> rusqlite::Result<()> {
    conn.execute(
        "UPDATE investigations SET status = 'in_progress', closed_at = NULL, updated_at = ?1 WHERE id = ?2",
        params![crate::domain::now_utc(), id],
    )?;
    Ok(())
}

pub fn archive_investigation(conn: &Connection, id: &str) -> rusqlite::Result<()> {
    conn.execute(
        "UPDATE investigations SET status = 'archived', updated_at = ?1 WHERE id = ?2 AND status = 'concluded'",
        params![crate::domain::now_utc(), id],
    )?;
    Ok(())
}

pub fn has_running_analysis(conn: &Connection, investigation_id: &str) -> bool {
    conn.query_row(
        "SELECT COUNT(*) FROM analysis_runs WHERE investigation_id = ?1 AND status = 'running'",
        params![investigation_id],
        |row| row.get::<_, i64>(0),
    )
    .map(|count| count > 0)
    .unwrap_or(false)
}

pub fn insert_analysis_run(conn: &Connection, run: &AnalysisRunRow) -> rusqlite::Result<()> {
    conn.execute(
        "INSERT INTO analysis_runs (id, investigation_id, kind, status, model_label, prompt_version, created_at) \
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)",
        params![
            run.id,
            run.investigation_id,
            run.kind,
            run.status,
            run.model_label,
            crate::domain::analysis::PROMPT_VERSION,
            run.created_at,
        ],
    )?;
    Ok(())
}

pub fn complete_analysis_run(
    conn: &Connection,
    run_id: &str,
    content_json: &str,
    raw_response: &str,
    duration_ms: i64,
) -> rusqlite::Result<()> {
    conn.execute(
        "UPDATE analysis_runs SET status = 'completed', content_json = ?1, raw_response = ?2, \
         duration_ms = ?3, completed_at = ?4 WHERE id = ?5",
        params![content_json, raw_response, duration_ms, crate::domain::now_utc(), run_id],
    )?;
    Ok(())
}

pub fn fail_analysis_run(conn: &Connection, run_id: &str, error: &str) -> rusqlite::Result<()> {
    conn.execute(
        "UPDATE analysis_runs SET status = 'failed', error = ?1, completed_at = ?2 WHERE id = ?3",
        params![error, crate::domain::now_utc(), run_id],
    )?;
    Ok(())
}

pub fn set_current_analysis(conn: &Connection, investigation_id: &str, run_id: &str, model_label: &str) -> rusqlite::Result<()> {
    conn.execute(
        "UPDATE investigations SET current_analysis_id = ?1, model_label = ?2, updated_at = ?3 WHERE id = ?4",
        params![run_id, model_label, crate::domain::now_utc(), investigation_id],
    )?;
    Ok(())
}

/// The current persisted analysis, or None before the first successful run.
pub fn load_current_analysis(conn: &Connection, investigation_id: &str) -> Option<Analysis> {
    let json: Option<String> = conn
        .query_row(
            "SELECT content_json FROM analysis_runs WHERE investigation_id = ?1 AND status = 'completed' \
             ORDER BY created_at DESC LIMIT 1",
            params![investigation_id],
            |row| row.get(0),
        )
        .optional()
        .ok()
        .flatten();
    json.and_then(|text| serde_json::from_str(&text).ok())
}

pub fn last_run(conn: &Connection, investigation_id: &str) -> Option<AnalysisRunRow> {
    conn.query_row(
        "SELECT id, investigation_id, kind, status, model_label, content_json, error, created_at \
         FROM analysis_runs WHERE investigation_id = ?1 ORDER BY created_at DESC LIMIT 1",
        params![investigation_id],
        |row| {
            Ok(AnalysisRunRow {
                id: row.get("id")?,
                investigation_id: row.get("investigation_id")?,
                kind: row.get("kind")?,
                status: row.get("status")?,
                model_label: row.get("model_label")?,
                content_json: row.get("content_json")?,
                error: row.get("error")?,
                created_at: row.get("created_at")?,
            })
        },
    )
    .optional()
    .ok()
    .flatten()
}

/// Hypotheses are versioned per analysis: old rows keep their run, new rows become
/// the current set.
pub fn insert_hypotheses(
    conn: &Connection,
    investigation_id: &str,
    run_id: &str,
    analysis: &Analysis,
) -> rusqlite::Result<()> {
    conn.execute(
        "UPDATE hypotheses SET is_current = 0 WHERE investigation_id = ?1",
        params![investigation_id],
    )?;
    let now = crate::domain::now_utc();
    for hypothesis in &analysis.hypotheses {
        conn.execute(
            "INSERT INTO hypotheses (id, investigation_id, analysis_run_id, statement, status, confidence, \
             rationale, evidence, is_current, created_at, updated_at) \
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 1, ?9, ?9)",
            params![
                crate::ids::new_id(),
                investigation_id,
                run_id,
                hypothesis.statement,
                hypothesis.status,
                hypothesis.confidence,
                hypothesis.rationale,
                hypothesis.evidence,
                now,
            ],
        )?;
    }
    Ok(())
}

pub fn load_current_hypotheses(conn: &Connection, investigation_id: &str) -> Vec<HypothesisRow> {
    let Ok(mut stmt) = conn.prepare(
        "SELECT id, statement, status, confidence, rationale, evidence FROM hypotheses \
         WHERE investigation_id = ?1 AND is_current = 1 ORDER BY created_at ASC",
    ) else {
        return Vec::new();
    };
    let rows = stmt.query_map(params![investigation_id], |row| {
        Ok(HypothesisRow {
            id: row.get("id")?,
            statement: row.get("statement")?,
            status: row.get("status")?,
            confidence: row.get("confidence")?,
            rationale: row.get("rationale")?,
            evidence: row.get("evidence")?,
        })
    });
    match rows {
        Ok(iter) => iter.filter_map(Result::ok).collect(),
        Err(_) => Vec::new(),
    }
}

pub fn set_hypothesis_status(conn: &Connection, hypothesis_id: &str, status: &str) -> rusqlite::Result<()> {
    conn.execute(
        "UPDATE hypotheses SET status = ?1, updated_at = ?2 WHERE id = ?3 AND is_current = 1",
        params![status, crate::domain::now_utc(), hypothesis_id],
    )?;
    Ok(())
}

/// The chronology is rebuilt from the latest analysis.
pub fn replace_timeline(
    conn: &Connection,
    investigation_id: &str,
    run_id: &str,
    analysis: &Analysis,
) -> rusqlite::Result<()> {
    conn.execute(
        "DELETE FROM timeline_events WHERE investigation_id = ?1",
        params![investigation_id],
    )?;
    let now = crate::domain::now_utc();
    for event in &analysis.timeline {
        conn.execute(
            "INSERT INTO timeline_events (id, investigation_id, analysis_run_id, timestamp_text, event, source, certainty, created_at) \
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
            params![
                crate::ids::new_id(),
                investigation_id,
                run_id,
                event.timestamp,
                event.event,
                event.source,
                event.certainty,
                now,
            ],
        )?;
    }
    Ok(())
}

pub fn load_timeline(conn: &Connection, investigation_id: &str) -> Vec<TimelineRow> {
    let Ok(mut stmt) = conn.prepare(
        "SELECT id, timestamp_text, event, source, certainty FROM timeline_events \
         WHERE investigation_id = ?1 ORDER BY created_at ASC",
    ) else {
        return Vec::new();
    };
    let rows = stmt.query_map(params![investigation_id], |row| {
        Ok(TimelineRow {
            id: row.get("id")?,
            timestamp_text: row.get("timestamp_text")?,
            event: row.get("event")?,
            source: row.get("source")?,
            certainty: row.get("certainty")?,
        })
    });
    match rows {
        Ok(iter) => iter.filter_map(Result::ok).collect(),
        Err(_) => Vec::new(),
    }
}

/// Insert only genuinely new proposals: an already-known KQL never creates a
/// second query row, so imported results stay attached to their query.
pub fn insert_new_queries(
    conn: &Connection,
    investigation_id: &str,
    run_id: &str,
    analysis: &Analysis,
) -> rusqlite::Result<usize> {
    let existing: Vec<String> = {
        let mut stmt = conn.prepare("SELECT kql FROM queries WHERE investigation_id = ?1")?;
        let rows = stmt.query_map(params![investigation_id], |row| row.get::<_, String>(0))?;
        rows.filter_map(Result::ok).collect()
    };
    let now = crate::domain::now_utc();
    let mut inserted = 0;
    for query in &analysis.investigation_axes {
        if existing.iter().any(|kql| kql == &query.kql) {
            continue;
        }
        conn.execute(
            "INSERT INTO queries (id, investigation_id, analysis_run_id, question, rationale, kql, \
             target_index, time_range, priority, status, created_at, updated_at) \
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, 'proposed', ?10, ?10)",
            params![
                crate::ids::new_id(),
                investigation_id,
                run_id,
                query.question,
                query.why,
                query.kql,
                query.target_index,
                query.time_range,
                query.priority,
                now,
            ],
        )?;
        inserted += 1;
    }
    Ok(inserted)
}

pub fn load_queries(conn: &Connection, investigation_id: &str) -> Vec<QueryRow> {
    let Ok(mut stmt) = conn.prepare(
        "SELECT id, investigation_id, question, rationale, kql, target_index, time_range, priority, status, \
         result_raw, result_meta_json, result_summary, result_row_count, imported_at, created_at \
         FROM queries WHERE investigation_id = ?1 ORDER BY created_at ASC",
    ) else {
        return Vec::new();
    };
    let rows = stmt.query_map(params![investigation_id], |row| {
        Ok(QueryRow {
            id: row.get("id")?,
            investigation_id: row.get("investigation_id")?,
            question: row.get("question")?,
            rationale: row.get("rationale")?,
            kql: row.get("kql")?,
            target_index: row.get("target_index")?,
            time_range: row.get("time_range")?,
            priority: row.get("priority")?,
            status: row.get("status")?,
            result_raw: row.get("result_raw")?,
            result_meta_json: row.get("result_meta_json")?,
            result_summary: row.get("result_summary")?,
            result_row_count: row.get("result_row_count")?,
            imported_at: row.get("imported_at")?,
            created_at: row.get("created_at")?,
        })
    });
    match rows {
        Ok(iter) => iter.filter_map(Result::ok).collect(),
        Err(_) => Vec::new(),
    }
}

pub fn find_query(conn: &Connection, query_id: &str) -> Option<QueryRow> {
    conn.query_row(
        "SELECT id, investigation_id, question, rationale, kql, target_index, time_range, priority, status, \
         result_raw, result_meta_json, result_summary, result_row_count, imported_at, created_at \
         FROM queries WHERE id = ?1",
        params![query_id],
        |row| {
            Ok(QueryRow {
                id: row.get("id")?,
                investigation_id: row.get("investigation_id")?,
                question: row.get("question")?,
                rationale: row.get("rationale")?,
                kql: row.get("kql")?,
                target_index: row.get("target_index")?,
                time_range: row.get("time_range")?,
                priority: row.get("priority")?,
                status: row.get("status")?,
                result_raw: row.get("result_raw")?,
                result_meta_json: row.get("result_meta_json")?,
                result_summary: row.get("result_summary")?,
                result_row_count: row.get("result_row_count")?,
                imported_at: row.get("imported_at")?,
                created_at: row.get("created_at")?,
            })
        },
    )
    .optional()
    .ok()
    .flatten()
}

pub fn import_query_result(
    conn: &Connection,
    query_id: &str,
    investigation_id: &str,
    raw: &str,
    meta_json: &str,
    summary: &str,
    row_count: Option<i64>,
) -> rusqlite::Result<()> {
    conn.execute(
        "UPDATE queries SET status = 'executed', result_raw = ?1, result_meta_json = ?2, result_summary = ?3, \
         result_row_count = ?4, imported_at = ?5, updated_at = ?5 WHERE id = ?6",
        params![raw, meta_json, summary, row_count, crate::domain::now_utc(), query_id],
    )?;
    touch(conn, investigation_id)?;
    Ok(())
}

pub fn set_query_status(conn: &Connection, query_id: &str, investigation_id: &str, status: &str) -> rusqlite::Result<()> {
    conn.execute(
        "UPDATE queries SET status = ?1, updated_at = ?2 WHERE id = ?3",
        params![status, crate::domain::now_utc(), query_id],
    )?;
    touch(conn, investigation_id)?;
    Ok(())
}

pub fn count_executed_queries(conn: &Connection, investigation_id: &str) -> i64 {
    conn.query_row(
        "SELECT COUNT(*) FROM queries WHERE investigation_id = ?1 AND status = 'executed'",
        params![investigation_id],
        |row| row.get(0),
    )
    .unwrap_or(0)
}

pub fn insert_comment(conn: &Connection, investigation_id: &str, body: &str) -> rusqlite::Result<()> {
    conn.execute(
        "INSERT INTO comments (id, investigation_id, body, created_at) VALUES (?1, ?2, ?3, ?4)",
        params![crate::ids::new_id(), investigation_id, body, crate::domain::now_utc()],
    )?;
    touch(conn, investigation_id)?;
    Ok(())
}

pub fn load_comments(conn: &Connection, investigation_id: &str) -> Vec<CommentRow> {
    let Ok(mut stmt) = conn.prepare(
        "SELECT id, body, created_at FROM comments WHERE investigation_id = ?1 ORDER BY created_at ASC",
    ) else {
        return Vec::new();
    };
    let rows = stmt.query_map(params![investigation_id], |row| {
        Ok(CommentRow {
            id: row.get("id")?,
            body: row.get("body")?,
            created_at: row.get("created_at")?,
        })
    });
    match rows {
        Ok(iter) => iter.filter_map(Result::ok).collect(),
        Err(_) => Vec::new(),
    }
}

pub fn next_report_version(conn: &Connection, investigation_id: &str) -> i64 {
    conn.query_row(
        "SELECT COALESCE(MAX(version), 0) + 1 FROM reports WHERE investigation_id = ?1",
        params![investigation_id],
        |row| row.get(0),
    )
    .unwrap_or(1)
}

pub fn insert_report(
    conn: &Connection,
    investigation_id: &str,
    version: i64,
    verdict: &str,
    confidence: Option<i64>,
    content_json: &str,
    markdown: &str,
    model_label: &str,
) -> rusqlite::Result<String> {
    let id = crate::ids::new_id();
    conn.execute(
        "INSERT INTO reports (id, investigation_id, version, verdict, confidence, content_json, markdown, model_label, created_at) \
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)",
        params![
            id,
            investigation_id,
            version,
            verdict,
            confidence,
            content_json,
            markdown,
            model_label,
            crate::domain::now_utc(),
        ],
    )?;
    Ok(id)
}

pub fn load_audit(conn: &Connection, investigation_id: &str, limit: usize) -> Vec<crate::audit::AuditEntry> {
    let Ok(mut stmt) = conn.prepare(
        "SELECT action, created_at, metadata_json FROM audit_logs WHERE investigation_id = ?1 \
         ORDER BY created_at DESC LIMIT ?2",
    ) else {
        return Vec::new();
    };
    let rows = stmt.query_map(params![investigation_id, limit as i64], |row| {
        Ok(crate::audit::AuditEntry {
            action: row.get("action")?,
            created_at: row.get("created_at")?,
            metadata: row.get("metadata_json")?,
        })
    });
    match rows {
        Ok(iter) => iter.filter_map(Result::ok).collect(),
        Err(_) => Vec::new(),
    }
}

/// Guard used by the close route: statuses must stay within the known set.
pub fn is_valid_verdict(verdict: &str) -> bool {
    labels::VERDICTS.contains(&verdict)
}

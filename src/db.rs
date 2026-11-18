//! SQLite access. One local file, WAL mode, foreign keys on. The connection is
//! behind a mutex: this is a single-analyst local tool, the simple option wins.

use std::{
    path::{Path, PathBuf},
    sync::Mutex,
};

use rusqlite::Connection;

const MIGRATION_0001: &str = include_str!("../migrations/0001_init.sql");

#[derive(Debug)]
pub struct Db {
    conn: Mutex<Connection>,
    path: PathBuf,
}

impl Db {
    pub fn open(path: &Path) -> rusqlite::Result<Db> {
        let conn = Connection::open(path)?;
        conn.pragma_update(None, "journal_mode", "WAL")?;
        conn.pragma_update(None, "foreign_keys", "ON")?;
        conn.execute_batch(MIGRATION_0001)?;
        conn.pragma_update(None, "user_version", 1)?;
        Ok(Db {
            conn: Mutex::new(conn),
            path: path.to_path_buf(),
        })
    }

    /// A separate connection for background analysis tasks. rusqlite connections
    /// are neither Sync nor shareable across await points.
    #[allow(dead_code)]
    pub fn open_task_connection(&self) -> rusqlite::Result<Connection> {
        let conn = Connection::open(&self.path)?;
        conn.pragma_update(None, "foreign_keys", "ON")?;
        conn.busy_timeout(std::time::Duration::from_secs(10))?;
        Ok(conn)
    }

    pub fn lock(&self) -> std::sync::MutexGuard<'_, Connection> {
        self.conn.lock().expect("db mutex poisoned")
    }
}

/// Startup repair: an analysis interrupted by a restart is marked failed and the
/// investigation falls back to its previous stable state. The next analysis
/// resumes with the full persisted context.
pub fn repair_interrupted(conn: &Connection) -> rusqlite::Result<usize> {
    let now = crate::domain::now_utc();
    let interrupted = conn
        .execute(
            "UPDATE analysis_runs SET status = 'failed', error = 'Analyse interrompue par un redémarrage du serveur.', completed_at = ?1 WHERE status = 'running'",
            rusqlite::params![now],
        )
        .unwrap_or(0);
    conn.execute(
        "UPDATE investigations SET status = CASE \
         WHEN EXISTS (SELECT 1 FROM analysis_runs r WHERE r.investigation_id = investigations.id AND r.status = 'completed') \
         THEN 'in_progress' ELSE 'draft' END, updated_at = ?1 \
         WHERE status = 'analyzing'",
        rusqlite::params![now],
    )?;
    Ok(interrupted)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn opens_and_repairs() {
        let dir = std::env::temp_dir().join(format!("socia-test-{}", crate::ids::new_id()));
        std::fs::create_dir_all(&dir).unwrap();
        let db = Db::open(&dir.join("test.db")).expect("open");
        {
            let conn = db.lock();
            conn.execute(
                "INSERT INTO investigations (id, title, status, alert_raw, alert_summary_json, created_at, updated_at, last_activity_at) \
                 VALUES ('i1', 'Casse en analyse', 'analyzing', '{}', '{}', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z')",
                [],
            )
            .unwrap();
            conn.execute(
                "INSERT INTO analysis_runs (id, investigation_id, kind, status, model_label, created_at) \
                 VALUES ('r1', 'i1', 'initial', 'running', 'test', '2026-01-01T00:00:00Z')",
                [],
            )
            .unwrap();
            let repaired = repair_interrupted(&conn).unwrap();
            assert_eq!(repaired, 1);
            let status: String = conn
                .query_row("SELECT status FROM investigations WHERE id = 'i1'", [], |row| {
                    row.get(0)
                })
                .unwrap();
            assert_eq!(status, "draft");
        }
        std::fs::remove_dir_all(&dir).ok();
    }
}

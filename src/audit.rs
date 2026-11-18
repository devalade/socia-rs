//! Metadata-only audit trail. Never the alert body, never a result, never a secret.

use rusqlite::Connection;
use serde_json::Value;

use crate::{domain::now_utc, ids::new_id};

pub fn audit(
    conn: &Connection,
    action: &str,
    entity_type: &str,
    entity_id: &str,
    investigation_id: Option<&str>,
    metadata: Value,
) {
    let result = conn.execute(
        "INSERT INTO audit_logs (id, action, entity_type, entity_id, investigation_id, metadata_json, created_at) \
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)",
        rusqlite::params![new_id(), action, entity_type, entity_id, investigation_id, metadata.to_string(), now_utc()],
    );
    if let Err(error) = result {
        tracing::warn!(%error, action, "audit insert failed");
    }
}

#[derive(Clone, Debug)]
pub struct AuditEntry {
    pub action: String,
    pub created_at: String,
    pub metadata: String,
}

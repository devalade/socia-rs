//! Elastic Security alerts arrive in several shapes: a raw search hit, a `_source`
//! document, a Kibana alert object or a small object copied from the alert flyout.
//! Read the common paths without assuming one vendor version. Everything stays as
//! text and is never executed.

use serde_json::Value;

#[derive(Clone, Debug, Default, serde::Serialize, serde::Deserialize)]
pub struct KeyField {
    pub label: String,
    pub value: String,
}

#[derive(Clone, Debug, Default, serde::Serialize, serde::Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AlertSummary {
    pub rule_name: Option<String>,
    pub rule_id: Option<String>,
    pub rule_description: Option<String>,
    pub severity: String,
    pub risk_score: Option<f64>,
    pub timestamp: Option<String>,
    pub host: Option<String>,
    pub user: Option<String>,
    pub process: Option<String>,
    pub source_ip: Option<String>,
    pub destination_ip: Option<String>,
    pub message: Option<String>,
    pub index: Option<String>,
    pub document_id: Option<String>,
    pub event_categories: Vec<String>,
    pub key_fields: Vec<KeyField>,
    pub missing: Vec<String>,
}

fn is_object(value: &Value) -> bool {
    value.as_object().is_some()
}

fn at<'a>(root: &'a Value, path: &str) -> Option<&'a Value> {
    let mut cursor = root;
    for key in path.split('.') {
        cursor = cursor.as_object()?.get(key)?;
    }
    Some(cursor)
}

fn text_at(root: &Value, paths: &[&str]) -> Option<String> {
    for path in paths {
        let Some(value) = at(root, path) else { continue };
        match value {
            Value::String(s) if !s.trim().is_empty() => return Some(s.trim().to_string()),
            Value::Number(n) if n.is_f64() || n.is_u64() || n.is_i64() => return Some(n.to_string()),
            Value::Array(items) => {
                for item in items {
                    if let Value::String(s) = item {
                        if !s.trim().is_empty() {
                            return Some(s.trim().to_string());
                        }
                    }
                }
            }
            _ => {}
        }
    }
    None
}

fn number_at(root: &Value, paths: &[&str]) -> Option<f64> {
    for path in paths {
        let Some(value) = at(root, path) else { continue };
        match value {
            Value::Number(n) if n.is_f64() => return n.as_f64(),
            Value::Number(n) if n.is_u64() || n.is_i64() => return n.as_f64(),
            Value::String(s) if !s.trim().is_empty() => {
                if let Ok(parsed) = s.trim().parse::<f64>() {
                    return Some(parsed);
                }
            }
            _ => {}
        }
    }
    None
}

fn severity_from(value: Option<&str>, risk_score: Option<f64>) -> &'static str {
    let normalized = value.map(|v| v.trim().to_lowercase());
    match normalized.as_deref() {
        Some("critical") | Some("critique") => return "critical",
        Some("high") | Some("élevée") | Some("elevee") => return "high",
        Some("medium") | Some("moyenne") | Some("moderate") => return "medium",
        Some("low") | Some("faible") => return "low",
        Some("info") | Some("informational") => return "info",
        _ => {}
    }
    if let Some(score) = risk_score {
        if score >= 80.0 {
            return "critical";
        }
        if score >= 60.0 {
            return "high";
        }
        if score >= 40.0 {
            return "medium";
        }
        if score > 0.0 {
            return "low";
        }
    }
    "unknown"
}

pub fn summarize_alert(input: &Value) -> AlertSummary {
    let root = if is_object(input) {
        input.get("_source").filter(|s| is_object(s)).unwrap_or(input)
    } else {
        input
    };
    let search_hit = if is_object(input) {
        input.get("_source").filter(|s| is_object(s)).map(|_| input)
    } else {
        None
    };

    let rule_name = text_at(
        root,
        &[
            "rule.name",
            "signal.rule.name",
            "kibana.alert.rule.name",
            "kibana.alert.rule_name",
            "alert.rule.name",
        ],
    );
    let rule_id = text_at(
        root,
        &[
            "rule.id",
            "signal.rule.rule_id",
            "kibana.alert.rule.rule_id",
            "rule.rule_id",
        ],
    );
    let rule_description = text_at(
        root,
        &[
            "rule.description",
            "signal.rule.description",
            "kibana.alert.rule.description",
        ],
    );
    let risk_score = number_at(
        root,
        &[
            "rule.risk_score",
            "signal.rule.risk_score",
            "kibana.alert.rule.risk_score",
            "kibana.alert.risk_score",
        ],
    );
    let severity_text = text_at(
        root,
        &[
            "rule.severity",
            "signal.rule.severity",
            "kibana.alert.rule.severity",
            "kibana.alert.severity",
        ],
    );
    let severity = severity_from(severity_text.as_deref(), risk_score).to_string();
    let timestamp = text_at(
        root,
        &[
            "@timestamp",
            "event.created",
            "event.ingested",
            "kibana.alert.start",
            "signal.original_time",
        ],
    );
    let host = text_at(
        root,
        &[
            "host.name",
            "host.hostname",
            "agent.name",
            "observer.hostname",
            "kibana.alert.host.name",
        ],
    );
    let user = text_at(
        root,
        &[
            "user.name",
            "user.target.name",
            "user.effective.name",
            "winlog.event_data.TargetUserName",
            "kibana.alert.user.name",
        ],
    );
    let process = text_at(
        root,
        &[
            "process.name",
            "process.executable",
            "winlog.event_data.Image",
            "process.parent.name",
        ],
    );
    let source_ip = text_at(
        root,
        &[
            "source.ip",
            "client.ip",
            "network.source.ip",
            "kibana.alert.source.ip",
        ],
    );
    let destination_ip = text_at(
        root,
        &[
            "destination.ip",
            "server.ip",
            "network.destination.ip",
            "kibana.alert.destination.ip",
        ],
    );
    let message = text_at(
        root,
        &[
            "message",
            "event.original",
            "signal.reason",
            "kibana.alert.reason",
        ],
    );
    let index = text_at(root, &["_index", "kibana.alert.rule.consumer"]).or_else(|| {
        search_hit.and_then(|hit| text_at(hit, &["_index"]))
    });
    let document_id = match search_hit {
        Some(hit) => text_at(hit, &["_id"]).or_else(|| text_at(root, &["_id"])),
        None => text_at(root, &["_id"]),
    };

    let event_categories = match at(root, "event.category") {
        Some(Value::Array(items)) => items
            .iter()
            .filter_map(|item| item.as_str().map(str::to_string))
            .collect::<Vec<_>>(),
        Some(Value::String(s)) if !s.trim().is_empty() => vec![s.trim().to_string()],
        _ => Vec::new(),
    };

    let mut missing: Vec<String> = Vec::new();
    if rule_name.is_none() {
        missing.push("Nom de la règle".to_string());
    }
    if timestamp.is_none() {
        missing.push("Horodatage de l'alerte".to_string());
    }
    if host.is_none() {
        missing.push("Hôte concerné".to_string());
    }
    if user.is_none() {
        missing.push("Utilisateur concerné".to_string());
    }
    if message.is_none() {
        missing.push("Message ou reason de l'événement".to_string());
    }

    let mut key_fields: Vec<KeyField> = Vec::new();
    fn push(key_fields: &mut Vec<KeyField>, label: &str, value: Option<String>) {
        if let Some(v) = value {
            if !v.trim().is_empty() {
                key_fields.push(KeyField {
                    label: label.to_string(),
                    value: v,
                });
            }
        }
    }
    push(&mut key_fields, "Règle", rule_name.clone());
    push(&mut key_fields, "Identifiant de règle", rule_id.clone());
    push(
        &mut key_fields,
        "Sévérité Elastic",
        text_at(
            root,
            &[
                "rule.severity",
                "signal.rule.severity",
                "kibana.alert.severity",
            ],
        ),
    );
    if let Some(score) = risk_score {
        key_fields.push(KeyField {
            label: "Score de risque".to_string(),
            value: format_score(score),
        });
    }
    push(&mut key_fields, "Horodatage", timestamp.clone());
    push(&mut key_fields, "Hôte", host.clone());
    push(&mut key_fields, "Utilisateur", user.clone());
    push(&mut key_fields, "Processus", process.clone());
    push(&mut key_fields, "IP source", source_ip.clone());
    push(&mut key_fields, "IP destination", destination_ip.clone());
    push(&mut key_fields, "Index", index.clone());
    push(&mut key_fields, "Identifiant du document", document_id.clone());
    if !event_categories.is_empty() {
        push(&mut key_fields, "Catégories", Some(event_categories.join(", ")));
    }

    AlertSummary {
        rule_name,
        rule_id,
        rule_description,
        severity,
        risk_score,
        timestamp,
        host,
        user,
        process,
        source_ip,
        destination_ip,
        message,
        index,
        document_id,
        event_categories,
        key_fields,
        missing,
    }
}

fn format_score(score: f64) -> String {
    if score.fract() == 0.0 {
        format!("{}", score as i64)
    } else {
        format!("{score}")
    }
}

/// Parse an analyst-pasted alert document. Size caps are enforced by the caller.
pub fn parse_alert_json(raw: &str) -> Result<Value, String> {
    if raw.trim().is_empty() {
        return Err("Collez le JSON de l'alerte Elastic.".to_string());
    }
    let value: Value = serde_json::from_str(raw)
        .map_err(|error| format!("JSON invalide : {error}"))?;
    if !value.is_object() && !value.is_array() {
        return Err("Le JSON doit être un objet ou un tableau.".to_string());
    }
    Ok(value)
}

pub fn alert_title(summary: &AlertSummary) -> String {
    if let Some(name) = &summary.rule_name {
        return name.clone();
    }
    if let Some(message) = &summary.message {
        let mut title: String = message.chars().take(80).collect();
        if title.trim().is_empty() {
            title = "Alerte sans nom".to_string();
        }
        return title;
    }
    "Alerte sans nom".to_string()
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn reads_a_kibana_alert_shape() {
        let alert = json!({
            "_index": "logs-endpoint.events.process-default",
            "_id": "abc123",
            "_source": {
                "rule": { "name": "Suspicious PowerShell Encoded Command", "severity": "high", "risk_score": 73 },
                "@timestamp": "2026-11-18T09:12:44.000Z",
                "host": { "name": "wkstn-042" },
                "user": { "name": "jdoe" },
                "process": { "name": "powershell.exe", "executable": "C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe" },
                "event": { "category": ["process"] },
                "message": "Encoded PowerShell command line detected"
            }
        });
        let summary = summarize_alert(&alert);
        assert_eq!(summary.rule_name.as_deref(), Some("Suspicious PowerShell Encoded Command"));
        assert_eq!(summary.severity, "high");
        assert_eq!(summary.host.as_deref(), Some("wkstn-042"));
        assert_eq!(summary.index.as_deref(), Some("logs-endpoint.events.process-default"));
        assert_eq!(summary.document_id.as_deref(), Some("abc123"));
        assert!(summary.missing.is_empty());
        assert!(summary.key_fields.iter().any(|f| f.label == "Score de risque" && f.value == "73"));
    }

    #[test]
    fn severity_falls_back_to_risk_score() {
        let alert = json!({ "rule": { "name": "X", "risk_score": 85 } });
        let summary = summarize_alert(&alert);
        assert_eq!(summary.severity, "critical");
        assert_eq!(
            alert_title(&summary), "X"
        );
    }

    #[test]
    fn reports_missing_critical_fields() {
        let alert = json!({ "message": "partial flyout copy" });
        let summary = summarize_alert(&alert);
        assert!(summary.missing.contains(&"Nom de la règle".to_string()));
        assert!(summary.missing.contains(&"Hôte concerné".to_string()));
        assert_eq!(alert_title(&summary), "partial flyout copy");
    }

    #[test]
    fn rejects_non_json() {
        assert!(parse_alert_json("not json {").is_err());
        assert!(parse_alert_json("").is_err());
        assert!(parse_alert_json("42").is_err());
    }
}

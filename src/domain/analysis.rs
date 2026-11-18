//! The structured analysis contract. The model must answer with one JSON object
//! matching this schema; llama-server constrains generation with the same JSON
//! Schema, and parsing stays lenient (defaults, clamps, dedupe) because models
//! still drift.

use serde::{Deserialize, Serialize};
use serde_json::{json, Value};

use super::kql;
use super::labels;

pub const PROMPT_VERSION: &str = "soc-v1";

const MAX_LONG_TEXT: usize = 12_000;
const MAX_LIST_ITEM: usize = 6_000;
const MAX_LIST_ITEMS: usize = 40;
const MAX_TIMELINE: usize = 80;
const MAX_HYPOTHESES_RAW: usize = 30;
const MAX_HYPOTHESES: usize = 20;
const MAX_AXES: usize = 30;

#[derive(Clone, Debug, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct TimelineEvent {
    #[serde(default)]
    pub timestamp: String,
    pub event: String,
    #[serde(default)]
    pub source: String,
    #[serde(default)]
    pub certainty: String,
}

#[derive(Clone, Debug, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct Hypothesis {
    pub statement: String,
    #[serde(default)]
    pub status: String,
    #[serde(default = "default_confidence")]
    pub confidence: i64,
    #[serde(default)]
    pub rationale: String,
    #[serde(default)]
    pub evidence: String,
}

#[derive(Clone, Debug, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct InvestigationQuery {
    pub question: String,
    #[serde(default)]
    pub why: String,
    #[serde(default)]
    pub priority: String,
    pub kql: String,
    #[serde(default = "default_target_index")]
    pub target_index: String,
    #[serde(default = "default_time_range")]
    pub time_range: String,
    #[serde(default)]
    pub expected_signal: String,
}

#[derive(Clone, Debug, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct ProvisionalAssessment {
    #[serde(default)]
    pub verdict: String,
    #[serde(default)]
    pub confidence: i64,
    #[serde(default)]
    pub rationale: String,
}

impl Default for ProvisionalAssessment {
    fn default() -> Self {
        ProvisionalAssessment {
            verdict: "undetermined".to_string(),
            confidence: 0,
            rationale: String::new(),
        }
    }
}

#[derive(Clone, Debug, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct Analysis {
    pub summary: String,
    #[serde(default)]
    pub rule_explanation: String,
    #[serde(default)]
    pub triggering_event: String,
    #[serde(default)]
    pub context_reconstruction: String,
    #[serde(default)]
    pub timeline: Vec<TimelineEvent>,
    #[serde(default, deserialize_with = "deserialize_string_list")]
    pub facts: Vec<String>,
    #[serde(default, deserialize_with = "deserialize_string_list")]
    pub deductions: Vec<String>,
    #[serde(default)]
    pub hypotheses: Vec<Hypothesis>,
    #[serde(default, deserialize_with = "deserialize_string_list")]
    pub missing_information: Vec<String>,
    #[serde(default)]
    pub investigation_axes: Vec<InvestigationQuery>,
    #[serde(default)]
    pub provisional_assessment: ProvisionalAssessment,
}

fn default_confidence() -> i64 {
    50
}

fn default_target_index() -> String {
    "logs-*".to_string()
}

fn default_time_range() -> String {
    "Dernières 24 heures".to_string()
}

/// Models occasionally return a string where an array is expected. Coerce without
/// hiding the content.
fn deserialize_string_list<'de, D>(deserializer: D) -> Result<Vec<String>, D::Error>
where
    D: serde::Deserializer<'de>,
{
    struct StringListVisitor;
    impl<'de> serde::de::Visitor<'de> for StringListVisitor {
        type Value = Vec<String>;
        fn expecting(&self, formatter: &mut std::fmt::Formatter) -> std::fmt::Result {
            formatter.write_str("array of strings or newline-separated string")
        }
        fn visit_str<E: serde::de::Error>(self, value: &str) -> Result<Self::Value, E> {
            Ok(value
                .split('\n')
                .map(|line| line.trim().trim_start_matches(['-', '*', '•']).trim().to_string())
                .filter(|line| !line.is_empty())
                .collect())
        }
        fn visit_none<E: serde::de::Error>(self) -> Result<Self::Value, E> {
            Ok(Vec::new())
        }
        fn visit_unit<E: serde::de::Error>(self) -> Result<Self::Value, E> {
            Ok(Vec::new())
        }
        fn visit_seq<A: serde::de::SeqAccess<'de>>(self, mut seq: A) -> Result<Self::Value, A::Error> {
            let mut out = Vec::new();
            while let Some(item) = seq.next_element::<String>()? {
                out.push(item);
            }
            Ok(out)
        }
    }
    deserializer.deserialize_any(StringListVisitor)
}

fn clamp_confidence(value: i64) -> i64 {
    value.clamp(0, 100)
}

fn clean_text(value: &str, max: usize) -> String {
    let mut text = value.trim().to_string();
    if text.len() > max {
        text.truncate(max);
    }
    text
}

fn clean_list(values: Vec<String>) -> Vec<String> {
    let mut seen = std::collections::HashSet::new();
    let mut out: Vec<String> = Vec::new();
    for value in values {
        let text = value.trim().split_whitespace().collect::<Vec<_>>().join(" ");
        if text.is_empty() || text.len() > MAX_LIST_ITEM {
            continue;
        }
        let key = text.to_lowercase();
        if !seen.insert(key) {
            continue;
        }
        out.push(text);
        if out.len() >= MAX_LIST_ITEMS {
            break;
        }
    }
    out
}

fn valid_or(value: &str, allowed: &[&str], fallback: &str) -> String {
    if allowed.contains(&value) {
        value.to_string()
    } else {
        fallback.to_string()
    }
}

/// Normalize and clamp a parsed analysis: dedupe lists, validate enums, filter and
/// sanitize every proposed KQL query.
pub fn normalize_analysis(mut analysis: Analysis) -> Analysis {
    analysis.summary = clean_text(&analysis.summary, MAX_LONG_TEXT);
    analysis.rule_explanation = clean_text(&analysis.rule_explanation, MAX_LONG_TEXT);
    analysis.triggering_event = clean_text(&analysis.triggering_event, MAX_LONG_TEXT);
    analysis.context_reconstruction = clean_text(&analysis.context_reconstruction, MAX_LONG_TEXT);
    analysis.facts = clean_list(analysis.facts);
    analysis.deductions = clean_list(analysis.deductions);
    analysis.missing_information = clean_list(analysis.missing_information);

    analysis.timeline = analysis
        .timeline
        .into_iter()
        .take(MAX_TIMELINE)
        .map(|mut event| {
            event.timestamp = clean_text(&event.timestamp, 120);
            event.event = clean_text(&event.event, 2_000);
            event.source = clean_text(&event.source, 300);
            event.certainty = valid_or(&event.certainty, &labels::CERTAINTIES, "fact");
            event
        })
        .take(60)
        .collect();

    let mut seen_hypotheses = std::collections::HashSet::new();
    analysis.hypotheses = analysis
        .hypotheses
        .into_iter()
        .take(MAX_HYPOTHESES_RAW)
        .filter(|h| !h.statement.trim().is_empty())
        .filter(|h| seen_hypotheses.insert(h.statement.trim().to_lowercase()))
        .map(|mut hypothesis| {
            hypothesis.statement = clean_text(&hypothesis.statement, 2_000);
            hypothesis.status = valid_or(&hypothesis.status, &labels::HYPOTHESIS_STATUSES, "open");
            hypothesis.confidence = clamp_confidence(hypothesis.confidence);
            hypothesis.rationale = clean_text(&hypothesis.rationale, 4_000);
            hypothesis.evidence = clean_text(&hypothesis.evidence, 4_000);
            hypothesis
        })
        .take(MAX_HYPOTHESES)
        .collect();

    let mut seen_kql = std::collections::HashSet::new();
    analysis.investigation_axes = analysis
        .investigation_axes
        .into_iter()
        .filter(|query| !query.kql.trim().is_empty() && !query.question.trim().is_empty())
        .filter(|query| kql::is_likely_kql(&query.kql))
        .filter(|query| seen_kql.insert(query.kql.trim().to_string()))
        .map(|mut query| {
            query.question = clean_text(&query.question, 1_000);
            query.why = clean_text(&query.why, 3_000);
            query.priority = valid_or(&query.priority, &labels::PRIORITIES, "medium");
            query.kql = kql::sanitize_kql(&query.kql);
            query.target_index = if query.target_index.trim().is_empty() {
                default_target_index()
            } else {
                clean_text(&query.target_index, 300)
            };
            query.time_range = if query.time_range.trim().is_empty() {
                default_time_range()
            } else {
                clean_text(&query.time_range, 200)
            };
            query.expected_signal = clean_text(&query.expected_signal, 2_000);
            query
        })
        .take(MAX_AXES)
        .collect();

    analysis.provisional_assessment.verdict = valid_or(
        &analysis.provisional_assessment.verdict,
        &labels::PROVISIONAL_VERDICTS,
        "undetermined",
    );
    analysis.provisional_assessment.confidence =
        clamp_confidence(analysis.provisional_assessment.confidence);
    analysis.provisional_assessment.rationale =
        clean_text(&analysis.provisional_assessment.rationale, 4_000);
    analysis
}

/// Strip a markdown fence and any prose around the JSON object models sometimes add.
pub fn extract_json_object(text: &str) -> &str {
    let trimmed = text.trim();
    let fenced_start = trimmed.find("```");
    let candidate: &str = if let Some(start) = fenced_start {
        let after = &trimmed[start + 3..];
        let after = after.strip_prefix("json").unwrap_or(after);
        let after = after.trim_start();
        if let Some(end) = after.find("```") {
            &after[..end]
        } else {
            after
        }
    } else {
        trimmed
    };
    let start = candidate.find('{');
    let end = candidate.rfind('}');
    match (start, end) {
        (Some(s), Some(e)) if e > s => &candidate[s..=e],
        _ => candidate,
    }
}

/// Parse a raw model response into a validated analysis. The caller keeps the raw
/// response for traceability; only the normalized version is trusted for display.
pub fn parse_analysis(raw: &str) -> Result<Analysis, String> {
    let json_text = extract_json_object(raw);
    let value: Value = match serde_json::from_str(json_text) {
        Ok(value) => value,
        Err(error) => {
            let mut message = format!("La réponse du modèle n'est pas un JSON valide ({error}).");
            // A cut-off list is the signature of the model hitting its token
            // limit mid-answer; say so explicitly instead of a bare EOF.
            if error.to_string().contains("EOF") {
                message.push_str(" La réponse a probablement été tronquée par la limite de jetons.");
            }
            return Err(message);
        }
    };
    let analysis: Analysis = serde_json::from_value(value).map_err(|error| {
        format!("La réponse du modèle ne respecte pas le schéma attendu ({error}).")
    })?;
    if analysis.summary.trim().is_empty() {
        return Err("La réponse du modèle ne respecte pas le schéma attendu (summary requis)."
            .to_string());
    }
    Ok(normalize_analysis(analysis))
}

/// The JSON Schema sent to llama-server as `response_format` so generation is
/// constrained to the analysis contract at decode time. Every main field is
/// required: a grammar that allows omitting them lets a small model emit a bare
/// summary and close the object, so the arrays must at least be opened.
pub fn analysis_json_schema() -> Value {
    json!({
        "type": "object",
        "required": [
            "summary", "ruleExplanation", "triggeringEvent", "contextReconstruction",
            "timeline", "facts", "deductions", "hypotheses", "missingInformation",
            "investigationAxes", "provisionalAssessment"
        ],
        "properties": {
            "summary": { "type": "string", "minLength": 1, "maxLength": MAX_LONG_TEXT },
            "ruleExplanation": { "type": "string" },
            "triggeringEvent": { "type": "string" },
            "contextReconstruction": { "type": "string" },
            "timeline": {
                "type": "array",
                "maxItems": MAX_TIMELINE,
                "items": {
                    "type": "object",
                    "required": ["timestamp", "event", "source", "certainty"],
                    "properties": {
                        "timestamp": { "type": "string", "maxLength": 120 },
                        "event": { "type": "string", "minLength": 1, "maxLength": 2000 },
                        "source": { "type": "string", "maxLength": 300 },
                        "certainty": { "type": "string", "enum": ["fact", "deduction", "hypothesis"] }
                    }
                }
            },
            "facts": { "type": "array", "maxItems": MAX_LIST_ITEMS, "items": { "type": "string", "maxLength": MAX_LIST_ITEM } },
            "deductions": { "type": "array", "maxItems": MAX_LIST_ITEMS, "items": { "type": "string", "maxLength": MAX_LIST_ITEM } },
            "hypotheses": {
                "type": "array",
                "maxItems": MAX_HYPOTHESES_RAW,
                "items": {
                    "type": "object",
                    "required": ["statement", "status", "confidence", "rationale", "evidence"],
                    "properties": {
                        "statement": { "type": "string", "minLength": 1, "maxLength": 2000 },
                        "status": { "type": "string", "enum": ["open", "supported", "refuted", "inconclusive"] },
                        "confidence": { "type": "integer", "minimum": 0, "maximum": 100 },
                        "rationale": { "type": "string", "maxLength": 4000 },
                        "evidence": { "type": "string", "maxLength": 4000 }
                    }
                }
            },
            "missingInformation": { "type": "array", "maxItems": MAX_LIST_ITEMS, "items": { "type": "string", "maxLength": MAX_LIST_ITEM } },
            "investigationAxes": {
                "type": "array",
                "minItems": 8,
                "maxItems": MAX_AXES,
                "items": {
                    "type": "object",
                    "required": ["question", "why", "priority", "kql", "targetIndex", "timeRange", "expectedSignal"],
                    "properties": {
                        "question": { "type": "string", "minLength": 1, "maxLength": 1000 },
                        "why": { "type": "string", "maxLength": 3000 },
                        "priority": { "type": "string", "enum": ["high", "medium", "low"] },
                        "kql": { "type": "string", "minLength": 1, "maxLength": 5000 },
                        "targetIndex": { "type": "string", "maxLength": 300 },
                        "timeRange": { "type": "string", "maxLength": 200 },
                        "expectedSignal": { "type": "string", "maxLength": 2000 }
                    }
                }
            },
            "provisionalAssessment": {
                "type": "object",
                "required": ["verdict", "confidence", "rationale"],
                "properties": {
                    "verdict": { "type": "string", "enum": ["false_positive", "legitimate", "confirmed_incident", "watch", "undetermined"] },
                    "confidence": { "type": "integer", "minimum": 0, "maximum": 100 },
                    "rationale": { "type": "string", "maxLength": 4000 }
                }
            }
        }
    })
}

/// Focused schema for the KQL completion pass: one array, nothing else.
pub fn axes_json_schema() -> Value {
    json!({
        "type": "object",
        "required": ["investigationAxes"],
        "properties": {
            "investigationAxes": {
                "type": "array",
                "minItems": 8,
                "maxItems": MAX_AXES,
                "items": {
                    "type": "object",
                    "required": ["question", "why", "priority", "kql", "targetIndex", "timeRange", "expectedSignal"],
                    "properties": {
                        "question": { "type": "string", "minLength": 1, "maxLength": 1000 },
                        "why": { "type": "string", "maxLength": 3000 },
                        "priority": { "type": "string", "enum": ["high", "medium", "low"] },
                        "kql": { "type": "string", "minLength": 1, "maxLength": 5000 },
                        "targetIndex": { "type": "string", "maxLength": 300 },
                        "timeRange": { "type": "string", "maxLength": 200 },
                        "expectedSignal": { "type": "string", "maxLength": 2000 }
                    }
                }
            }
        }
    })
}

/// Parse the completion pass response: normalized, filtered, deduplicated axes.
pub fn parse_axes(raw: &str) -> Result<Vec<InvestigationQuery>, String> {
    let json_text = extract_json_object(raw);
    let value: Value = serde_json::from_str(json_text)
        .map_err(|error| format!("La passe KQL n'est pas un JSON valide ({error})."))?;
    let axes: Option<Vec<InvestigationQuery>> = serde_json::from_value(value["investigationAxes"].clone())
        .map_err(|error| format!("La passe KQL ne respecte pas le schéma attendu ({error})."))?;
    let mut seen_kql = std::collections::HashSet::new();
    let mut seen_questions = std::collections::HashSet::new();
    Ok(axes
        .unwrap_or_default()
        .into_iter()
        .filter(|query| !query.kql.trim().is_empty() && !query.question.trim().is_empty())
        .filter(|query| kql::is_likely_kql(&query.kql))
        .filter(|query| seen_kql.insert(query.kql.trim().to_lowercase()))
        .filter(|query| seen_questions.insert(query.question.trim().to_lowercase()))
        .take(MAX_AXES)
        .map(|mut query| {
            query.question = clean_text(&query.question, 1_000);
            query.why = clean_text(&query.why, 3_000);
            query.priority = valid_or(&query.priority, &labels::PRIORITIES, "medium");
            query.kql = kql::sanitize_kql(&query.kql);
            query.target_index = if query.target_index.trim().is_empty() {
                default_target_index()
            } else {
                clean_text(&query.target_index, 300)
            };
            query.time_range = if query.time_range.trim().is_empty() {
                default_time_range()
            } else {
                clean_text(&query.time_range, 200)
            };
            query.expected_signal = clean_text(&query.expected_signal, 2_000);
            query
        })
        .collect())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_axes_completion_pass() {
        let raw = r#"{"investigationAxes":[
            {"question":"Processus enfants ?","why":"Lignée","priority":"high","kql":"process.parent.name:\"powershell.exe\"","targetIndex":"logs-*","timeRange":"Dernières 24 heures","expectedSignal":"Stager"},
            {"question":"Processus enfants ?","why":"Doublon","priority":"high","kql":"process.parent.name:\"powershell.exe\"","targetIndex":"logs-*","timeRange":"24h","expectedSignal":"dup"},
            {"question":"Rejet SPL","why":"x","priority":"low","kql":"search in (idx) | stats count","targetIndex":"logs-*","timeRange":"24h","expectedSignal":"x"},
            {"question":"Réseau ?","why":"C2","priority":"high","kql":"host.name:\"wkstn-042\" and event.category:network","targetIndex":"logs-*","timeRange":"24h","expectedSignal":"Connexions sortantes"}
        ]}"#;
        let axes = parse_axes(raw).expect("parses");
        assert_eq!(axes.len(), 2);
        assert!(axes.iter().all(|q| kql::is_likely_kql(&q.kql)));
        assert!(axes[0].kql.contains("powershell.exe"));
    }

    #[test]
    fn rejects_axes_garbage() {
        assert!(parse_axes("not json").is_err());
        assert!(parse_axes(r#"{"investigationAxes": "oops"}"#).is_err());
        let empty = parse_axes(r#"{"investigationAxes": []}"#).unwrap();
        assert!(empty.is_empty());
    }

    #[test]
    fn parses_a_full_response() {
        let raw = r#"```json
        {"summary":"Alerte PowerShell encodée sur wkstn-042.","ruleExplanation":"Détecte une commande encodée.",
        "timeline":[{"timestamp":"2026-11-18T09:12:44Z","event":"powershell.exe lancé","source":"process","certainty":"fact"}],
        "facts":["Le processus est powershell.exe."],
        "deductions":[],
        "hypotheses":[{"statement":"Commande administrative légitime","status":"open","confidence":40}],
        "missingInformation":["Ligne de commande complète."],
        "investigationAxes":[{"question":"Quels processus enfants ?","kql":"process.parent.name:\"powershell.exe\"","priority":"high","targetIndex":"logs-*","timeRange":"Dernières 24 heures","expectedSignal":"Processus enfants suspects"}],
        "provisionalAssessment":{"verdict":"watch","confidence":55,"rationale":"Trop peu de contexte."}}
        ```"#;
        let analysis = parse_analysis(raw).expect("parses");
        assert_eq!(analysis.timeline.len(), 1);
        assert_eq!(analysis.investigation_axes.len(), 1);
        assert_eq!(analysis.provisional_assessment.verdict, "watch");
        assert_eq!(analysis.hypotheses[0].confidence, 40);
    }

    #[test]
    fn filters_non_kql_and_dedupes() {
        let value = json!({
            "summary": "ok",
            "investigationAxes": [
                { "question": "a", "kql": "process.name:\"x\" and user.name:\"y\"" },
                { "question": "b", "kql": "process.name:\"x\" and user.name:\"y\"" },
                { "question": "c", "kql": "search in (index)" },
                { "question": "d", "kql": "SELECT 1" }
            ],
            "facts": ["Fait un.", "fait un.", "  "]
        });
        let analysis: Analysis = serde_json::from_value(value).unwrap();
        let normalized = normalize_analysis(analysis);
        assert_eq!(normalized.investigation_axes.len(), 1);
        assert_eq!(normalized.facts.len(), 1);
    }

    #[test]
    fn coerces_string_lists_and_clamps_confidence() {
        let value = json!({
            "summary": "ok",
            "facts": "- fait a\n- fait b\n- fait c",
            "hypotheses": [{ "statement": "H", "confidence": 250 }]
        });
        let analysis: Analysis = serde_json::from_value(value).unwrap();
        let normalized = normalize_analysis(analysis);
        assert_eq!(normalized.facts, vec!["fait a".to_string(), "fait b".to_string(), "fait c".to_string()]);
        assert_eq!(normalized.hypotheses[0].confidence, 100);
    }

    #[test]
    fn rejects_invalid_or_empty_schemas() {
        assert!(parse_analysis("not json at all").is_err());
        assert!(parse_analysis("{\"summary\":\"\"}").is_err());
        assert!(parse_analysis("{\"facts\":[]}").is_err());
    }

    #[test]
    fn schema_is_valid_json_schema() {
        let schema = analysis_json_schema();
        assert_eq!(schema["type"], "object");
        assert!(schema["properties"]["investigationAxes"]["items"]["required"]
            .as_array()
            .unwrap()
            .contains(&json!("kql")));
        // Every main field is required: a grammar that lets the model omit them
        // produces a bare summary and closes the object.
        let required = schema["required"].as_array().unwrap();
        for field in [
            "summary", "timeline", "facts", "deductions", "hypotheses",
            "missingInformation", "investigationAxes", "provisionalAssessment",
        ] {
            assert!(required.contains(&json!(field)), "missing required field {field}");
        }
        assert!(schema["properties"]["provisionalAssessment"]["required"]
            .as_array()
            .unwrap()
            .contains(&json!("verdict")));
    }
}

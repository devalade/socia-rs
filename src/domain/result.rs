//! Deterministic evidence description. It never interprets a 0 as absence of activity.

use serde_json::Value;

#[derive(Clone, Debug, Default, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ResultMeta {
    pub row_count: Option<i64>,
    pub summary: String,
    pub took: Option<i64>,
    pub timed_out: Option<bool>,
    pub aggregation_names: Vec<String>,
    pub fields: Vec<String>,
    pub shape: String,
}

const EMPTY_RESULT_WARNING: &str = "0 ligne retournée. Un résultat vide ne prouve pas l'absence d'activité : il peut refléter un problème de collecte, d'index, de rétention, de filtre, de privilèges ou de plage temporelle.";

pub fn describe_result(parsed: &Value) -> ResultMeta {
    let mut row_count: Option<i64> = None;
    let mut shape = "objet".to_string();
    let mut took: Option<i64> = None;
    let mut timed_out: Option<bool> = None;
    let mut aggregation_names: Vec<String> = Vec::new();
    let mut extra_fields: Vec<String> = Vec::new();
    let mut sample: Vec<&Value> = Vec::new();

    match parsed {
        Value::Array(items) => {
            row_count = Some(items.len() as i64);
            shape = "tableau".to_string();
            sample = items.iter().filter(|row| row.as_object().is_some()).collect();
        }
        Value::Object(obj) => {
            if let Some(Value::Object(hits)) = obj.get("hits") {
                shape = "réponse Elasticsearch (hits)".to_string();
                match hits.get("total") {
                    Some(Value::Number(total)) => {
                        row_count = total.as_i64().or_else(|| total.as_f64().map(|f| f as i64));
                    }
                    Some(Value::Object(total_obj)) => {
                        if let Some(Value::Number(value)) = total_obj.get("value") {
                            row_count = value.as_i64();
                        }
                    }
                    _ => {}
                }
                if let Some(hits_list) = hits.get("hits") {
                    if let Value::Array(inner) = hits_list {
                        if row_count.is_none() {
                            row_count = Some(inner.len() as i64);
                        }
                        for hit in inner.iter().take(50) {
                            match hit.as_object() {
                                Some(map) if map.contains_key("_source") => {
                                    if let Some(source) = map.get("_source") {
                                        if source.as_object().is_some() {
                                            sample.push(source);
                                        }
                                    }
                                }
                                Some(_) => sample.push(hit),
                                None => {}
                            }
                        }
                    }
                }
                if let Some(Value::Number(_)) = hits.get("max_score") {
                    extra_fields.push("max_score".to_string());
                }
            } else if let Some(Value::Array(rows)) = obj.get("rows") {
                shape = "objet avec rows".to_string();
                row_count = Some(rows.len() as i64);
                sample = rows.iter().filter(|row| row.as_object().is_some()).collect();
            } else if let Some(Value::Array(data)) = obj.get("data") {
                shape = "objet avec data".to_string();
                row_count = Some(data.len() as i64);
                sample = data.iter().filter(|row| row.as_object().is_some()).collect();
            }
            if let Some(Value::Number(ms)) = obj.get("took") {
                took = ms.as_i64();
            }
            if let Some(Value::Bool(flag)) = obj.get("timed_out") {
                timed_out = Some(*flag);
            }
            if let Some(Value::Object(aggs)) = obj.get("aggregations") {
                aggregation_names = aggs.keys().take(8).cloned().collect();
            }
            if let Some(Value::Object(error)) = obj.get("error") {
                shape = "réponse d'erreur Elasticsearch".to_string();
                if let Some(Value::String(reason)) = error.get("reason") {
                    let mut short: String = reason.chars().take(160).collect();
                    short = short.trim().to_string();
                    if !short.is_empty() {
                        extra_fields.push(short);
                    }
                }
            }
        }
        _ => {}
    }

    let mut fields: Vec<String> = extra_fields;
    for row in sample.iter().take(10) {
        if let Some(map) = row.as_object() {
            for key in map.keys().take(30) {
                if !fields.iter().any(|f| f == key) {
                    fields.push(key.clone());
                }
            }
        }
    }
    fields.truncate(24);

    let mut parts: Vec<String> = Vec::new();
    match row_count {
        None => parts.push("Nombre de lignes non déterminé.".to_string()),
        Some(0) => parts.push(EMPTY_RESULT_WARNING.to_string()),
        Some(count) => parts.push(format!("{count} ligne{} retournée{}.", plural_s(count), plural_s(count))),
    }
    if let Some(ms) = took {
        parts.push(format!("Temps Elasticsearch : {ms} ms."));
    }
    if timed_out == Some(true) {
        parts.push("La requête a expiré côté SIEM : le résultat est partiel.".to_string());
    }
    if !aggregation_names.is_empty() {
        parts.push(format!("Agrégations : {}.", aggregation_names.join(", ")));
    }
    if !fields.is_empty() {
        let shown: Vec<String> = fields.iter().take(10).cloned().collect();
        parts.push(format!("Champs observés : {}.", shown.join(", ")));
    }

    ResultMeta {
        row_count,
        summary: parts.join(" "),
        took,
        timed_out,
        aggregation_names,
        fields,
        shape,
    }
}

fn plural_s(count: i64) -> &'static str {
    if count > 1 {
        "s"
    } else {
        ""
    }
}

/// Parse an analyst-pasted result document. Size caps are enforced by the caller.
pub fn parse_result_json(raw: &str) -> Result<Value, String> {
    if raw.trim().is_empty() {
        return Err("Collez le JSON du résultat de la recherche.".to_string());
    }
    serde_json::from_str(raw).map_err(|error| format!("JSON invalide : {error}"))
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn empty_es_hits_warn_explicitly() {
        let parsed = json!({ "took": 12, "hits": { "total": { "value": 0 }, "hits": [] } });
        let meta = describe_result(&parsed);
        assert_eq!(meta.row_count, Some(0));
        assert!(meta.summary.contains("ne prouve pas l'absence"));
        assert!(meta.summary.contains("Temps Elasticsearch : 12 ms."));
    }

    #[test]
    fn reads_rows_and_data_shapes() {
        let rows = json!({ "rows": [{ "a": 1 }, { "a": 2 }] });
        assert_eq!(describe_result(&rows).row_count, Some(2));

        let data = json!({ "data": [{ "b": "x" }] });
        let meta = describe_result(&data);
        assert_eq!(meta.row_count, Some(1));
        assert_eq!(meta.shape, "objet avec data");
    }

    #[test]
    fn reads_es_hits_with_source() {
        let parsed = json!({
            "took": 5,
            "hits": {
                "total": 2,
                "hits": [
                    { "_id": "1", "_source": { "host.name": "a", "user.name": "u" } },
                    { "_id": "2", "_source": { "host.name": "b" } }
                ]
            }
        });
        let meta = describe_result(&parsed);
        assert_eq!(meta.row_count, Some(2));
        assert_eq!(meta.shape, "réponse Elasticsearch (hits)");
        assert!(meta.summary.contains("2 lignes retournées."));
        assert!(meta.fields.contains(&"host.name".to_string()));
    }

    #[test]
    fn surfaces_es_errors() {
        let parsed = json!({ "error": { "reason": "index_not_found_exception logs-*" } });
        let meta = describe_result(&parsed);
        assert_eq!(meta.shape, "réponse d'erreur Elasticsearch");
        assert!(meta.fields.iter().any(|f| f.contains("index_not_found")));
    }
}

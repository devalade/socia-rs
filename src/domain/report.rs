//! Deterministic report generation. The report is built from the persisted
//! investigation state only: no model is called, no hallucination is possible.
//! Missing fields are explicit and empty results are never read as absence.

use serde::{Deserialize, Serialize};

use super::alert::AlertSummary;
use super::analysis::Analysis;
use super::labels;

pub const NOT_PROVIDED: &str = "Non renseigné";

#[derive(Clone, Debug, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct ReportQuery {
    pub question: String,
    pub rationale: String,
    pub kql: String,
    pub target_index: String,
    pub time_range: String,
    pub status: String,
    pub result_summary: Option<String>,
    pub result_row_count: Option<i64>,
    pub imported_at: Option<String>,
}

#[derive(Clone, Debug, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct ReportHypothesis {
    pub statement: String,
    pub status: String,
    pub confidence: Option<i64>,
    pub rationale: String,
    pub evidence: String,
}

#[derive(Clone, Debug)]
pub struct ReportInput {
    pub investigation_id: String,
    pub title: String,
    pub severity: String,
    pub created_at: String,
    pub closed_at: Option<String>,
    pub model_label: String,
    pub alert_summary: AlertSummary,
    pub analysis: Option<Analysis>,
    pub hypotheses: Vec<ReportHypothesis>,
    pub queries: Vec<ReportQuery>,
    pub verdict: String,
    pub confidence: Option<i64>,
    pub justification: String,
    pub analyst_comments: Vec<String>,
    pub generated_at: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ReportContent {
    pub title: String,
    pub generated_at: String,
    pub investigation_id: String,
    pub analyst_name: String,
    pub scope: ReportScope,
    pub executive_summary: String,
    pub rule_explanation: String,
    pub triggering_event: String,
    pub context_reconstruction: String,
    pub facts: Vec<String>,
    pub deductions: Vec<String>,
    pub hypotheses: Vec<ReportHypothesis>,
    pub missing_information: Vec<String>,
    pub timeline: Vec<ReportTimelineEvent>,
    pub evidence: Vec<ReportQuery>,
    pub verdict: String,
    pub verdict_label: String,
    pub confidence: Option<i64>,
    pub justification: String,
    pub recommendations: Vec<String>,
    pub limitations: Vec<String>,
    pub comments: Vec<String>,
    pub model_label: String,
    pub created_at: String,
    pub closed_at: Option<String>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ReportScope {
    pub rule_name: String,
    pub rule_id: String,
    pub severity: String,
    pub alert_time: String,
    pub host: String,
    pub user: String,
    pub process: String,
    pub source_ip: String,
    pub destination_ip: String,
    pub index: String,
    pub document_id: String,
    pub categories: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ReportTimelineEvent {
    pub timestamp: String,
    pub event: String,
    pub source: String,
    pub certainty: String,
}

fn or(value: Option<&str>) -> String {
    match value {
        Some(v) if !v.trim().is_empty() => v.trim().to_string(),
        _ => NOT_PROVIDED.to_string(),
    }
}

pub fn build_report_content(input: &ReportInput) -> ReportContent {
    let mut missing: Vec<String> = Vec::new();
    let push_missing = |missing: &mut Vec<String>, item: &str| {
        if !missing.iter().any(|m| m == item) {
            missing.push(item.to_string());
        }
    };

    if let Some(analysis) = &input.analysis {
        for item in &analysis.missing_information {
            push_missing(&mut missing, item);
        }
    }
    if input.alert_summary.rule_name.is_none() {
        push_missing(&mut missing, "Nom de la règle");
    }
    if input.alert_summary.timestamp.is_none() {
        push_missing(&mut missing, "Horodatage de l'alerte");
    }
    if input.alert_summary.host.is_none() {
        push_missing(&mut missing, "Hôte concerné");
    }
    if input.alert_summary.user.is_none() {
        push_missing(&mut missing, "Utilisateur concerné");
    }
    for item in &input.alert_summary.missing {
        push_missing(&mut missing, item);
    }
    if input.justification.trim().is_empty() {
        push_missing(&mut missing, "Justification du verdict");
    }
    if input.confidence.is_none() {
        push_missing(&mut missing, "Niveau de confiance");
    }

    let recommendations =
        build_recommendations(&input.verdict, input.analysis.as_ref(), &missing);
    let evidence: Vec<ReportQuery> = input
        .queries
        .iter()
        .filter(|query| query.status == "executed")
        .cloned()
        .collect();

    let analysis = input.analysis.as_ref();
    ReportContent {
        title: input.title.clone(),
        generated_at: input.generated_at.clone(),
        investigation_id: input.investigation_id.clone(),
        analyst_name: "Analyste SOC".to_string(),
        scope: ReportScope {
            rule_name: or(input.alert_summary.rule_name.as_deref()),
            rule_id: or(input.alert_summary.rule_id.as_deref()),
            severity: or(Some(labels::severity_label(&input.severity))),
            alert_time: or(input.alert_summary.timestamp.as_deref()),
            host: or(input.alert_summary.host.as_deref()),
            user: or(input.alert_summary.user.as_deref()),
            process: or(input.alert_summary.process.as_deref()),
            source_ip: or(input.alert_summary.source_ip.as_deref()),
            destination_ip: or(input.alert_summary.destination_ip.as_deref()),
            index: or(input.alert_summary.index.as_deref()),
            document_id: or(input.alert_summary.document_id.as_deref()),
            categories: or(Some(&input.alert_summary.event_categories.join(", "))),
        },
        executive_summary: or(analysis.map(|a| a.summary.as_str())),
        rule_explanation: or(analysis.map(|a| a.rule_explanation.as_str())),
        triggering_event: or(analysis.map(|a| a.triggering_event.as_str())),
        context_reconstruction: or(analysis.map(|a| a.context_reconstruction.as_str())),
        facts: analysis.map(|a| a.facts.clone()).unwrap_or_default(),
        deductions: analysis.map(|a| a.deductions.clone()).unwrap_or_default(),
        hypotheses: input.hypotheses.clone(),
        missing_information: missing,
        timeline: analysis
            .map(|a| {
                a.timeline
                    .iter()
                    .map(|event| ReportTimelineEvent {
                        timestamp: event.timestamp.clone(),
                        event: event.event.clone(),
                        source: event.source.clone(),
                        certainty: labels::certainty_label(&event.certainty).to_string(),
                    })
                    .collect::<Vec<_>>()
            })
            .unwrap_or_default(),
        evidence,
        verdict: input.verdict.clone(),
        verdict_label: labels::verdict_label(&input.verdict).to_string(),
        confidence: input.confidence,
        justification: or(Some(input.justification.as_str())),
        recommendations,
        limitations: vec![
            "SOCIA ne se connecte ni à Kibana ni à Elasticsearch et n'exécute aucune requête. Toutes les recherches ont été exécutées par l'analyste dans son SIEM.".to_string(),
            "Les résultats vides, partiels ou non importés ne constituent pas une preuve d'absence d'activité.".to_string(),
            "Le rapport ne reflète que les informations transmises à SOCIA à la date de génération.".to_string(),
        ],
        comments: input.analyst_comments.clone(),
        model_label: input.model_label.clone(),
        created_at: input.created_at.clone(),
        closed_at: input.closed_at.clone(),
    }
}

fn build_recommendations(
    verdict: &str,
    analysis: Option<&Analysis>,
    missing: &[String],
) -> Vec<String> {
    let mut out: Vec<String> = Vec::new();
    match verdict {
        "confirmed_incident" => {
            out.push("Isoler ou contenir l'hôte concerné selon la procédure d'incident en vigueur.".to_string());
            out.push("Préserver les artefacts (mémoire, journaux, processus, connexions) avant toute remédiation.".to_string());
            out.push("Révoquer les sessions et identifiants exposés, puis vérifier les mouvements latéraux.".to_string());
        }
        "false_positive" => {
            out.push("Documenter la cause du faux positif et joindre la preuve utilisée.".to_string());
            out.push("Proposer un ajustement de la règle au propriétaire de la détection, sans le modifier directement.".to_string());
        }
        "legitimate" => {
            out.push("Documenter l'activité légitime et l'entité qui l'a autorisée.".to_string());
            out.push("Vérifier si une exception de détection est justifiée, avec validation du propriétaire de la règle.".to_string());
        }
        "watch" => {
            out.push("Définir un critère de reprise et une échéance de réévaluation.".to_string());
            out.push("Surveiller les entités concernées et rouvrir l'investigation si un nouvel événement apparaît.".to_string());
        }
        _ => {}
    }
    for item in missing.iter().take(5) {
        out.push(format!("Obtenir l'information manquante : {item}."));
    }
    if let Some(analysis) = analysis {
        for hypothesis in analysis.hypotheses.iter().filter(|h| h.status == "open").take(3) {
            out.push(format!("Tester l'hypothèse ouverte : {}.", hypothesis.statement));
        }
    }
    let mut seen = std::collections::HashSet::new();
    out.retain(|item| seen.insert(item.clone()));
    out.truncate(12);
    out
}

fn h(level: usize, text: &str) -> String {
    format!("{} {}", "#".repeat(level), text)
}

fn bullets(items: &[String], fallback: &str) -> String {
    if items.is_empty() {
        return format!("- {fallback}");
    }
    items.iter().map(|item| format!("- {item}")).collect::<Vec<_>>().join("\n")
}

fn value(text: Option<&str>) -> String {
    or(text)
}

pub fn report_to_markdown(report: &ReportContent) -> String {
    let timeline = if report.timeline.is_empty() {
        format!("| {} | Aucun événement horodaté reconstruit. | {} | {} |", NOT_PROVIDED, NOT_PROVIDED, NOT_PROVIDED)
    } else {
        report
            .timeline
            .iter()
            .map(|event| {
                format!(
                    "| {} | {} | {} | {} |",
                    value(Some(event.timestamp.as_str())),
                    event.event,
                    value(Some(event.source.as_str())),
                    event.certainty
                )
            })
            .collect::<Vec<_>>()
            .join("\n")
    };

    let evidence = if report.evidence.is_empty() {
        format!("Aucun résultat de recherche n'a été importé. {NOT_PROVIDED}.")
    } else {
        report
            .evidence
            .iter()
            .enumerate()
            .map(|(index, query)| {
                format!(
                    "### Requête {} : {}\n\n- **Statut** : {}\n- **Index** : {}\n- **Période** : {}\n- **Lignes retournées** : {}\n- **Importée le** : {}\n- **Justification** : {}\n\n```kql\n{}\n```\n\n**Interprétation du résultat** : {}",
                    index + 1,
                    query.question,
                    if query.status == "executed" { "Exécutée par l'analyste" } else { query.status.as_str() },
                    value(Some(query.target_index.as_str())),
                    value(Some(query.time_range.as_str())),
                    query.result_row_count.map(|c| c.to_string()).map(|s| s).map_or_else(|| NOT_PROVIDED.to_string(), |v| v),
                    value(query.imported_at.as_deref()),
                    value(Some(query.rationale.as_str())),
                    query.kql,
                    value(query.result_summary.as_deref()),
                )
            })
            .collect::<Vec<_>>()
            .join("\n\n---\n\n")
    };

    let hypotheses = if report.hypotheses.is_empty() {
        format!("- {NOT_PROVIDED}.")
    } else {
        report
            .hypotheses
            .iter()
            .map(|hyp| {
                format!(
                    "- **{}** · statut : {} · confiance : {}%\n  - Raisonnement : {}\n  - Preuves : {}",
                    hyp.statement,
                    hyp.status,
                    hyp.confidence.map(|c| c.to_string()).unwrap_or_else(|| NOT_PROVIDED.to_string()),
                    value(Some(hyp.rationale.as_str())),
                    value(Some(hyp.evidence.as_str()))
                )
            })
            .collect::<Vec<_>>()
            .join("\n")
    };

    let confidence = match report.confidence {
        Some(c) => format!("{c}%"),
        None => NOT_PROVIDED.to_string(),
    };

    format!(
        r#"{h1}

**{title}**

| Champ | Valeur |
| --- | --- |
| Identifiant | {investigation_id} |
| Analyste | {analyst_name} |
| Généré le | {generated_at} |
| Modèle | {model_label} |
| Ouvert le | {created_at} |
| Clôturé le | {closed_at} |

{h_verdict}

**{verdict_label}** · confiance : {confidence}

{justification}

{h_scope}

| Champ | Valeur |
| --- | --- |
| Règle | {scope_rule_name} |
| Identifiant de règle | {scope_rule_id} |
| Sévérité | {scope_severity} |
| Horodatage | {scope_alert_time} |
| Hôte | {scope_host} |
| Utilisateur | {scope_user} |
| Processus | {scope_process} |
| IP source | {scope_source_ip} |
| IP destination | {scope_destination_ip} |
| Index | {scope_index} |
| Document | {scope_document_id} |

{h_summary}

{executive_summary}

{h_rule}

{h3_rule}

{rule_explanation}

{h3_trigger}

{triggering_event}

{h3_context}

{context_reconstruction}

{h_facts}

{facts}

{h_deductions}

{deductions}

{h_hypotheses}

{hypotheses}

{h_timeline}

| Horodatage | Événement | Source | Nature |
| --- | --- | --- | --- |
{timeline}

{h_evidence}

{evidence}

{h_missing}

{missing}

{h_recommendations}

{recommendations}

{h_comments}

{comments}

{h_limits}

{limitations}

{h_traceability}

- Généré par SOCIA le {generated_at}
- Modèle : {model_label}
- Version du prompt : soc-v1
- Aucune commande n'a été exécutée par SOCIA.
"#,
        h1 = h(1, "Rapport d'investigation SOC"),
        title = report.title,
        investigation_id = report.investigation_id,
        analyst_name = report.analyst_name,
        generated_at = report.generated_at,
        model_label = report.model_label,
        created_at = report.created_at,
        closed_at = value(report.closed_at.as_deref()),
        h_verdict = h(2, "Verdict"),
        verdict_label = report.verdict_label,
        confidence = confidence,
        justification = report.justification,
        h_scope = h(2, "Périmètre de l'alerte"),
        scope_rule_name = report.scope.rule_name,
        scope_rule_id = report.scope.rule_id,
        scope_severity = report.scope.severity,
        scope_alert_time = report.scope.alert_time,
        scope_host = report.scope.host,
        scope_user = report.scope.user,
        scope_process = report.scope.process,
        scope_source_ip = report.scope.source_ip,
        scope_destination_ip = report.scope.destination_ip,
        scope_index = report.scope.index,
        scope_document_id = report.scope.document_id,
        h_summary = h(2, "Synthèse exécutive"),
        executive_summary = report.executive_summary,
        h_rule = h(2, "Lecture de la règle et événement déclencheur"),
        h3_rule = h(3, "Règle"),
        rule_explanation = report.rule_explanation,
        h3_trigger = h(3, "Événement déclencheur"),
        triggering_event = report.triggering_event,
        h3_context = h(3, "Contexte et limites"),
        context_reconstruction = report.context_reconstruction,
        h_facts = h(2, "Faits observés"),
        facts = bullets(&report.facts, "Aucun fait explicitement extrait."),
        h_deductions = h(2, "Déductions"),
        deductions = bullets(&report.deductions, "Aucune déduction formulée."),
        h_hypotheses = h(2, "Hypothèses"),
        hypotheses = hypotheses,
        h_timeline = h(2, "Chronologie"),
        timeline = timeline,
        h_evidence = h(2, "Preuves et recherches"),
        evidence = evidence,
        h_missing = h(2, "Informations manquantes"),
        missing = bullets(
            &report.missing_information,
            "Aucune information manquante identifiée. Non renseigné si l'analyste n'a pas documenté ce point."
        ),
        h_recommendations = h(2, "Recommandations"),
        recommendations = bullets(&report.recommendations, "Aucune recommandation particulière."),
        h_comments = h(2, "Notes de l'analyste"),
        comments = bullets(&report.comments, "Aucun commentaire."),
        h_limits = h(2, "Limites"),
        limitations = bullets(&report.limitations, "Aucune limite documentée."),
        h_traceability = h(2, "Traçabilité"),
    )
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn sample_input(verdict: &str) -> ReportInput {
        let alert_summary: AlertSummary =
            serde_json::from_value(json!({
                "ruleName": "Suspicious PowerShell Encoded Command",
                "severity": "high",
                "timestamp": "2026-11-18T09:12:44Z",
                "host": "wkstn-042",
                "user": "jdoe",
                "process": "powershell.exe",
                "keyFields": [{ "label": "Règle", "value": "Suspicious PowerShell Encoded Command" }],
                "missing": [],
                "eventCategories": ["process"]
            }))
            .unwrap();
        let analysis: Analysis = serde_json::from_value(json!({
            "summary": "Commande PowerShell encodée détectée sur wkstn-042.",
            "facts": ["Le processus est powershell.exe."],
            "missingInformation": ["Ligne de commande complète."],
            "hypotheses": [{ "statement": "Commande administrative légitime", "status": "open", "confidence": 40 }],
            "timeline": [{ "timestamp": "2026-11-18T09:12:44Z", "event": "powershell.exe lancé", "source": "process", "certainty": "fact" }]
        }))
        .unwrap();
        ReportInput {
            investigation_id: "inv-test".to_string(),
            title: "PowerShell encodé wkstn-042".to_string(),
            severity: "high".to_string(),
            created_at: "2026-11-18T09:30:00Z".to_string(),
            closed_at: None,
            model_label: "llama.cpp (local)".to_string(),
            alert_summary,
            analysis: Some(analysis),
            hypotheses: vec![ReportHypothesis {
                statement: "Commande administrative légitime".to_string(),
                status: "open".to_string(),
                confidence: Some(40),
                rationale: String::new(),
                evidence: String::new(),
            }],
            queries: vec![ReportQuery {
                question: "Processus enfants ?".to_string(),
                rationale: "Vérifier la lignée.".to_string(),
                kql: "process.parent.name:\"powershell.exe\"".to_string(),
                target_index: "logs-*".to_string(),
                time_range: "Dernières 24 heures".to_string(),
                status: "executed".to_string(),
                result_summary: Some("3 lignes retournées.".to_string()),
                result_row_count: Some(3),
                imported_at: Some("2026-11-18T10:00:00Z".to_string()),
            }],
            verdict: verdict.to_string(),
            confidence: Some(70),
            justification: "Preuves suffisantes.".to_string(),
            analyst_comments: vec!["Passé en revue avec l'équipe endpoint.".to_string()],
            generated_at: "2026-11-18T10:05:00Z".to_string(),
        }
    }

    #[test]
    fn report_is_deterministic_and_complete() {
        let content = build_report_content(&sample_input("confirmed_incident"));
        assert_eq!(content.verdict_label, "Incident confirmé");
        assert!(content.recommendations.iter().any(|r| r.contains("Isoler ou contenir")));
        assert_eq!(content.evidence.len(), 1);
        assert!(content.missing_information.contains(&"Ligne de commande complète.".to_string()));

        let markdown = report_to_markdown(&content);
        assert!(markdown.contains("# Rapport d'investigation SOC"));
        assert!(markdown.contains("**Incident confirmé** · confiance : 70%"));
        assert!(markdown.contains("```kql\nprocess.parent.name:\"powershell.exe\"\n```"));
        assert!(markdown.contains("Aucune commande n'a été exécutée par SOCIA."));
    }

    #[test]
    fn empty_state_marks_missing_fields() {
        let mut input = sample_input("watch");
        input.analysis = None;
        input.justification = String::new();
        input.confidence = None;
        input.queries.clear();
        let content = build_report_content(&input);
        assert_eq!(content.executive_summary, NOT_PROVIDED);
        assert!(content.missing_information.contains(&"Justification du verdict".to_string()));
        let markdown = report_to_markdown(&content);
        assert!(markdown.contains("Aucun résultat de recherche n'a été importé."));
    }
}

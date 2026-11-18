//! View models for the askama templates. Everything the templates show is
//! pre-computed here as plain data: labels, counts, formatted values.

use crate::{
    domain::{
        alert::KeyField,
        analysis::Analysis,
        labels,
        prompt,
        report::ReportContent,
    },
    repo,
};

/// Escape for the rare case where HTML is built outside askama (error pages).
pub fn escape_html(value: &str) -> String {
    let mut out = String::with_capacity(value.len());
    for ch in value.chars() {
        match ch {
            '&' => out.push_str("&amp;"),
            '<' => out.push_str("&lt;"),
            '>' => out.push_str("&gt;"),
            '"' => out.push_str("&quot;"),
            '\'' => out.push_str("&#x27;"),
            _ => out.push(ch),
        }
    }
    out
}

#[derive(Clone, Debug)]
pub struct CaseLine {
    pub id: String,
    pub title: String,
    pub status: String,
    pub status_label: String,
    pub status_class: String,
    pub severity_label: String,
    pub severity_class: String,
    pub verdict_label: Option<String>,
    pub updated_at: String,
    pub executed_count: i64,
    pub proposed_count: i64,
}

pub fn severity_class(severity: &str) -> &'static str {
    match severity {
        "critical" | "high" => "chip-danger",
        "medium" => "chip-warning",
        "low" | "info" => "chip-info",
        _ => "chip-neutral",
    }
}

pub fn status_class(status: &str) -> &'static str {
    match status {
        "draft" => "chip-neutral",
        "analyzing" => "chip-info",
        "in_progress" => "chip-accent",
        "concluded" => "chip-success",
        "archived" => "chip-neutral",
        _ => "chip-neutral",
    }
}

pub fn case_line(item: &repo::CaseListItem) -> CaseLine {
    CaseLine {
        id: item.id.clone(),
        title: item.title.clone(),
        status: item.status.clone(),
        status_label: labels::investigation_status_label(&item.status).to_string(),
        status_class: status_class(&item.status).to_string(),
        severity_label: labels::severity_label(&item.severity).to_string(),
        severity_class: severity_class(&item.severity).to_string(),
        verdict_label: item
            .verdict
            .as_deref()
            .map(|verdict| labels::verdict_label(verdict).to_string()),
        updated_at: item.updated_at.clone(),
        executed_count: item.executed_count,
        proposed_count: item.proposed_count,
    }
}

pub struct CaseStatsView {
    pub draft: i64,
    pub in_progress: i64,
    pub concluded: i64,
    pub archived: i64,
}

#[derive(Clone, Debug)]
pub struct TimelineView {
    pub timestamp: String,
    pub event: String,
    pub source: String,
    pub certainty_label: String,
}

#[derive(Clone, Debug)]
pub struct HypothesisView {
    pub id: String,
    pub statement: String,
    pub status: String,
    pub status_label: String,
    pub confidence: Option<i64>,
    pub confidence_or_zero: i64,
    pub rationale: String,
    pub evidence: String,
    /// (value, selected) pairs: askama cannot compare a String with a loop item.
    pub status_options: Vec<(String, bool)>,
}

/// The four hypothesis statuses as plain data for the template select.
pub const HYPOTHESIS_STATUS_OPTIONS: [&str; 4] = ["open", "supported", "refuted", "inconclusive"];

#[derive(Clone, Debug)]
pub struct QueryView {
    pub id: String,
    pub question: String,
    pub rationale: String,
    pub kql: String,
    pub target_index: String,
    pub time_range: String,
    pub priority_label: String,
    pub status: String,
    pub status_label: String,
    pub status_class: String,
    pub has_result: bool,
    pub result_summary: Option<String>,
    pub result_row_count: Option<i64>,
    pub imported_at: Option<String>,
    pub result_raw: Option<String>,
}

pub fn query_status_class(status: &str) -> &'static str {
    match status {
        "proposed" => "chip-accent",
        "executed" => "chip-success",
        "skipped" => "chip-neutral",
        "inconclusive" => "chip-warning",
        _ => "chip-neutral",
    }
}

#[derive(Clone, Debug)]
pub struct CommentView {
    pub body: String,
    pub created_at: String,
}

#[derive(Clone, Debug)]
pub struct AuditView {
    pub action: String,
    pub created_at: String,
    pub metadata: String,
}

/// The analysis as displayed: normalized, with the model's provisional verdict
/// explicitly framed as never final.
#[derive(Clone, Debug, Default)]
pub struct AnalysisView {
    pub summary: String,
    pub rule_explanation: String,
    pub triggering_event: String,
    pub context_reconstruction: String,
    pub facts: Vec<String>,
    pub deductions: Vec<String>,
    pub missing_information: Vec<String>,
    pub provisional_verdict_label: String,
    pub provisional_confidence: i64,
    pub provisional_rationale: String,
}

pub fn analysis_view(analysis: &Analysis) -> AnalysisView {
    AnalysisView {
        summary: analysis.summary.clone(),
        rule_explanation: analysis.rule_explanation.clone(),
        triggering_event: analysis.triggering_event.clone(),
        context_reconstruction: analysis.context_reconstruction.clone(),
        facts: analysis.facts.clone(),
        deductions: analysis.deductions.clone(),
        missing_information: analysis.missing_information.clone(),
        provisional_verdict_label: labels::verdict_label(&analysis.provisional_assessment.verdict).to_string(),
        provisional_confidence: analysis.provisional_assessment.confidence,
        provisional_rationale: analysis.provisional_assessment.rationale.clone(),
    }
}

pub struct CaseView {
    pub id: String,
    pub title: String,
    pub status: String,
    pub status_label: String,
    pub status_class: String,
    pub severity_label: String,
    pub severity_class: String,
    pub is_draft: bool,
    pub is_analyzing: bool,
    pub is_in_progress: bool,
    pub is_concluded: bool,
    pub is_archived: bool,
    pub can_analyze: bool,
    pub can_close: bool,
    pub executed_count: i64,
    pub proposed_count: i64,
    pub key_fields: Vec<KeyField>,
    pub missing: Vec<String>,
    pub suspicious_count: usize,
    pub alert_raw: String,
    pub alert_size_label: String,
    pub analysis: Option<AnalysisView>,
    pub last_run_status: Option<String>,
    pub last_run_error: Option<String>,
    pub last_run_kind: Option<String>,
    pub last_run_failed: bool,
    pub timeline: Vec<TimelineView>,
    pub hypotheses: Vec<HypothesisView>,
    pub hypothesis_status_options: Vec<&'static str>,
    pub queries: Vec<QueryView>,
    pub comments: Vec<CommentView>,
    pub audit: Vec<AuditView>,
    pub verdict: Option<String>,
    pub verdict_label: Option<String>,
    pub confidence: Option<i64>,
    pub confidence_or_zero: i64,
    pub justification: String,
    pub missing_joined: String,
    pub model_label: String,
    pub error_flash: Option<String>,
    pub created_at: String,
    pub updated_at: String,
}

pub struct ReportView {
    pub case_id: String,
    pub title: String,
    pub verdict_label: String,
    pub confidence: Option<i64>,
    pub sections: Vec<ReportSection>,
    pub scope: Vec<(String, String)>,
    pub markdown_href: String,
}

pub struct ReportSection {
    pub heading: String,
    pub paragraphs: Vec<String>,
    pub bullets: Vec<String>,
    pub table: Vec<(String, String, String, String)>,
    pub queries: Vec<ReportQueryView>,
    pub hypotheses: Vec<String>,
}

pub struct ReportQueryView {
    pub index: usize,
    pub question: String,
    pub status: String,
    pub target_index: String,
    pub time_range: String,
    pub row_count: Option<i64>,
    pub imported_at: Option<String>,
    pub rationale: String,
    pub kql: String,
    pub result_summary: Option<String>,
}

pub fn report_view(content: &ReportContent) -> ReportView {
    let scope = vec![
        ("Règle".to_string(), content.scope.rule_name.clone()),
        ("Identifiant de règle".to_string(), content.scope.rule_id.clone()),
        ("Sévérité".to_string(), content.scope.severity.clone()),
        ("Horodatage".to_string(), content.scope.alert_time.clone()),
        ("Hôte".to_string(), content.scope.host.clone()),
        ("Utilisateur".to_string(), content.scope.user.clone()),
        ("Processus".to_string(), content.scope.process.clone()),
        ("IP source".to_string(), content.scope.source_ip.clone()),
        ("IP destination".to_string(), content.scope.destination_ip.clone()),
        ("Index".to_string(), content.scope.index.clone()),
        ("Document".to_string(), content.scope.document_id.clone()),
    ];
    let mut sections = Vec::new();
    sections.push(ReportSection {
        heading: "Synthèse exécutive".to_string(),
        paragraphs: vec![content.executive_summary.clone()],
        bullets: Vec::new(),
        table: Vec::new(),
        queries: Vec::new(),
        hypotheses: Vec::new(),
    });
    sections.push(ReportSection {
        heading: "Lecture de la règle et événement déclencheur".to_string(),
        paragraphs: vec![
            content.rule_explanation.clone(),
            content.triggering_event.clone(),
            content.context_reconstruction.clone(),
        ],
        bullets: Vec::new(),
        table: Vec::new(),
        queries: Vec::new(),
        hypotheses: Vec::new(),
    });
    sections.push(ReportSection {
        heading: "Faits observés".to_string(),
        paragraphs: Vec::new(),
        bullets: content.facts.clone(),
        table: Vec::new(),
        queries: Vec::new(),
        hypotheses: Vec::new(),
    });
    sections.push(ReportSection {
        heading: "Déductions".to_string(),
        paragraphs: Vec::new(),
        bullets: content.deductions.clone(),
        table: Vec::new(),
        queries: Vec::new(),
        hypotheses: Vec::new(),
    });
    sections.push(ReportSection {
        heading: "Hypothèses".to_string(),
        paragraphs: Vec::new(),
        bullets: Vec::new(),
        table: Vec::new(),
        queries: Vec::new(),
        hypotheses: content
            .hypotheses
            .iter()
            .map(|h| {
                format!(
                    "{} · statut : {} · confiance : {}%",
                    h.statement,
                    h.status,
                    h.confidence.unwrap_or(0)
                )
            })
            .collect(),
    });
    sections.push(ReportSection {
        heading: "Chronologie".to_string(),
        paragraphs: Vec::new(),
        bullets: Vec::new(),
        table: content
            .timeline
            .iter()
            .map(|event| {
                (
                    event.timestamp.clone(),
                    event.event.clone(),
                    event.source.clone(),
                    event.certainty.clone(),
                )
            })
            .collect(),
        queries: Vec::new(),
        hypotheses: Vec::new(),
    });
    sections.push(ReportSection {
        heading: "Preuves et recherches".to_string(),
        paragraphs: Vec::new(),
        bullets: Vec::new(),
        table: Vec::new(),
        queries: content
            .evidence
            .iter()
            .enumerate()
            .map(|(index, query)| ReportQueryView {
                index: index + 1,
                question: query.question.clone(),
                status: if query.status == "executed" {
                    "Exécutée par l'analyste".to_string()
                } else {
                    query.status.clone()
                },
                target_index: query.target_index.clone(),
                time_range: query.time_range.clone(),
                row_count: query.result_row_count,
                imported_at: query.imported_at.clone(),
                rationale: query.rationale.clone(),
                kql: query.kql.clone(),
                result_summary: query.result_summary.clone(),
            })
            .collect(),
        hypotheses: Vec::new(),
    });
    sections.push(ReportSection {
        heading: "Informations manquantes".to_string(),
        paragraphs: Vec::new(),
        bullets: content.missing_information.clone(),
        table: Vec::new(),
        queries: Vec::new(),
        hypotheses: Vec::new(),
    });
    sections.push(ReportSection {
        heading: "Recommandations".to_string(),
        paragraphs: Vec::new(),
        bullets: content.recommendations.clone(),
        table: Vec::new(),
        queries: Vec::new(),
        hypotheses: Vec::new(),
    });
    sections.push(ReportSection {
        heading: "Notes de l'analyste".to_string(),
        paragraphs: Vec::new(),
        bullets: content.comments.clone(),
        table: Vec::new(),
        queries: Vec::new(),
        hypotheses: Vec::new(),
    });
    sections.push(ReportSection {
        heading: "Limites".to_string(),
        paragraphs: Vec::new(),
        bullets: content.limitations.clone(),
        table: Vec::new(),
        queries: Vec::new(),
        hypotheses: Vec::new(),
    });
    ReportView {
        case_id: content.investigation_id.clone(),
        title: content.title.clone(),
        verdict_label: content.verdict_label.clone(),
        confidence: content.confidence,
        sections,
        scope,
        markdown_href: format!("/cases/{}/report.md", content.investigation_id),
    }
}

pub struct CaseData {
    pub analysis: Option<Analysis>,
    pub hypotheses: Vec<repo::HypothesisRow>,
    pub queries: Vec<repo::QueryRow>,
    pub timeline: Vec<repo::TimelineRow>,
    pub comments: Vec<repo::CommentRow>,
    pub audit: Vec<crate::audit::AuditEntry>,
    pub last_run: Option<repo::AnalysisRunRow>,
}

pub fn build_case_view(
    investigation: &repo::InvestigationRow,
    data: &CaseData,
    flash: Option<String>,
    llama_label: &str,
) -> CaseView {
    let alert_summary = investigation.alert_summary();
    let status = investigation.status.as_str();
    let executed_count = data.queries.iter().filter(|q| q.status == "executed").count() as i64;
    let proposed_count = data.queries.iter().filter(|q| q.status == "proposed").count() as i64;
    let last_run = data.last_run.as_ref();

    CaseView {
        id: investigation.id.clone(),
        title: investigation.title.clone(),
        status: status.to_string(),
        status_label: labels::investigation_status_label(status).to_string(),
        status_class: status_class(status).to_string(),
        severity_label: labels::severity_label(&investigation.severity).to_string(),
        severity_class: severity_class(&investigation.severity).to_string(),
        is_draft: status == "draft",
        is_analyzing: status == "analyzing",
        is_in_progress: status == "in_progress",
        is_concluded: status == "concluded",
        is_archived: status == "archived",
        can_analyze: status != "analyzing" && status != "archived",
        can_close: status == "in_progress",
        executed_count,
        proposed_count,
        key_fields: alert_summary.key_fields.clone(),
        missing: alert_summary.missing.clone(),
        suspicious_count: prompt::scan_for_prompt_injection(&investigation.alert_raw).len(),
        alert_raw: investigation.alert_raw.clone(),
        alert_size_label: format!("{} caractères", investigation.alert_raw.chars().count()),
        analysis: data.analysis.as_ref().map(analysis_view),
        last_run_status: last_run.map(|run| run.status.clone()),
        last_run_error: last_run.and_then(|run| run.error.clone()),
        last_run_kind: last_run.map(|run| run.kind.clone()),
        last_run_failed: last_run.map(|run| run.status == "failed").unwrap_or(false),
        timeline: data
            .timeline
            .iter()
            .map(|row| TimelineView {
                timestamp: row.timestamp_text.clone(),
                event: row.event.clone(),
                source: row.source.clone(),
                certainty_label: labels::certainty_label(&row.certainty).to_string(),
            })
            .collect(),
        hypotheses: data
            .hypotheses
            .iter()
            .map(|row| HypothesisView {
                id: row.id.clone(),
                statement: row.statement.clone(),
                status: row.status.clone(),
                status_label: labels::hypothesis_status_label(&row.status).to_string(),
                confidence: row.confidence,
                confidence_or_zero: row.confidence.unwrap_or(0),
                rationale: row.rationale.clone(),
                evidence: row.evidence.clone(),
                status_options: HYPOTHESIS_STATUS_OPTIONS
                    .iter()
                    .map(|status| (status.to_string(), *status == row.status))
                    .collect(),
            })
            .collect(),
        hypothesis_status_options: HYPOTHESIS_STATUS_OPTIONS.to_vec(),
        queries: data
            .queries
            .iter()
            .map(|row| QueryView {
                id: row.id.clone(),
                question: row.question.clone(),
                rationale: row.rationale.clone(),
                kql: row.kql.clone(),
                target_index: row.target_index.clone(),
                time_range: row.time_range.clone(),
                priority_label: labels::priority_label(&row.priority).to_string(),
                status: row.status.clone(),
                status_label: labels::query_status_label(&row.status).to_string(),
                status_class: query_status_class(&row.status).to_string(),
                has_result: row.result_raw.is_some(),
                result_summary: row.result_summary.clone(),
                result_row_count: row.result_row_count,
                imported_at: row.imported_at.clone(),
                result_raw: row.result_raw.clone(),
            })
            .collect(),
        comments: data
            .comments
            .iter()
            .map(|row| CommentView {
                body: row.body.clone(),
                created_at: row.created_at.clone(),
            })
            .collect(),
        audit: data
            .audit
            .iter()
            .map(|row| AuditView {
                action: row.action.clone(),
                created_at: row.created_at.clone(),
                metadata: row.metadata.clone(),
            })
            .collect(),
        verdict: investigation.verdict.clone(),
        verdict_label: investigation
            .verdict
            .as_deref()
            .map(|verdict| labels::verdict_label(verdict).to_string()),
        confidence: investigation.confidence,
        confidence_or_zero: investigation.confidence.unwrap_or(0),
        justification: investigation.conclusion_justification.clone(),
        missing_joined: alert_summary.missing.join(", "),
        model_label: if investigation.model_label.is_empty() {
            llama_label.to_string()
        } else {
            investigation.model_label.clone()
        },
        error_flash: flash,
        created_at: investigation.created_at.clone(),
        updated_at: investigation.updated_at.clone(),
    }
}

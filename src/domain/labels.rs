//! Labels, statuses and verdicts. Single source of truth for every allowed value.

pub const INVESTIGATION_STATUSES: [&str; 5] = ["draft", "analyzing", "in_progress", "concluded", "archived"];
pub const QUERY_STATUSES: [&str; 4] = ["proposed", "executed", "skipped", "inconclusive"];
pub const HYPOTHESIS_STATUSES: [&str; 4] = ["open", "supported", "refuted", "inconclusive"];
pub const PRIORITIES: [&str; 3] = ["high", "medium", "low"];
pub const CERTAINTIES: [&str; 3] = ["fact", "deduction", "hypothesis"];
/// Verdicts an analyst may choose. `undetermined` is model-only, never a final verdict.
pub const VERDICTS: [&str; 4] = ["false_positive", "legitimate", "confirmed_incident", "watch"];
pub const PROVISIONAL_VERDICTS: [&str; 5] =
    ["false_positive", "legitimate", "confirmed_incident", "watch", "undetermined"];

pub fn investigation_status_label(status: &str) -> &'static str {
    match status {
        "draft" => "Brouillon",
        "analyzing" => "Analyse en cours",
        "in_progress" => "En investigation",
        "concluded" => "Clôturée",
        "archived" => "Archivée",
        _ => "Inconnu",
    }
}

pub fn query_status_label(status: &str) -> &'static str {
    match status {
        "proposed" => "À exécuter",
        "executed" => "Exécutée",
        "skipped" => "Ignorée",
        "inconclusive" => "Non concluante",
        _ => "Inconnu",
    }
}

pub fn hypothesis_status_label(status: &str) -> &'static str {
    match status {
        "open" => "Ouverte",
        "supported" => "Soutenue",
        "refuted" => "Réfutée",
        "inconclusive" => "Non concluante",
        _ => "Inconnu",
    }
}

pub fn priority_label(priority: &str) -> &'static str {
    match priority {
        "high" => "Haute",
        "medium" => "Moyenne",
        "low" => "Faible",
        _ => "Moyenne",
    }
}

pub fn certainty_label(certainty: &str) -> &'static str {
    match certainty {
        "fact" => "Fait",
        "deduction" => "Déduction",
        "hypothesis" => "Hypothèse",
        _ => "Fait",
    }
}

pub fn verdict_label(verdict: &str) -> &'static str {
    match verdict {
        "false_positive" => "Faux positif",
        "legitimate" => "Activité légitime",
        "confirmed_incident" => "Incident confirmé",
        "watch" => "À surveiller",
        "undetermined" => "Non déterminée",
        _ => "Non déterminée",
    }
}

pub fn severity_label(severity: &str) -> &'static str {
    match severity {
        "critical" => "Critique",
        "high" => "Élevée",
        "medium" => "Moyenne",
        "low" => "Faible",
        "info" => "Information",
        _ => "Non renseignée",
    }
}

/// True for verdicts that assert a conclusion. Without imported evidence these are blocked:
/// an empty or missing result is never proof of absence.
pub fn is_final_verdict(verdict: &str) -> bool {
    matches!(verdict, "false_positive" | "legitimate" | "confirmed_incident")
}

pub fn is_hypothesis_status(value: &str) -> bool {
    HYPOTHESIS_STATUSES.contains(&value)
}

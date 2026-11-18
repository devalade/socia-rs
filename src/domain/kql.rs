//! KQL proposals are text the analyst copies into their own SIEM. They are never
//! executed. Obvious SPL/SQL/ES|QL pipelines are filtered out so a bad proposal is
//! never shown as KQL.

const MAX_KQL_LEN: usize = 5000;

/// Reject obvious SPL/SQL/ES|QL pipelines so a bad proposal is not shown as KQL.
pub fn is_likely_kql(value: &str) -> bool {
    let kql = value.trim();
    if kql.is_empty() {
        return false;
    }
    if let Ok(re) = regex::Regex::new(r"(?i)\bsearch\s+in\s*\(") {
        if re.is_match(kql) {
            return false;
        }
    }
    if let Ok(re) = regex::Regex::new(r"(?i)\|\s*(where|eval|stats|table|rename|dedup|sort|head|tail|eventstats|streamstats)\b") {
        if re.is_match(kql) {
            return false;
        }
    }
    if let Ok(re) = regex::Regex::new(r"(?i)\b(sourcetype|index|source)\s*=") {
        if re.is_match(kql) {
            return false;
        }
    }
    if let Ok(re) = regex::Regex::new(r"(?i)^\s*(select|from)\b") {
        if re.is_match(kql) {
            return false;
        }
    }
    true
}

/// Strip control bytes, normalize newlines, cap the length. Pure text, never executed.
pub fn sanitize_kql(value: &str) -> String {
    let cleaned: String = value
        .chars()
        .filter(|c| !c.is_control() || matches!(c, '\t' | '\n' | '\r'))
        .collect();
    let mut out = cleaned.replace("\r\n", "\n").trim().to_string();
    if out.len() > MAX_KQL_LEN {
        out.truncate(MAX_KQL_LEN);
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn accepts_plain_kql() {
        assert!(is_likely_kql("process.name:\"powershell.exe\" and event.category:process"));
        assert!(is_likely_kql(r#"host.name:"wkstn-01" and user.name:"jdoe""#));
    }

    #[test]
    fn rejects_spl_and_sql() {
        assert!(!is_likely_kql("search index=main | where host=x | stats count"));
        assert!(!is_likely_kql("index=main sourcetype=syslog"));
        assert!(!is_likely_kql("SELECT * FROM logs"));
        assert!(!is_likely_kql(""));
    }

    #[test]
    fn sanitize_strips_control_bytes() {
        assert_eq!(sanitize_kql("a\u{0000}b\u{0007}c"), "abc");
        assert_eq!(sanitize_kql("  host.name:\"x\"  "), "host.name:\"x\"");
    }
}

pub mod alert;
pub mod analysis;
pub mod kql;
pub mod labels;
pub mod prompt;
pub mod report;
pub mod result;

/// RFC3339 UTC now, e.g. 2026-11-18T14:03:21Z. All displayed dates are UTC to avoid
/// any hydration or timezone ambiguity.
pub fn now_utc() -> String {
    use time::format_description::well_known::Rfc3339;
    time::OffsetDateTime::now_utc()
        .format(&Rfc3339)
        .unwrap_or_else(|_| "1970-01-01T00:00:00Z".to_string())
}

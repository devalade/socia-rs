//! Configuration from environment. The llama.cpp URL is the only outbound endpoint
//! this program may ever call, and it must be local: anything else is rejected at
//! startup so no alert data can silently leave the machine.

use std::{env, path::PathBuf, time::Duration};

use url::Url;

#[derive(Clone, Debug)]
pub struct Config {
    /// Bind address. Local only by default; the app has no authentication.
    pub bind: String,
    /// llama-server base URL. Must be localhost.
    pub llama_url: Url,
    /// SQLite file path.
    pub db_path: PathBuf,
    /// How long a single analysis call may run.
    pub analysis_timeout: Duration,
    /// Human-readable model label used in the UI, the audit and reports.
    pub model_label: String,
}

fn env_or(key: &str, fallback: &str) -> String {
    env::var(key).ok().filter(|v| !v.trim().is_empty()).unwrap_or_else(|| fallback.to_string())
}

impl Config {
    pub fn from_env() -> Result<Config, String> {
        let bind = env_or("SOCIARS_BIND", "127.0.0.1:8787");
        let llama_raw = env_or("SOCIARS_LLAMA_URL", "http://127.0.0.1:8080");
        let llama_url = validate_local_url(&llama_raw)?;
        let db_path = PathBuf::from(env_or("SOCIARS_DB", "socia.db"));
        let timeout_secs: u64 = env_or("SOCIARS_ANALYSIS_TIMEOUT_SECS", "300")
            .parse()
            .map_err(|_| "SOCIARS_ANALYSIS_TIMEOUT_SECS doit être un nombre de secondes.".to_string())?;
        let model_label = env_or("SOCIARS_MODEL_LABEL", "llama.cpp (local)");
        Ok(Config {
            bind,
            llama_url,
            db_path,
            analysis_timeout: Duration::from_secs(timeout_secs),
            model_label,
        })
    }
}

/// Privacy guard: the analysis server must live on this machine. Rejects every
/// non-local host before any request is ever attempted.
pub fn validate_local_url(raw: &str) -> Result<Url, String> {
    let url = Url::parse(raw).map_err(|_| format!("SOCIARS_LLAMA_URL n'est pas une URL valide : {raw}"))?;
    if !matches!(url.scheme(), "http" | "https") {
        return Err("SOCIARS_LLAMA_URL doit être une URL http(s).".to_string());
    }
    match url.host() {
        Some(url::Host::Domain(host)) if host == "localhost" => Ok(url),
        Some(url::Host::Ipv4(ip)) if ip.is_loopback() => Ok(url),
        Some(url::Host::Ipv6(ip)) if ip.is_loopback() => Ok(url),
        _ => Err(format!(
            "SOCIARS_LLAMA_URL doit pointer vers localhost (127.0.0.1, ::1 ou localhost), refusé : {}",
            url.host_str().unwrap_or("?")
        )),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn accepts_localhost_urls() {
        assert!(validate_local_url("http://127.0.0.1:8080").is_ok());
        assert!(validate_local_url("http://localhost:8080/").is_ok());
        assert!(validate_local_url("https://[::1]:8080").is_ok());
    }

    #[test]
    fn rejects_remote_hosts() {
        assert!(validate_local_url("http://api.openai.com/v1").is_err());
        assert!(validate_local_url("http://192.168.1.4:8080").is_err());
        assert!(validate_local_url("file:///etc/passwd").is_err());
        assert!(validate_local_url("n'importe quoi").is_err());
    }
}

//! llama-server client. llama.cpp exposes an OpenAI-compatible API plus /health.
//! Generation is constrained with the analysis JSON Schema; parsing stays lenient
//! anyway because constrained output is best-effort.

use std::{sync::Arc, time::Duration};

use serde_json::{Value, json};
use url::Url;

pub struct ChatOutput {
    pub content: String,
    pub input_tokens: Option<i64>,
    pub output_tokens: Option<i64>,
}

#[derive(Clone)]
pub struct LlamaClient {
    http: reqwest::Client,
    base: Arc<Url>,
}

impl LlamaClient {
    pub fn new(base: Url, timeout: Duration) -> Result<LlamaClient, String> {
        let http = reqwest::Client::builder()
            .timeout(timeout)
            .build()
            .map_err(|error| format!("Impossible de créer le client HTTP : {error}"))?;
        Ok(LlamaClient {
            http,
            base: Arc::new(base),
        })
    }

    fn url(&self, path: &str) -> Url {
        self.base
            .join(path)
            .unwrap_or_else(|_| self.base.as_ref().clone())
    }

    /// The loaded model's own name (GGUF basename), so reports show what really
    /// analyzed the alert instead of a generic label. Cosmetic: on any failure
    /// we fall back to the configured label, but we log why for diagnosis.
    pub async fn model_name(&self) -> Option<String> {
        let found = async {
            let response = self.http.get(self.url("v1/models")).send().await.ok()?;
            let payload: Value = response.json().await.ok()?;
            let id = payload["data"][0]["id"].as_str()?;
            let basename = id.rsplit('/').next().unwrap_or(id);
            let stripped = basename.strip_suffix(".gguf").unwrap_or(basename);
            Some(stripped.to_string())
        }
        .await;
        if found.is_none() {
            tracing::debug!(
                "nom du modèle indisponible via /v1/models : étiquette configurée utilisée"
            );
        }
        found
    }

    /// 200 means ready, 503 means the model is still loading. Anything else is
    /// very likely not a llama-server on that port at all.
    pub async fn health(&self) -> Result<(), String> {
        let url = self.url("health");
        let response = self
            .http
            .get(url.clone())
            .send()
            .await
            .map_err(|error| format!("llama-server injoignable sur {url} : {error}"))?;
        match response.status().as_u16() {
            200 => Ok(()),
            503 => {
                Err("llama-server charge encore le modèle, réessayez dans un instant.".to_string())
            }
            code => Err(format!(
                "llama-server a répondu {code} sur {url} : ce port ne semble pas être un llama-server."
            )),
        }
    }

    pub async fn chat_json(
        &self,
        model: &str,
        system: &str,
        user: &str,
        schema: Value,
        max_tokens: u32,
    ) -> Result<ChatOutput, String> {
        let url = self.url("v1/chat/completions");
        let body = json!({
            "model": model,
            "messages": [
                { "role": "system", "content": system },
                { "role": "user", "content": user }
            ],
            "temperature": 0.2,
            "stream": false,
            "max_tokens": max_tokens,
            "response_format": { "type": "json_schema", "schema": schema }
        });
        let response = self
            .http
            .post(url.clone())
            .json(&body)
            .send()
            .await
            .map_err(|error| format!("Appel à llama-server échoué sur {url} : {error}"))?;
        let status = response.status();
        // Read as text first: a 404 or 502 from some other local service often
        // has no JSON body, and the decode error alone says nothing useful.
        let body_text = response
            .text()
            .await
            .map_err(|error| format!("Réponse illisible de llama-server ({status}, {error})"))?;
        if !status.is_success() {
            let detail: String = body_text.chars().take(200).collect();
            return Err(format!(
                "llama-server a répondu {status} sur {url}. {detail}"
            ));
        }
        let payload: Value = serde_json::from_str(&body_text).map_err(|error| {
            format!("La réponse de llama-server n'est pas un JSON valide ({error})")
        })?;
        // Some OpenAI-compatible servers report failures in a 200 body instead
        // of a status code: surface the embedded reason, don't lose it behind
        // "aucun contenu".
        if !payload["error"].is_null() {
            let reason = payload["error"]["message"]
                .as_str()
                .or_else(|| payload["error"].as_str())
                .unwrap_or("erreur renvoyée dans le corps de la réponse");
            let short: String = reason.chars().take(300).collect();
            return Err(format!(
                "llama-server a répondu 200 avec une erreur : {short}"
            ));
        }
        let content = payload["choices"][0]["message"]["content"]
            .as_str()
            .ok_or_else(|| "llama-server n'a renvoyé aucun contenu.".to_string())?
            .to_string();
        if content.trim().is_empty() {
            return Err("llama-server a renvoyé un contenu vide.".to_string());
        }
        Ok(ChatOutput {
            content,
            input_tokens: payload["usage"]["prompt_tokens"].as_i64(),
            output_tokens: payload["usage"]["completion_tokens"].as_i64(),
        })
    }
}

impl ChatOutput {
    /// Informatif seulement : suivi de charge du modèle local.
    pub fn log_usage(&self) {
        tracing::debug!(
            input_tokens = ?self.input_tokens,
            output_tokens = ?self.output_tokens,
            "llama-server usage"
        );
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn joins_paths_against_base() {
        let client = LlamaClient::new(
            Url::parse("http://127.0.0.1:8080/").unwrap(),
            Duration::from_secs(1),
        )
        .unwrap();
        assert_eq!(
            client.url("health").as_str(),
            "http://127.0.0.1:8080/health"
        );
        assert_eq!(
            client.url("v1/chat/completions").as_str(),
            "http://127.0.0.1:8080/v1/chat/completions"
        );
    }
}

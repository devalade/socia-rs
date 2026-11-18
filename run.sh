#!/usr/bin/env bash
# SOCIA (Rust) — démarre llama-server si nécessaire puis SOCIA.
#
#   ./run.sh            démarre les deux (Ctrl+C arrête SOCIA, et llama-server
#                       seulement s'il a été démarré par ce script)
#   ./run.sh stop       arrête les deux
#
# Un llama-server déjà en cours (health OK sur le port) est réutilisé tel quel.

set -euo pipefail

MODEL="${SOCIARS_MODEL:-$HOME/Models/LFM2.5-8B-A1B-Q4_K_M.gguf}"
LLAMA_PORT="${SOCIARS_LLAMA_PORT:-8181}"
BIND="${SOCIARS_BIND:-127.0.0.1:8787}"
DB="${SOCIARS_DB:-socia.db}"
LABEL="${SOCIARS_MODEL_LABEL:-}"

HERE="$(cd "$(dirname "$0")" && pwd)"
BIN="$HERE/target/release/socia-rs"

say() { printf '\033[1;34m==>\033[0m %s\n' "$*"; }

if [ "${1:-start}" = "stop" ]; then
  pkill -f 'llama-server -m' 2>/dev/null || true
  pkill -f 'target/(debug|release)/socia-rs' 2>/dev/null || true
  say "arrêté (llama-server et SOCIA)"
  exit 0
fi

[ -x "$BIN" ] || { echo "Binaire manquant : lance ./install.sh d'abord." >&2; exit 1; }

STARTED_LLAMA=""
LLAMA_PID=""

cleanup() {
  if [ -n "$STARTED_LLAMA" ] && [ -n "$LLAMA_PID" ]; then
    say "arrêt de llama-server (démarré par ce script)"
    kill "$LLAMA_PID" 2>/dev/null || true
  fi
}
trap cleanup EXIT INT TERM

if curl -sf "http://127.0.0.1:$LLAMA_PORT/health" >/dev/null 2>&1; then
  say "llama-server déjà en écoute sur $LLAMA_PORT : réutilisé"
else
  [ -f "$MODEL" ] || { echo "Modèle introuvable : $MODEL (lance ./install.sh ou passe SOCIARS_MODEL=...)" >&2; exit 1; }
  say "démarrage de llama-server (modèle : $(basename "$MODEL"))"
  llama-server -m "$MODEL" --port "$LLAMA_PORT" -c 16384 -np 1 &
  LLAMA_PID=$!
  STARTED_LLAMA=1
  for _ in $(seq 1 120); do
    curl -sf "http://127.0.0.1:$LLAMA_PORT/health" >/dev/null 2>&1 && break
    kill -0 "$LLAMA_PID" 2>/dev/null || { echo "llama-server s'est arrêté : voir son journal ci-dessus." >&2; exit 1; }
    sleep 1
  done
  curl -sf "http://127.0.0.1:$LLAMA_PORT/health" >/dev/null \
    || { echo "llama-server n'a pas répondu sur /health dans les 120 s." >&2; exit 1; }
  say "llama-server prêt sur 127.0.0.1:$LLAMA_PORT"
fi

export SOCIARS_BIND="$BIND"
export SOCIARS_LLAMA_URL="http://127.0.0.1:$LLAMA_PORT"
export SOCIARS_DB="$DB"
[ -n "$LABEL" ] && export SOCIARS_MODEL_LABEL="$LABEL"

say "SOCIA sur http://$BIND (base : $DB) — Ctrl+C pour arrêter"
exec "$BIN"

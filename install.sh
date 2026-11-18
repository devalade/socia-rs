#!/usr/bin/env bash
# SOCIA (Rust) — installation locale en une commande.
#
#   ./install.sh                 installe ce qui manque, vérifie le modèle, build
#   ./install.sh --skip-model    tout sauf le téléchargement du modèle
#   ./install.sh --model-url U --model-sha S --model-size N   autre GGUF
#
# Idempotent : relancer ne refait que ce qui manque. Tout reste local :
# le seul téléchargement est le modèle GGUF depuis Hugging Face.

set -euo pipefail

MODEL_URL_DEFAULT="https://huggingface.co/LiquidAI/LFM2.5-8B-A1B-GGUF/resolve/main/LFM2.5-8B-A1B-Q4_K_M.gguf"
MODEL_SHA_DEFAULT="4923ec14f06b968b74d663e5949867d2d9c3bf13a20b8be1a9f9af39989b2bb0"
MODEL_SIZE_DEFAULT="5155564768"
MODEL_PATH_DEFAULT="$HOME/Models/LFM2.5-8B-A1B-Q4_K_M.gguf"

MODEL_URL="$MODEL_URL_DEFAULT"
MODEL_SHA="$MODEL_SHA_DEFAULT"
MODEL_SIZE="$MODEL_SIZE_DEFAULT"
MODEL_PATH="$MODEL_PATH_DEFAULT"
SKIP_MODEL=0

say()  { printf '\033[1;34m==>\033[0m %s\n' "$*"; }
ok()   { printf '\033[1;32m OK\033[0m %s\n' "$*"; }
skip() { printf '\033[1;33msaut\033[0m %s\n' "$*"; }
die()  { printf '\033[1;31merreur:\033[0m %s\n' "$*" >&2; exit 1; }

while [ $# -gt 0 ]; do
  case "$1" in
    --skip-model) SKIP_MODEL=1 ;;
    --model-url)  MODEL_URL="$2"; MODEL_SHA="${3:-}"; MODEL_SIZE="${4:-}"; shift 3 ;;
    --model-path) MODEL_PATH="$2"; shift ;;
    *) die "option inconnue : $1" ;;
  esac
  shift
done

OS="$(uname -s)"
[ "$OS" = "Darwin" ] || [ "$OS" = "Linux" ] || die "système non supporté : $OS"

# --------------------------------------------------------------------------- #
# 1. Outils de base                                                            #
# --------------------------------------------------------------------------- #
if ! command -v curl >/dev/null; then
  say "curl manquant"
  if command -v brew >/dev/null; then brew install curl;
  elif command -v apt-get >/dev/null; then sudo apt-get update && sudo apt-get install -y curl;
  else die "installe curl manuellement"; fi
fi
ok "curl présent"

if ! command -v cmake >/dev/null; then
  say "cmake manquant (nécessaire seulement si llama.cpp doit être compilé)"
  if command -v brew >/dev/null; then brew install cmake; skip "cmake installé via brew";
  elif command -v apt-get >/dev/null; then sudo apt-get install -y cmake; skip "cmake installé";
  else skip "cmake absent : la compilation locale de llama.cpp ne sera pas possible"; fi
fi

# --------------------------------------------------------------------------- #
# 2. Rust                                                                      #
# --------------------------------------------------------------------------- #
if ! command -v cargo >/dev/null; then
  say "rust manquant : installation via rustup (profil minimal)"
  curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y --profile minimal --default-toolchain stable
  [ -f "$HOME/.cargo/env" ] && . "$HOME/.cargo/env"
  command -v cargo >/dev/null || die "cargo indisponible après rustup (ouvre un nouveau shell et relance)"
else
  skip "rust déjà présent ($(rustc --version 2>/dev/null || echo version inconnue))"
fi

# --------------------------------------------------------------------------- #
# 3. llama.cpp (llama-server)                                                  #
# --------------------------------------------------------------------------- #
if ! command -v llama-server >/dev/null; then
  if command -v brew >/dev/null; then
    say "llama.cpp manquant : brew install llama.cpp"
    brew install llama.cpp
  else
    say "llama.cpp manquant : compilation depuis les sources (~10 min)"
    BUILD_DIR="$(mktemp -d)"
    git clone --depth 1 https://github.com/ggml-org/llama.cpp "$BUILD_DIR/llama.cpp"
    cmake -S "$BUILD_DIR/llama.cpp" -B "$BUILD_DIR/build" -DCMAKE_BUILD_TYPE=Release -DLLAMA_CURL=OFF
    cmake --build "$BUILD_DIR/build" --config Release -j "$(sysctl -n hw.ncpu 2>/dev/null || nproc)"
    mkdir -p "$HOME/.local/bin"
    cp "$BUILD_DIR/build/bin/llama-server" "$HOME/.local/bin/llama-server"
    case ":$PATH:" in *":$HOME/.local/bin:"*) ;; *) echo 'export PATH="$HOME/.local/bin:$PATH"' >> "$HOME/.profile"; ;; esac
    export PATH="$HOME/.local/bin:$PATH"
    rm -rf "$BUILD_DIR"
  fi
  command -v llama-server >/dev/null || die "llama-server indisponible après installation"
fi
ok "llama-server présent ($(llama-server --version 2>&1 | head -1))"

# --------------------------------------------------------------------------- #
# 4. Modèle GGUF (téléchargé une seule fois, vérifié par SHA256)              #
# --------------------------------------------------------------------------- #
resolve_ip() { dig +short "$1" A 2>/dev/null | grep -E '^[0-9]+(\.[0-9]+){3}$' | tail -1; }

# Certains résolveurs système sont cassés alors que dig (via /etc/resolv.conf)
# fonctionne : on tente le direct, puis on retombe sur --resolve.
download_hf() {
  local url="$1" out="$2"
  if curl -fsSL --retry 2 -o "$out" "$url"; then return 0; fi
  say "téléchargement direct échoué : contournement DNS (dig + curl --resolve)"
  local hf_ip; hf_ip="$(resolve_ip huggingface.co)"
  [ -n "$hf_ip" ] || die "huggingface.co introuvable : vérifie ta connexion (dig +short huggingface.co)"
  local location
  location="$(curl -sI --resolve "huggingface.co:443:$hf_ip" "$url" | tr -d '\r' \
    | awk 'tolower($1)=="location:"{print $2}' | head -1)"
  local cdn_host cdn_ip
  cdn_host="$(printf '%s' "${location:-}" | sed -nE 's#https?://([^/]+)/.*#\1#p')"
  [ -n "$cdn_host" ] || die "redirection Hugging Face illisible"
  cdn_ip="$(resolve_ip "$cdn_host")"
  local args=(--resolve "huggingface.co:443:$hf_ip")
  [ -n "$cdn_ip" ] && args+=(--resolve "$cdn_host:443:$cdn_ip")
  curl -fsL "${args[@]}" -o "$out" "$url"
}

sha_of() { openssl dgst -sha256 "$1" 2>/dev/null | awk '{print $NF}'; }

if [ "$SKIP_MODEL" = "1" ]; then
  skip "téléchargement du modèle demandé (--skip-model)"
elif [ -f "$MODEL_PATH" ] && [ "$(sha_of "$MODEL_PATH")" = "$MODEL_SHA" ]; then
  skip "modèle déjà présent et vérifié : $MODEL_PATH"
elif [ "$MODEL_URL" = "$MODEL_URL_DEFAULT" ]; then
  say "téléchargement du modèle LFM2.5-8B-A1B (5,2 Go, une seule fois) dans $MODEL_PATH"
  mkdir -p "$(dirname "$MODEL_PATH")"
  download_hf "$MODEL_URL" "$MODEL_PATH"
  [ "$(stat -f%z "$MODEL_PATH" 2>/dev/null || stat -c%s "$MODEL_PATH")" = "$MODEL_SIZE" ] \
    || die "taille inattendue du fichier téléchargé"
  [ "$(sha_of "$MODEL_PATH")" = "$MODEL_SHA" ] || die "SHA256 du modèle incorrect : téléchargement corrompu, relance"
  ok "modèle vérifié (SHA256 exact)"
else
  say "téléchargement du modèle personnalisé (aucune vérification de SHA fournie par défaut)"
  mkdir -p "$(dirname "$MODEL_PATH")"
  download_hf "$MODEL_URL" "$MODEL_PATH"
  if [ -n "$MODEL_SHA" ] && [ "$MODEL_SHA" != "" ]; then
    [ "$(sha_of "$MODEL_PATH")" = "$MODEL_SHA" ] || die "SHA256 du modèle incorrect"
    ok "modèle vérifié"
  fi
fi

# --------------------------------------------------------------------------- #
# 5. Build du serveur (le bundle UI est déjà committé : Node inutile)          #
# --------------------------------------------------------------------------- #
say "compilation du serveur (release)"
( cd "$(dirname "$0")" && cargo build --release )
ok "binaire : $(dirname "$0")/target/release/socia-rs"

# --------------------------------------------------------------------------- #
# 6. Ce qu'il reste à faire                                                    #
# --------------------------------------------------------------------------- #
cat <<'EOF'

Installation terminée. Pour démarrer :

  ./run.sh            # llama-server + SOCIA, arrêt propre par Ctrl+C
  ./run.sh stop       # arrête les deux

SOCIA écoute sur http://127.0.0.1:8787, llama-server sur 127.0.0.1:8181.
Variables utiles : SOCIARS_BIND, SOCIARS_LLAMA_URL, SOCIARS_DB,
SOCIARS_MODEL_LABEL (voir README.md).

Aucune donnée ne quitte la machine : le seul flux sortant est le
téléchargement initial du modèle, et llama-server reste sur localhost.
EOF

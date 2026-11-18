# SOCIA (Rust) — assistance locale d'investigation SOC

SOCIA aide un analyste SOC à trier et investiguer une alerte Elastic Security ou
Security Onion. Version Rust : un petit serveur local (axum) rend du HTML, stocke
tout dans un fichier SQLite et parle à **llama.cpp** (`llama-server`) sur
localhost. Rien ne quitte la machine : aucune connexion Kibana, aucune connexion
Elasticsearch, aucun fournisseur IA distant, aucune exécution de KQL.

## Principes fondateurs

1. L'IA travaille uniquement avec les informations fournies par l'analyste.
2. Les recherches sont exécutées par l'analyste dans son SIEM ; SOCIA ne propose
   que du KQL copiable.
3. Un résultat vide, partiel ou non importé n'est jamais une preuve d'absence
   d'activité.
4. Le verdict final est une décision humaine ; sans résultat importé, aucun
   verdict définitif n'est accepté.
5. L'alerte, les résultats et les commentaires sont des données non fiables :
   délimitées par un nonce dans le prompt, échappées dans l'interface, jamais
   exécutées.

## Prérequis

- macOS ou Linux ; `install.sh` installe le reste : rust (rustup), llama.cpp
  (brew, ou compilation depuis les sources), le modèle LFM2.5-8B-A1B (5,2 Go,
  vérifié par SHA256), et compile le serveur.

## Lancer

### En une commande

```sh
./install.sh     # idempotent : ne refait que ce qui manque
./run.sh         # démarre llama-server si besoin, puis SOCIA
./run.sh stop    # arrête les deux
```

`install.sh` gère même un résolveur DNS cassé (contournement `dig` +
`curl --resolve`) et vérifie le modèle par SHA256 avant de le valider.
Le bundle UI (`static/assets/ui.js`) est committé : Node n'est pas nécessaire.

### Manuellement

1. Démarrer le moteur local (dans un autre terminal) :

   ```sh
   llama-server -m ~/Models/LFM2.5-8B-A1B-Q4_K_M.gguf --port 8181 -c 16384 -np 1
   ```

   > Modèle : n'importe quel GGUF local convient ; LFM2.5 fonctionne avec
   > llama.cpp ≥ 1.0.0. SOCIA lit le nom du modèle chargé via `/v1/models` et le
   > reporte dans l'UI et les rapports.
   > Port : sur cette machine, **8080 est déjà pris par Glance** ; le défaut de
   > SOCIA est `8181`. Tout autre port libre convient via
   > `SOCIARS_LLAMA_URL=http://127.0.0.1:<port>`.

2. Démarrer SOCIA :

   ```sh
   cargo run --release
   # http://127.0.0.1:8787
   ```

Le serveur écoute sur 127.0.0.1 uniquement (aucune authentification : outil
mono-analyste local). `GET /health` répond `{"ok":true,"llama":"reachable",...}`.

## Configuration (variables d'environnement)

| Variable                        | Défaut                    | Rôle |
| ------------------------------- | ------------------------- | ---- |
| `SOCIARS_BIND`                  | `127.0.0.1:8787`          | Adresse d'écoute locale |
| `SOCIARS_LLAMA_URL`             | `http://127.0.0.1:8181`   | llama-server ; **doit** être localhost, tout le reste est refusé au démarrage |
| `SOCIARS_DB`                    | `socia.db`                | Fichier SQLite |
| `SOCIARS_ANALYSIS_TIMEOUT_SECS` | `300`                     | Délai maximal d'une analyse |
| `SOCIARS_MODEL_LABEL`           | `llama.cpp (local)`       | Étiquette affichée dans l'UI et les rapports |

## Interface

Pages rendues côté serveur (askama) ; les parties interactives (onglets, dialogues
d'import, accordéons, toasts) sont des web components de
[UI SDK](https://ui-sdk.dev) (`@ui-sdk/web`), servis localement — sans CDN, sans
framework. Reconstruire le bundle :

```sh
cd frontend && pnpm install --ignore-workspace && node_modules/.bin/vite build
# écrit ../static/assets/ui.js (fichier committé pour pouvoir builder sans Node)
```

## Développement

```sh
cargo test          # tests du domaine (KQL, alerte, résultat, prompt, rapport)
cargo check
cd frontend && pnpm check   # typecheck du bundle UI
```

## Cycle d'une investigation

`draft` → `analyzing` → `in_progress` → `concluded` → `archived`. Une analyse
interrompue est réparée au redémarrage ; la suivante reprend tout le contexte
persisté. Les hypothèses sont versionnées par analyse, la chronologie est
reconstruite depuis la dernière analyse, et le rapport est généré de façon
déterministe (export Markdown + impression navigateur).

## Sécurité

- La seule URL sortante possible est `SOCIARS_LLAMA_URL`, validée localhost au
  démarrage ([src/config.rs](src/config.rs)).
- Alertes et résultats : 1,5 Mo / 900 Ko maximum, JSON parsé mais jamais exécuté ;
  rendu échappé ; prompts délimités par des tags à nonce.
- Journal d'audit : métadonnées seulement, jamais le contenu d'une alerte ni
  d'un résultat.
- Aucun secret : pas de clé API, pas de .env nécessaire.

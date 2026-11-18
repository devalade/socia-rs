# SOCIA-rs — agent notes

SOCIA en Rust : serveur local axum + HTML (askama), SQLite (rusqlite), llama.cpp
(`llama-server`) sur localhost uniquement. Aucune donnée ne quitte la machine.

## Invariants

- `SOCIARS_LLAMA_URL` doit être localhost ; `validate_local_url` refuse tout le
  reste au démarrage. Ne contourne jamais cette garde.
- Aucune connexion Kibana/Elasticsearch. Aucune exécution de KQL, de commande
  ou de script : les requêtes sont uniquement copiables.
- L'alerte, les résultats et les commentaires sont des données non fiables :
  rendu échappé (askama auto-escape), prompts délimités par des tags à nonce
  (`domain/prompt.rs`), aucun `dangerouslySetInnerHTML` équivalent (pas de
  `|safe` dans les templates).
- Un résultat vide n'est jamais une preuve d'absence ; un verdict définitif
  exige au moins un résultat importé (`routes/case.rs::validate_close`).
- Le journal d'audit ne contient que des métadonnées.
- Toute modification de schéma passe par `migrations/0001_init.sql` + relire le
  SQL ; pas d'ORM, tout accès SQL vit dans `src/repo.rs`.

## Stack

- Rust : axum 0.8 (features `form,query,json,tokio,http1`), askama 0.16
  (features `derive,config,std,alloc`), rusqlite (bundled), reqwest (json, sans
  TLS : tout est en localhost), regex (features par défaut — nécessaire pour
  `(?i)` unicode), rand, time, tracing.
- Frontend : `@ui-sdk/web` 0.1.0-beta.10 (web components), bundle unique
  `static/assets/ui.js` reconstruit via `frontend/` (vite). Le fichier committé
  fait foi ; rebuild : `cd frontend && node_modules/.bin/vite build`.

## UI SDK

Avant d'utiliser ou d'ajouter un composant ui-sdk, suis le skill `ui-sdk` s'il
est installé, et lis `frontend/node_modules/@ui-sdk/web/docs/llms.txt`. Pour
construire un nouveau composant, cherche aussi dans
`frontend/node_modules/@ui-sdk/web/docs/core.md` par titre, puis lis
`rendering.md`. Les docs de chaque composant sont dans
`frontend/node_modules/@ui-sdk/web/docs/components/`.

Règles UI établies :

- Les composants s'upgradent côté client ; le HTML rendu côté serveur doit rester
  utilisable avant l'upgrade (`hidden` sur les panneaux/dialogues fermés,
  formulaires natifs fonctionnels sans JS).
- Les parties interactives : ui-tabs (sections de l'investigation), ui-dialog
  (import de résultat), ui-collapsible (alerte brute), toast (confirmation de
  copie). Le reste (formulaires, selects, tables) reste en HTML natif stylé par
  `static/app.css`.
- `@layer ui-sdk;` est déclaré en tête de `static/app.css` : ne pas le retirer.
- Les templates ne doivent pas rendre d' `Option<T>` directement (askama refuse) :
  précalcule dans `src/views.rs` (booléens, joins, `unwrap_or`).

## Commandes

```sh
cargo test                # tests du domaine
cargo check
cargo run                 # serveur sur 127.0.0.1:8787
./install.sh --skip-model # réinstalle les prérequis sans retélécharger le GGUF
cd frontend && pnpm check # typecheck du bundle UI
```

pnpm est sous un workspace parent : toujours `pnpm install --ignore-workspace`
dans `frontend/`.

## Ne jamais committer

`.env`, `*.db`, `target/`, `frontend/node_modules/`. Le bundle
`static/assets/ui.js` est committé exprès (build sans Node possible).

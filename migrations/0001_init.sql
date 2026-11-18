-- SOCIA-rs schema. Single analyst, local SQLite. No auth tables by design.
-- Timestamps are RFC3339 UTC strings. Untrusted analyst data (alert, results, comments)
-- is stored raw but always rendered escaped; it is never executed.

CREATE TABLE IF NOT EXISTS investigations (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft',          -- draft | analyzing | in_progress | concluded | archived
  severity TEXT NOT NULL DEFAULT 'unknown',      -- critical | high | medium | low | info | unknown
  verdict TEXT,                                  -- false_positive | legitimate | confirmed_incident | watch
  confidence INTEGER,
  conclusion_justification TEXT NOT NULL DEFAULT '',
  model_label TEXT NOT NULL DEFAULT '',
  alert_raw TEXT NOT NULL,
  alert_summary_json TEXT NOT NULL,
  rule_definition TEXT NOT NULL DEFAULT '',
  observations TEXT NOT NULL DEFAULT '',
  prior_searches TEXT NOT NULL DEFAULT '',
  current_analysis_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  last_activity_at TEXT NOT NULL,
  closed_at TEXT
);
CREATE INDEX IF NOT EXISTS investigations_status_idx ON investigations (status, updated_at);
CREATE INDEX IF NOT EXISTS investigations_updated_idx ON investigations (updated_at);

CREATE TABLE IF NOT EXISTS analysis_runs (
  id TEXT PRIMARY KEY,
  investigation_id TEXT NOT NULL REFERENCES investigations(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,                            -- initial | reanalysis
  status TEXT NOT NULL DEFAULT 'running',        -- running | completed | failed
  model_label TEXT NOT NULL,
  prompt_version TEXT NOT NULL DEFAULT 'soc-v1',
  content_json TEXT,
  raw_response TEXT,
  error TEXT,
  duration_ms INTEGER,
  created_at TEXT NOT NULL,
  completed_at TEXT
);
CREATE INDEX IF NOT EXISTS analysis_runs_investigation_idx ON analysis_runs (investigation_id, created_at);

CREATE TABLE IF NOT EXISTS hypotheses (
  id TEXT PRIMARY KEY,
  investigation_id TEXT NOT NULL REFERENCES investigations(id) ON DELETE CASCADE,
  analysis_run_id TEXT,
  statement TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',            -- open | supported | refuted | inconclusive
  confidence INTEGER,
  rationale TEXT NOT NULL DEFAULT '',
  evidence TEXT NOT NULL DEFAULT '',
  is_current INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS hypotheses_investigation_idx ON hypotheses (investigation_id, created_at);

CREATE TABLE IF NOT EXISTS queries (
  id TEXT PRIMARY KEY,
  investigation_id TEXT NOT NULL REFERENCES investigations(id) ON DELETE CASCADE,
  analysis_run_id TEXT,
  question TEXT NOT NULL,
  rationale TEXT NOT NULL DEFAULT '',
  kql TEXT NOT NULL,
  target_index TEXT NOT NULL DEFAULT 'logs-*',
  time_range TEXT NOT NULL DEFAULT 'Dernières 24 heures',
  priority TEXT NOT NULL DEFAULT 'medium',      -- high | medium | low
  status TEXT NOT NULL DEFAULT 'proposed',      -- proposed | executed | skipped | inconclusive
  result_raw TEXT,
  result_meta_json TEXT,
  result_summary TEXT,
  result_row_count INTEGER,
  imported_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS queries_investigation_idx ON queries (investigation_id, created_at);

CREATE TABLE IF NOT EXISTS timeline_events (
  id TEXT PRIMARY KEY,
  investigation_id TEXT NOT NULL REFERENCES investigations(id) ON DELETE CASCADE,
  analysis_run_id TEXT,
  timestamp_text TEXT NOT NULL DEFAULT '',
  event TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT '',
  certainty TEXT NOT NULL DEFAULT 'fact',        -- fact | deduction | hypothesis
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS timeline_investigation_idx ON timeline_events (investigation_id, created_at);

CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY,
  investigation_id TEXT NOT NULL REFERENCES investigations(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS comments_investigation_idx ON comments (investigation_id, created_at);

CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  investigation_id TEXT NOT NULL REFERENCES investigations(id) ON DELETE CASCADE,
  version INTEGER NOT NULL DEFAULT 1,
  verdict TEXT NOT NULL,
  confidence INTEGER,
  content_json TEXT NOT NULL,
  markdown TEXT NOT NULL,
  model_label TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(investigation_id, version)
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL DEFAULT '',
  entity_id TEXT NOT NULL DEFAULT '',
  investigation_id TEXT,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS audit_logs_created_idx ON audit_logs (created_at);
CREATE INDEX IF NOT EXISTS audit_logs_investigation_idx ON audit_logs (investigation_id, created_at);

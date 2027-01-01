CREATE TABLE signups (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL COLLATE NOCASE,
  kind TEXT NOT NULL CHECK (kind IN ('user','partner')),
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  interest TEXT NOT NULL,
  proposal TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (email,kind,proposal)
);

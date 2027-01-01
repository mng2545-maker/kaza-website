CREATE TABLE requests (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL COLLATE NOCASE,
  topic TEXT NOT NULL CHECK (topic IN ('accessibility','removal','privacy')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

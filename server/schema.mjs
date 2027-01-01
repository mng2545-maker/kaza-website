// The same tables as drizzle/*.sql, made safe to run again. server/test.mjs checks that they match.
export const schema = [
  `CREATE TABLE IF NOT EXISTS signups (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL COLLATE NOCASE,
    kind TEXT NOT NULL CHECK (kind IN ('user','partner')),
    name TEXT NOT NULL,
    city TEXT NOT NULL,
    interest TEXT NOT NULL,
    proposal TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (email,kind,proposal)
  )`,
  `CREATE TABLE IF NOT EXISTS requests (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL COLLATE NOCASE,
    topic TEXT NOT NULL CHECK (topic IN ('accessibility','removal','privacy')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`
];

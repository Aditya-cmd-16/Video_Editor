CREATE TABLE IF NOT EXISTS projects (
 id text PRIMARY KEY, title text NOT NULL, category text NOT NULL, description text NOT NULL,
 video text NOT NULL, thumbnail text NOT NULL, duration text NOT NULL, featured boolean NOT NULL DEFAULT false,
 sample boolean NOT NULL DEFAULT false, created bigint NOT NULL
);
CREATE TABLE IF NOT EXISTS settings (
 id integer PRIMARY KEY CHECK (id=1), email text NOT NULL DEFAULT '', instagram text NOT NULL DEFAULT '', linkedin text NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS admin_account (
 id integer PRIMARY KEY CHECK (id=1), email text NOT NULL, salt text NOT NULL, password_hash text NOT NULL, created bigint NOT NULL
);
CREATE TABLE IF NOT EXISTS admin_sessions (
 token_hash text PRIMARY KEY, expires bigint NOT NULL
);
CREATE TABLE IF NOT EXISTS admin_attempts (
 id integer PRIMARY KEY, count integer NOT NULL, until_ms bigint NOT NULL
);

CREATE TABLE IF NOT EXISTS free_attempts(id INTEGER PRIMARY KEY AUTOINCREMENT,day TEXT NOT NULL,visitor TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS free_attempts_day_visitor ON free_attempts(day,visitor);

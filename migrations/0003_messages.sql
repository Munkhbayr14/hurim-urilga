-- Сайтын "Санал бодлоо хуваалцаарай" хэсгээс ирсэн санал, асуулт.
CREATE TABLE messages (
  id TEXT PRIMARY KEY,
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX messages_created ON messages(created_at);

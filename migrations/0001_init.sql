CREATE TABLE orders (
  id TEXT PRIMARY KEY,                 -- захиалгын код, QPay-ийн sender_invoice_no
  token TEXT NOT NULL UNIQUE,          -- төлбөр болон засварын линкний нууц түлхүүр
  callback_key TEXT NOT NULL,          -- QPay-ийн мэдэгдлийг таних түлхүүр
  phone TEXT NOT NULL,
  template_id TEXT NOT NULL,
  amount INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid')),
  invoice_id TEXT NOT NULL,
  qr_text TEXT NOT NULL,
  bank_links TEXT NOT NULL,            -- JSON
  payment_id TEXT,
  last_check_at INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  paid_at INTEGER
);

CREATE TABLE invitations (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL UNIQUE REFERENCES orders(id),
  slug TEXT NOT NULL UNIQUE,
  template_id TEXT NOT NULL,
  data TEXT NOT NULL,                  -- JSON (lib/types.ts InvitationData)
  published INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE photos (
  key TEXT PRIMARY KEY,
  invitation_id TEXT NOT NULL REFERENCES invitations(id),
  created_at INTEGER NOT NULL
);
CREATE INDEX photos_invitation ON photos(invitation_id);

CREATE TABLE rsvps (
  id TEXT PRIMARY KEY,
  invitation_id TEXT NOT NULL REFERENCES invitations(id),
  name TEXT NOT NULL,
  side TEXT NOT NULL CHECK (side IN ('groom', 'bride')),
  attending INTEGER NOT NULL,
  guests INTEGER NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);
CREATE INDEX rsvps_invitation ON rsvps(invitation_id, created_at);

CREATE TABLE wishes (
  id TEXT PRIMARY KEY,
  invitation_id TEXT NOT NULL REFERENCES invitations(id),
  name TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX wishes_invitation ON wishes(invitation_id, created_at);

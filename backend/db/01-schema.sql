-- Esquema de la base de datos de penpal-app
-- Se ejecuta solo la primera vez que arranca el contenedor (con el volumen vacío)

CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  city          TEXT,
  country       TEXT,
  country_code  CHAR(3),          -- código ISO numérico, como en world-atlas ("724" = España)
  lat           NUMERIC(9,6),
  lng           NUMERIC(9,6),
  created_at    TIMESTAMP DEFAULT now()
);

CREATE TABLE penpals (
  id            SERIAL PRIMARY KEY,
  user_id       INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  city          TEXT,
  country       TEXT NOT NULL,
  country_code  CHAR(3),          -- ojo: con ceros delante, "032" = Argentina
  lat           NUMERIC(9,6),
  lng           NUMERIC(9,6),
  met_on        TEXT,             -- dónde os conocisteis (Instagram, IPF...)
  interests     TEXT,
  notes         TEXT,
  started_at    DATE,
  created_at    TIMESTAMP DEFAULT now()
);

CREATE TABLE letters (
  id            SERIAL PRIMARY KEY,
  penpal_id     INT NOT NULL REFERENCES penpals(id) ON DELETE CASCADE,
  direction     TEXT NOT NULL CHECK (direction IN ('sent', 'received')),
  sent_at       DATE,             -- en las recibidas, la fecha del matasellos
  received_at   DATE,
  summary       TEXT,             -- de qué hablasteis; Ollama lo usa para no repetir
  notes         TEXT,
  created_at    TIMESTAMP DEFAULT now(),
  CHECK (received_at IS NULL OR sent_at IS NULL OR received_at >= sent_at)
);

CREATE TABLE letter_photos (
  id            SERIAL PRIMARY KEY,
  letter_id     INT NOT NULL REFERENCES letters(id) ON DELETE CASCADE,
  file_path     TEXT NOT NULL,
  kind          TEXT NOT NULL CHECK (kind IN ('letter', 'extra')),  -- la carta o lo que iba dentro
  caption       TEXT,
  created_at    TIMESTAMP DEFAULT now()
);

CREATE TABLE prompts (
  id            SERIAL PRIMARY KEY,
  penpal_id     INT NOT NULL REFERENCES penpals(id) ON DELETE CASCADE,
  text          TEXT NOT NULL,
  used          BOOLEAN DEFAULT false,
  created_at    TIMESTAMP DEFAULT now()
);

-- Índices para las consultas más habituales
CREATE INDEX idx_penpals_user   ON penpals(user_id);
CREATE INDEX idx_letters_penpal ON letters(penpal_id);
CREATE INDEX idx_photos_letter  ON letter_photos(letter_id);    
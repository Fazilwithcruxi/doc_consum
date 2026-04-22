-- =============================================
--  doc_patient Database Schema
-- =============================================

-- Users / Patients table
CREATE TABLE IF NOT EXISTS users (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(150) NOT NULL,
  email       VARCHAR(255) UNIQUE NOT NULL,
  password    VARCHAR(255) NOT NULL,
  phone       VARCHAR(20),
  address     TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Prescriptions uploaded by patients
CREATE TABLE IF NOT EXISTS prescriptions (
  id          SERIAL PRIMARY KEY,
  user_id     INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  file_name   VARCHAR(300),
  status      VARCHAR(50) DEFAULT 'pending',   -- pending | analyzed | fulfilled
  notes       TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Medicines/line items derived from a prescription
CREATE TABLE IF NOT EXISTS medications (
  id              SERIAL PRIMARY KEY,
  user_id         INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  prescription_id INT REFERENCES prescriptions(id) ON DELETE SET NULL,
  medicine_name   VARCHAR(200) NOT NULL,
  dosage          VARCHAR(100),
  frequency       VARCHAR(100),
  duration        VARCHAR(100),
  side_effects    TEXT,
  is_active       BOOLEAN DEFAULT TRUE,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Orders placed by patients
CREATE TABLE IF NOT EXISTS orders (
  id            SERIAL PRIMARY KEY,
  user_id       INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  prescription_id INT REFERENCES prescriptions(id) ON DELETE SET NULL,
  medicine_name VARCHAR(200),
  quantity      VARCHAR(100),
  mrp_price     NUMERIC(10,2),
  given_price   NUMERIC(10,2),
  delivery_fee  NUMERIC(10,2) DEFAULT 49.00,
  total_amount  NUMERIC(10,2),
  payment_mode  VARCHAR(50),   -- upi | card
  status        VARCHAR(50) DEFAULT 'confirmed', -- confirmed | dispatched | delivered
  delivery_addr TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- Indian Pharmaceutical Products (seeded from Kaggle dataset)
CREATE TABLE IF NOT EXISTS medicines (
  id                    SERIAL PRIMARY KEY,
  product_name          VARCHAR(300) NOT NULL,
  manufacturer          VARCHAR(300),
  composition           TEXT,
  type                  VARCHAR(100),
  prescription_required BOOLEAN DEFAULT FALSE,
  mrp                   NUMERIC(12, 2),
  pack_size             VARCHAR(100),
  created_at            TIMESTAMPTZ DEFAULT NOW()
);

-- Full-text search index on medicine name
CREATE INDEX IF NOT EXISTS idx_medicines_fts
  ON medicines USING gin(to_tsvector('english', product_name));

-- Seed a demo user (password = "demo1234" bcrypt-hashed)
INSERT INTO users (name, email, password, phone, address)
VALUES (
  'Demo Patient',
  'demo@healthplus.com',
  '$2b$10$d8X6fXqxU0QRgUj1q5WJmOXUqaV.QJl/lkk8YWcFKL.h3b3XVKzNa',
  '+91 99999 99999',
  '123, MG Road, Bengaluru, Karnataka 560001'
)
ON CONFLICT (email) DO NOTHING;

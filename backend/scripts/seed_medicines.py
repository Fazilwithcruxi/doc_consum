"""
Seed the medicines table in PostgreSQL from the downloaded
Indian Pharmaceutical Products CSV dataset.

Usage:
    python scripts/seed_medicines.py
"""

import os
import glob
import csv
import psycopg2
from dotenv import load_dotenv

# Load .env from backend root
load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://patient_user:patient_secret@localhost:5432/doc_patient")
DATA_DIR     = os.path.join(os.path.dirname(__file__), "data")


def get_connection():
    return psycopg2.connect(DATABASE_URL)


def ensure_table(conn):
    """Create the medicines table if it doesn't exist."""
    with conn.cursor() as cur:
        cur.execute("""
            CREATE TABLE IF NOT EXISTS medicines (
                id              SERIAL PRIMARY KEY,
                product_name    VARCHAR(300) NOT NULL,
                manufacturer    VARCHAR(300),
                composition     TEXT,
                type            VARCHAR(100),
                prescription_required BOOLEAN DEFAULT FALSE,
                mrp             NUMERIC(12, 2),
                pack_size       VARCHAR(100),
                created_at      TIMESTAMPTZ DEFAULT NOW()
            );
            CREATE INDEX IF NOT EXISTS idx_medicines_name ON medicines
                USING gin(to_tsvector('english', product_name));
        """)
    conn.commit()
    print("✅ medicines table ready")


def seed_file(conn, csv_path: str):
    inserted = 0
    skipped  = 0

    with open(csv_path, newline='', encoding='utf-8', errors='replace') as f:
        reader = csv.DictReader(f)
        print(f"   Columns found: {reader.fieldnames}")

        rows = []
        for row in reader:
            # Normalise column names (lower + strip)
            r = {k.strip().lower().replace(' ', '_'): v.strip() for k, v in row.items() if k}

            name         = r.get('product_name') or r.get('name') or r.get('medicine_name') or ''
            manufacturer = r.get('manufacturer_name') or r.get('manufacturer') or r.get('company') or ''
            composition  = r.get('composition') or r.get('salt_composition') or r.get('formula') or ''
            ptype        = r.get('type') or r.get('drug_type') or ''
            rx_required  = str(r.get('prescription_required') or r.get('rx_required') or 'false').lower() in ('true', 'yes', '1')
            mrp_raw      = r.get('mrp') or r.get('price') or r.get('price_(inr)') or '0'
            pack_size    = r.get('pack_size') or r.get('pack') or ''

            if not name:
                skipped += 1
                continue

            # Clean MRP value
            try:
                mrp = float(mrp_raw.replace('₹', '').replace(',', '').strip() or '0')
            except ValueError:
                mrp = 0.0

            rows.append((name, manufacturer, composition, ptype, rx_required, mrp, pack_size))

        # Bulk insert with ON CONFLICT DO NOTHING to avoid duplicates
        with conn.cursor() as cur:
            cur.executemany("""
                INSERT INTO medicines
                    (product_name, manufacturer, composition, type,
                     prescription_required, mrp, pack_size)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
                ON CONFLICT DO NOTHING
            """, rows)
            inserted = cur.rowcount

        conn.commit()

    return inserted, skipped


def main():
    csv_files = glob.glob(os.path.join(DATA_DIR, "*.csv"))
    if not csv_files:
        print(f"❌ No CSV files found in {DATA_DIR}")
        print("   Run 'python scripts/download_dataset.py' first.")
        return

    print(f"\n🌱 Seeding medicines from {len(csv_files)} file(s)...")
    conn = get_connection()

    try:
        ensure_table(conn)

        total_inserted = 0
        for f in csv_files:
            print(f"\n📄 Processing: {os.path.basename(f)}")
            ins, skip = seed_file(conn, f)
            print(f"   ✅ Inserted: {ins}   ⏭ Skipped: {skip}")
            total_inserted += ins

        print(f"\n🎉 Done! Total inserted: {total_inserted} medicines")
    finally:
        conn.close()


if __name__ == "__main__":
    main()

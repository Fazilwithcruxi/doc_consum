"""
Download the Indian Pharmaceutical Products dataset from Kaggle
and save it locally for seeding into PostgreSQL.

Requirements:
    pip install kagglehub pandas psycopg2-binary python-dotenv

Usage:
    python scripts/download_dataset.py
"""

import kagglehub
import os
import glob
import shutil

DEST_DIR = os.path.join(os.path.dirname(__file__), "data")
os.makedirs(DEST_DIR, exist_ok=True)

print("⬇️  Downloading Indian Pharmaceutical Products dataset from Kaggle...")
path = kagglehub.dataset_download("rishgeeky/indian-pharmaceutical-products")
print(f"✅ Downloaded to: {path}")

# Copy all CSV files into our ./data folder
csv_files = glob.glob(os.path.join(path, "**", "*.csv"), recursive=True)
for src in csv_files:
    dst = os.path.join(DEST_DIR, os.path.basename(src))
    shutil.copy2(src, dst)
    print(f"   Copied: {os.path.basename(src)}")

print(f"\nDataset files are in: {DEST_DIR}")
print("Run 'python scripts/seed_medicines.py' next to import into PostgreSQL.")

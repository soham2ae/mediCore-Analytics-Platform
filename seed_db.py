"""
seed_db.py — Creates and populates the MediCore SQLite database.
Run once before starting the app: python3 seed_db.py
"""

import sqlite3
import random
from datetime import date, timedelta

DB_PATH = "medicore.db"

# ── Sample data pools ────────────────────────────────────────────────────────

DOCTORS = [
    ("Dr. Sarah Chen",    "Cardiology"),
    ("Dr. Michael Ross",  "Endocrinology"),
    ("Dr. Priya Nair",    "Pulmonology"),
    ("Dr. James Okafor",  "Orthopedics"),
    ("Dr. Elena Vasquez", "Gastroenterology"),
    ("Dr. Liu Wei",       "Cardiology"),
    ("Dr. Aisha Malik",   "Neurology"),
    ("Dr. Tom Harris",    "Endocrinology"),
    ("Dr. Nina Patel",    "Pulmonology"),
    ("Dr. Omar Farouq",   "Orthopedics"),
]

HOSPITALS = [
    "City General",
    "St. Luke's",
    "Valley Med",
    "Sunrise Hospital",
    "Metro Health",
]

DISEASES = [
    "Hypertension",
    "Diabetes",
    "Asthma",
    "Arthritis",
    "Obesity",
    "Pneumonia",
    "Migraine",
    "Anemia",
]

MEDICATIONS = [
    "Lisinopril",
    "Metformin",
    "Atorvastatin",
    "Amlodipine",
    "Omeprazole",
    "Salbutamol",
    "Ibuprofen",
    "Paracetamol",
]

ADMISSION_TYPES = ["Emergency", "Elective", "Urgent"]


# ── Schema ────────────────────────────────────────────────────────────────────

SCHEMA = """
CREATE TABLE IF NOT EXISTS doctors (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL,
    specialization TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS hospitals (
    id   INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS diseases (
    id   INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS medications (
    id   INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS admissions (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    hospital_id    INTEGER REFERENCES hospitals(id),
    doctor_id      INTEGER REFERENCES doctors(id),
    disease_id     INTEGER REFERENCES diseases(id),
    admission_type TEXT NOT NULL,
    admit_date     TEXT NOT NULL,
    discharge_date TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS prescriptions (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    admission_id  INTEGER REFERENCES admissions(id),
    medication_id INTEGER REFERENCES medications(id)
);

CREATE TABLE IF NOT EXISTS billing (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    admission_id INTEGER REFERENCES admissions(id),
    amount       REAL NOT NULL
);
"""


# ── Seeding ───────────────────────────────────────────────────────────────────

def seed():
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    # Create tables
    cur.executescript(SCHEMA)

    # Skip if already seeded
    cur.execute("SELECT COUNT(*) FROM admissions")
    if cur.fetchone()[0] > 0:
        print("Database already seeded. Skipping.")
        conn.close()
        return

    # Insert reference data
    for name, spec in DOCTORS:
        cur.execute("INSERT INTO doctors (name, specialization) VALUES (?, ?)", (name, spec))

    for h in HOSPITALS:
        cur.execute("INSERT INTO hospitals (name) VALUES (?)", (h,))

    for d in DISEASES:
        cur.execute("INSERT INTO diseases (name) VALUES (?)", (d,))

    for m in MEDICATIONS:
        cur.execute("INSERT INTO medications (name) VALUES (?)", (m,))

    conn.commit()

    # Fetch IDs
    doctor_ids   = [r[0] for r in cur.execute("SELECT id FROM doctors").fetchall()]
    hospital_ids = [r[0] for r in cur.execute("SELECT id FROM hospitals").fetchall()]
    disease_ids  = [r[0] for r in cur.execute("SELECT id FROM diseases").fetchall()]
    med_ids      = [r[0] for r in cur.execute("SELECT id FROM medications").fetchall()]

    # Generate ~5000 admissions spread across 2024
    start = date(2024, 1, 1)
    admissions = []
    for _ in range(5000):
        admit = start + timedelta(days=random.randint(0, 364))
        stay  = random.randint(1, 20)
        discharge = admit + timedelta(days=stay)
        admissions.append((
            random.choice(hospital_ids),
            random.choice(doctor_ids),
            random.choice(disease_ids),
            random.choice(ADMISSION_TYPES),
            admit.isoformat(),
            discharge.isoformat(),
        ))

    cur.executemany(
        "INSERT INTO admissions (hospital_id, doctor_id, disease_id, admission_type, admit_date, discharge_date) VALUES (?, ?, ?, ?, ?, ?)",
        admissions,
    )
    conn.commit()

    # Billing — one record per admission
    cur.execute("SELECT id FROM admissions")
    adm_ids = [r[0] for r in cur.fetchall()]
    billing = [(aid, round(random.uniform(500, 15000), 2)) for aid in adm_ids]
    cur.executemany("INSERT INTO billing (admission_id, amount) VALUES (?, ?)", billing)

    # Prescriptions — 1–3 meds per admission
    prescriptions = []
    for aid in adm_ids:
        for med in random.sample(med_ids, k=random.randint(1, 3)):
            prescriptions.append((aid, med))
    cur.executemany("INSERT INTO prescriptions (admission_id, medication_id) VALUES (?, ?)", prescriptions)

    conn.commit()
    conn.close()
    print(f"✅ Database seeded with {len(adm_ids)} admissions → {DB_PATH}")


if __name__ == "__main__":
    seed()

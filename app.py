"""
app.py — MediCore Analytics Flask Backend
Serves the frontend and provides all /api/* endpoints backed by SQLite.

Run:
    python3 app.py
Then open: http://127.0.0.1:5000
"""

import sqlite3
import threading
import webbrowser
from flask import Flask, jsonify, render_template, g

# ── App setup ─────────────────────────────────────────────────────────────────

app = Flask(__name__)
DB_PATH = "medicore.db"


# ── Database helpers ──────────────────────────────────────────────────────────

def get_db():
    """Open a database connection tied to the current request context."""
    if "db" not in g:
        g.db = sqlite3.connect(DB_PATH)
        g.db.row_factory = sqlite3.Row   # lets us access columns by name
    return g.db


@app.teardown_appcontext
def close_db(error):
    """Close the database connection after each request."""
    db = g.pop("db", None)
    if db:
        db.close()


def query(sql, params=()):
    """Run a SELECT query and return a list of dicts."""
    cur = get_db().execute(sql, params)
    rows = cur.fetchall()
    return [dict(r) for r in rows]


def query_one(sql, params=()):
    """Run a SELECT query and return a single dict (or empty dict)."""
    cur = get_db().execute(sql, params)
    row = cur.fetchone()
    return dict(row) if row else {}


# ── Page routes ───────────────────────────────────────────────────────────────

@app.route("/")
def dashboard():
    return render_template("index.html")


@app.route("/doctors")
def doctors():
    return render_template("pages/doctors.html")


@app.route("/insights")
def insights():
    return render_template("pages/insights.html")


# ── API routes ────────────────────────────────────────────────────────────────

@app.route("/api/revenue")
def api_revenue():
    """Total revenue across all billing records."""
    result = query_one("SELECT ROUND(SUM(amount), 2) AS total_revenue FROM billing")
    return jsonify(result)


@app.route("/api/avg-stay")
def api_avg_stay():
    """Average patient stay duration in days."""
    result = query_one("""
        SELECT ROUND(AVG(
            JULIANDAY(discharge_date) - JULIANDAY(admit_date)
        ), 1) AS avg_days
        FROM admissions
    """)
    return jsonify(result)


@app.route("/api/top-doctors")
def api_top_doctors():
    """Doctors ranked by number of treatments (admissions handled)."""
    rows = query("""
        SELECT d.name AS doctor_name,
               COUNT(a.id) AS total_treatments
        FROM doctors d
        JOIN admissions a ON a.doctor_id = d.id
        GROUP BY d.id
        ORDER BY total_treatments DESC
        LIMIT 10
    """)
    return jsonify(rows)


@app.route("/api/revenue-per-doctor")
def api_revenue_per_doctor():
    """Total billing revenue attributed to each doctor."""
    rows = query("""
        SELECT d.name AS doctor_name,
               ROUND(SUM(b.amount), 2) AS revenue
        FROM doctors d
        JOIN admissions a ON a.doctor_id = d.id
        JOIN billing b    ON b.admission_id = a.id
        GROUP BY d.id
        ORDER BY revenue DESC
    """)
    return jsonify(rows)


@app.route("/api/monthly-admissions")
def api_monthly_admissions():
    """Admission count grouped by month number (1–12)."""
    rows = query("""
        SELECT CAST(strftime('%m', admit_date) AS INTEGER) AS month,
               COUNT(*) AS total_admissions
        FROM admissions
        GROUP BY month
        ORDER BY month
    """)
    return jsonify(rows)


@app.route("/api/diseases")
def api_diseases():
    """Top diseases by number of cases."""
    rows = query("""
        SELECT dis.name AS disease_name,
               COUNT(a.id) AS cases
        FROM diseases dis
        JOIN admissions a ON a.disease_id = dis.id
        GROUP BY dis.id
        ORDER BY cases DESC
        LIMIT 10
    """)
    return jsonify(rows)


@app.route("/api/hospitals")
def api_hospitals():
    """Patient load (total admissions) per hospital."""
    rows = query("""
        SELECT h.name AS hospital_name,
               COUNT(a.id) AS patients
        FROM hospitals h
        JOIN admissions a ON a.hospital_id = h.id
        GROUP BY h.id
        ORDER BY patients DESC
    """)
    return jsonify(rows)


@app.route("/api/medications")
def api_medications():
    """Most frequently prescribed medications."""
    rows = query("""
        SELECT m.name AS medication_name,
               COUNT(p.id) AS usage_count
        FROM medications m
        JOIN prescriptions p ON p.medication_id = m.id
        GROUP BY m.id
        ORDER BY usage_count DESC
        LIMIT 10
    """)
    return jsonify(rows)


@app.route("/api/admission-types")
def api_admission_types():
    """Breakdown of admissions by type (Emergency / Elective / Urgent)."""
    rows = query("""
        SELECT admission_type,
               COUNT(*) AS total
        FROM admissions
        GROUP BY admission_type
        ORDER BY total DESC
    """)
    return jsonify(rows)


@app.route("/api/doctor-efficiency")
def api_doctor_efficiency():
    """Same as top-doctors — treatments per physician (used by Insights page)."""
    rows = query("""
        SELECT d.name AS doctor_name,
               COUNT(a.id) AS total_treatments
        FROM doctors d
        JOIN admissions a ON a.doctor_id = d.id
        GROUP BY d.id
        ORDER BY total_treatments DESC
        LIMIT 10
    """)
    return jsonify(rows)


@app.route("/api/specialization-revenue")
def api_specialization_revenue():
    """Revenue grouped by doctor specialization."""
    rows = query("""
        SELECT d.specialization,
               ROUND(SUM(b.amount), 2) AS revenue
        FROM doctors d
        JOIN admissions a ON a.doctor_id = d.id
        JOIN billing b    ON b.admission_id = a.id
        GROUP BY d.specialization
        ORDER BY revenue DESC
    """)
    return jsonify(rows)


# ── Startup ───────────────────────────────────────────────────────────────────

def open_browser():
    """Open the browser automatically after a short delay."""
    webbrowser.open("http://127.0.0.1:5000")


if __name__ == "__main__":
    # Seed the database if it doesn't exist yet
    from seed_db import seed
    seed()

    # Open browser in a background thread (after Flask starts)
    threading.Timer(1.0, open_browser).start()

    print("\n🏥 MediCore Analytics is running!")
    print("   http://127.0.0.1:5000\n")
    app.run(debug=False)

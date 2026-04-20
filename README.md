# MediCore Analytics — Flask + SQLite

A healthcare analytics dashboard with a clean Flask backend and SQLite database.

---

## 📁 Project Structure

```
medicore/
├── app.py                  # Flask app — routes + all API endpoints
├── seed_db.py              # Creates and populates medicore.db
├── medicore.db             # SQLite database (auto-created on first run)
├── requirements.txt
├── templates/
│   ├── index.html          # Dashboard page
│   └── pages/
│       ├── doctors.html    # Doctor performance page
│       └── insights.html   # Advanced insights page
└── static/
    ├── css/
    │   ├── base.css
    │   ├── layout.css
    │   └── components.css
    └── js/
        ├── api.js          # All fetch() calls to Flask API
        ├── charts.js       # Chart.js renderers
        ├── tables.js       # Table renderers
        ├── main.js         # Dashboard entry point
        └── utils.js        # Shared helpers
```

---

## 🚀 How to Run

### 1. Install Flask (one time only)
```bash
pip install flask
```

### 2. Start the app
```bash
python3 app.py
```

That's it! The browser will open automatically at **http://127.0.0.1:5000**.

> The database (`medicore.db`) is created and seeded automatically on first run.

---

## 🔌 API Endpoints

| Endpoint                        | Returns                                  |
|---------------------------------|------------------------------------------|
| `GET /api/revenue`              | `{ total_revenue }`                      |
| `GET /api/avg-stay`             | `{ avg_days }`                           |
| `GET /api/top-doctors`          | `[{ doctor_name, total_treatments }]`    |
| `GET /api/revenue-per-doctor`   | `[{ doctor_name, revenue }]`             |
| `GET /api/monthly-admissions`   | `[{ month, total_admissions }]`          |
| `GET /api/diseases`             | `[{ disease_name, cases }]`              |
| `GET /api/hospitals`            | `[{ hospital_name, patients }]`          |
| `GET /api/medications`          | `[{ medication_name, usage_count }]`     |
| `GET /api/admission-types`      | `[{ admission_type, total }]`            |
| `GET /api/doctor-efficiency`    | `[{ doctor_name, total_treatments }]`    |
| `GET /api/specialization-revenue` | `[{ specialization, revenue }]`        |

---

## 🗄️ Database Schema

```
doctors      (id, name, specialization)
hospitals    (id, name)
diseases     (id, name)
medications  (id, name)
admissions   (id, hospital_id, doctor_id, disease_id, admission_type, admit_date, discharge_date)
prescriptions(id, admission_id, medication_id)
billing      (id, admission_id, amount)
```

---

## 🎨 Tech Stack

- **Python + Flask** — Backend server
- **SQLite3** — Database (built into Python, no install needed)
- **Chart.js 4** — Charts (loaded via CDN)
- **Vanilla HTML/CSS/JS** — Frontend (unchanged from original)

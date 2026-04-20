/**
 * api.js — All fetch() calls and mock data fallback
 * If the Flask backend is offline, mock data is used automatically.
 */

const BASE_URL = ''; // e.g. 'http://localhost:5000' if different origin

// ── Mock Data (used when backend is unavailable) ─────────────────────────────

export const MOCK = {
  revenue: { total_revenue: 28473592.45 },

  avgStay: { avg_days: 7.4 },

  topDoctors: [
    { doctor_name: 'Dr. Sarah Chen',    total_treatments: 312 },
    { doctor_name: 'Dr. Michael Ross',  total_treatments: 287 },
    { doctor_name: 'Dr. Priya Nair',    total_treatments: 261 },
    { doctor_name: 'Dr. James Okafor', total_treatments: 244 },
    { doctor_name: 'Dr. Elena Vasquez',total_treatments: 229 },
    { doctor_name: 'Dr. Liu Wei',       total_treatments: 210 },
    { doctor_name: 'Dr. Aisha Malik',   total_treatments: 198 },
  ],

  doctorRevenue: [
    { doctor_name: 'Dr. Sarah Chen',    revenue: 4812000 },
    { doctor_name: 'Dr. Michael Ross',  revenue: 4356000 },
    { doctor_name: 'Dr. Priya Nair',    revenue: 3920000 },
    { doctor_name: 'Dr. James Okafor', revenue: 3440000 },
    { doctor_name: 'Dr. Elena Vasquez',revenue: 3100000 },
    { doctor_name: 'Dr. Liu Wei',       revenue: 2850000 },
    { doctor_name: 'Dr. Aisha Malik',   revenue: 2640000 },
    { doctor_name: 'Dr. Tom Harris',    revenue: 2380000 },
  ],

  monthly: [
    { month: 1,  total_admissions: 410 },
    { month: 2,  total_admissions: 389 },
    { month: 3,  total_admissions: 452 },
    { month: 4,  total_admissions: 437 },
    { month: 5,  total_admissions: 478 },
    { month: 6,  total_admissions: 421 },
    { month: 7,  total_admissions: 463 },
    { month: 8,  total_admissions: 498 },
    { month: 9,  total_admissions: 441 },
    { month: 10, total_admissions: 429 },
    { month: 11, total_admissions: 413 },
    { month: 12, total_admissions: 512 },
  ],

  diseases: [
    { disease_name: 'Hypertension', cases: 920 },
    { disease_name: 'Diabetes',     cases: 874 },
    { disease_name: 'Asthma',       cases: 721 },
    { disease_name: 'Arthritis',    cases: 643 },
    { disease_name: 'Obesity',      cases: 598 },
    { disease_name: 'Pneumonia',    cases: 412 },
  ],

  hospitals: [
    { hospital_name: 'City General',    patients: 1420 },
    { hospital_name: "St. Luke's",      patients: 1280 },
    { hospital_name: 'Valley Med',      patients: 1120 },
    { hospital_name: 'Sunrise Hospital',patients: 980 },
    { hospital_name: 'Metro Health',    patients: 840 },
  ],

  medications: [
    { medication_name: 'Lisinopril',   usage_count: 1230 },
    { medication_name: 'Metformin',    usage_count: 1100 },
    { medication_name: 'Atorvastatin', usage_count: 980 },
    { medication_name: 'Amlodipine',   usage_count: 860 },
    { medication_name: 'Omeprazole',   usage_count: 740 },
  ],

  admissionType: [
    { admission_type: 'Emergency', total: 2140 },
    { admission_type: 'Elective',  total: 1820 },
    { admission_type: 'Urgent',    total: 1480 },
  ],

  efficiency: [
    { doctor_name: 'Dr. Sarah Chen',    total_treatments: 312 },
    { doctor_name: 'Dr. Michael Ross',  total_treatments: 287 },
    { doctor_name: 'Dr. Priya Nair',    total_treatments: 261 },
    { doctor_name: 'Dr. James Okafor', total_treatments: 244 },
    { doctor_name: 'Dr. Elena Vasquez',total_treatments: 229 },
  ],

  specRevenue: [
    { specialization: 'Cardiology',       revenue: 6800000 },
    { specialization: 'Endocrinology',    revenue: 5400000 },
    { specialization: 'Pulmonology',      revenue: 4200000 },
    { specialization: 'Orthopedics',      revenue: 3800000 },
    { specialization: 'Gastroenterology', revenue: 3200000 },
  ],
};

// ── Core fetch wrapper ────────────────────────────────────────────────────────

/**
 * Fetch JSON from an API endpoint.
 * Falls back to mock data if the request fails.
 * @param {string} endpoint - e.g. '/api/revenue'
 * @param {string} mockKey  - key in MOCK object
 */
export async function apiFetch(endpoint, mockKey) {
  try {
    const res = await fetch(BASE_URL + endpoint);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn(`[API] ${endpoint} failed (${err.message}). Using mock data.`);
    return MOCK[mockKey];
  }
}

// ── Named API calls ───────────────────────────────────────────────────────────

export const fetchRevenue         = () => apiFetch('/api/revenue',               'revenue');
export const fetchAvgStay         = () => apiFetch('/api/avg-stay',              'avgStay');
export const fetchTopDoctors      = () => apiFetch('/api/top-doctors',           'topDoctors');
export const fetchDoctorRevenue   = () => apiFetch('/api/revenue-per-doctor',    'doctorRevenue');
export const fetchMonthly         = () => apiFetch('/api/monthly-admissions',    'monthly');
export const fetchDiseases        = () => apiFetch('/api/diseases',              'diseases');
export const fetchHospitals       = () => apiFetch('/api/hospitals',             'hospitals');
export const fetchMedications     = () => apiFetch('/api/medications',           'medications');
export const fetchAdmissionTypes  = () => apiFetch('/api/admission-types',       'admissionType');
export const fetchEfficiency      = () => apiFetch('/api/doctor-efficiency',     'efficiency');
export const fetchSpecRevenue     = () => apiFetch('/api/specialization-revenue','specRevenue');

/**
 * main.js — Entry point for index.html (Dashboard page)
 * Coordinates API calls and chart/KPI rendering on load.
 */

import {
  fetchRevenue, fetchAvgStay, fetchTopDoctors,
  fetchMonthly, fetchDiseases, fetchHospitals,
  fetchMedications, fetchAdmissionTypes, MOCK,
} from './api.js';

import {
  renderMonthlyChart,
  renderDiseasesDonut,
  renderHospitalsChart,
  renderMedicationsChart,
  renderAdmissionTypePie,
} from './charts.js';

import { fmt, setText } from './utils.js';

// ── KPI Cards ─────────────────────────────────────────────────────────────────

async function loadKPIs() {
  const [revData, stayData, topData, disData] = await Promise.all([
    fetchRevenue(),
    fetchAvgStay(),
    fetchTopDoctors(),
    fetchDiseases(),
  ]);

  const totalRev = revData?.total_revenue ?? 0;
  const totalAdmissions = MOCK.monthly.reduce((s, m) => s + m.total_admissions, 0);

  setText('kpi-revenue',    fmt(totalRev));
  setText('kpi-top-doctor', topData?.[0]?.doctor_name ?? '—');
  setText('kpi-avg-rev',    fmt(totalRev / totalAdmissions));
  setText('kpi-avg-stay',   (stayData?.avg_days ?? 0).toFixed(1) + ' days');

  // Insight chips
  setText('chip-admissions', totalAdmissions.toLocaleString() + ' total admissions');
  setText('chip-avg-stay',   'Avg stay: ' + (stayData?.avg_days ?? 0).toFixed(1) + ' days');
  setText('chip-top-disease','Top disease: ' + (disData?.[0]?.disease_name ?? '—'));
}

// ── Dashboard Charts ──────────────────────────────────────────────────────────

async function loadCharts() {
  const [monthly, diseases, hospitals, medications, admTypes] = await Promise.all([
    fetchMonthly(),
    fetchDiseases(),
    fetchHospitals(),
    fetchMedications(),
    fetchAdmissionTypes(),
  ]);

  renderMonthlyChart(monthly);
  renderDiseasesDonut(diseases);
  renderHospitalsChart(hospitals);
  renderMedicationsChart(medications);
  renderAdmissionTypePie(admTypes);
}

// ── Public refresh (called by Refresh button) ─────────────────────────────────

export async function loadAll() {
  await Promise.all([loadKPIs(), loadCharts()]);
}

// ── Auto-init on DOM ready ────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  loadAll();

  // Wire refresh button
  const btn = document.getElementById('btn-refresh');
  if (btn) btn.addEventListener('click', loadAll);
});

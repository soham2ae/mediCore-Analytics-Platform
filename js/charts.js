/**
 * charts.js — All Chart.js chart renderers
 * Each function receives data and a wrapper element ID, then renders a chart.
 */

import { fmt } from './utils.js';

// ── Chart.js Global Defaults ─────────────────────────────────────────────────

Chart.defaults.color        = '#6b7290';
Chart.defaults.borderColor  = '#232736';
Chart.defaults.font.family  = 'DM Sans, sans-serif';
Chart.defaults.font.size    = 12;

// ── Color Palette ─────────────────────────────────────────────────────────────

export const C = {
  green:  '#4fffb0',
  blue:   '#38c4ff',
  pink:   '#ff6b9d',
  purple: '#a78bfa',
  orange: '#fb923c',
};

export const PALETTE = [
  C.green, C.blue, C.pink, C.purple, C.orange,
  '#fbbf24', '#34d399', '#f472b6', '#60a5fa', '#a3e635',
];

// ── Registry: track Chart instances to allow destroy-on-reload ───────────────

const registry = {};

function destroyChart(key) {
  if (registry[key]) {
    registry[key].destroy();
    delete registry[key];
  }
}

/**
 * Clear a wrapper and inject a fresh <canvas>.
 * Returns a 2D context or null if wrapper not found.
 */
function makeCanvas(wrapperId) {
  const wrap = document.getElementById(wrapperId);
  if (!wrap) return null;

  // Show spinner while building
  wrap.innerHTML = '<div class="loading-state"><div class="spinner"></div> Rendering…</div>';

  const canvas = document.createElement('canvas');
  wrap.innerHTML = '';
  wrap.appendChild(canvas);
  return canvas.getContext('2d');
}

function setError(wrapperId) {
  const el = document.getElementById(wrapperId);
  if (!el) return;
  el.innerHTML = `
    <div class="error-state">
      <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/>
        <line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
      Failed to load.<br><small>Check backend connection.</small>
    </div>`;
}

// ── Monthly Admissions — Vertical Bar ────────────────────────────────────────

export function renderMonthlyChart(data, wrapperId = 'wrap-monthly') {
  try {
    destroyChart('monthly');
    const ctx = makeCanvas(wrapperId);
    if (!ctx) return;

    const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const labels = data.map(d => MONTHS[(d.month || 1) - 1]);
    const values = data.map(d => d.total_admissions || 0);
    const maxVal = Math.max(...values);

    registry.monthly = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Admissions',
          data: values,
          backgroundColor: values.map(v => v === maxVal ? C.green : C.green + '44'),
          borderColor: 'transparent',
          borderRadius: 6,
          borderSkipped: false,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: c => ` ${c.parsed.y} admissions` } },
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#6b7290' } },
          y: { grid: { color: '#232736' }, ticks: { color: '#6b7290' } },
        },
      },
    });
  } catch { setError(wrapperId); }
}

// ── Diseases — Doughnut ───────────────────────────────────────────────────────

export function renderDiseasesDonut(data, wrapperId = 'wrap-diseases') {
  try {
    destroyChart('diseases');
    const ctx = makeCanvas(wrapperId);
    if (!ctx) return;

    registry.diseases = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: data.map(d => d.disease_name || ''),
        datasets: [{
          data: data.map(d => d.cases || 0),
          backgroundColor: PALETTE,
          borderColor: '#13161e',
          borderWidth: 3,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: {
            position: 'right',
            labels: { color: '#6b7290', boxWidth: 10, padding: 10, font: { size: 11 } },
          },
          tooltip: { callbacks: { label: c => ` ${c.label}: ${c.raw} cases` } },
        },
      },
    });
  } catch { setError(wrapperId); }
}

// ── Hospitals — Vertical Bar ──────────────────────────────────────────────────

export function renderHospitalsChart(data, wrapperId = 'wrap-hospitals') {
  try {
    destroyChart('hospitals');
    const ctx = makeCanvas(wrapperId);
    if (!ctx) return;

    registry.hospitals = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: data.map(d => d.hospital_name || ''),
        datasets: [{
          label: 'Patients',
          data: data.map(d => d.patients || 0),
          backgroundColor: C.blue + '88',
          borderColor: C.blue,
          borderWidth: 1,
          borderRadius: 5,
          borderSkipped: false,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#6b7290', maxRotation: 15 } },
          y: { grid: { color: '#232736' }, ticks: { color: '#6b7290' } },
        },
      },
    });
  } catch { setError(wrapperId); }
}

// ── Medications — Horizontal Bar ─────────────────────────────────────────────

export function renderMedicationsChart(data, wrapperId = 'wrap-medications') {
  try {
    destroyChart('medications');
    const ctx = makeCanvas(wrapperId);
    if (!ctx) return;

    registry.medications = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: data.map(d => d.medication_name || ''),
        datasets: [{
          label: 'Usage',
          data: data.map(d => d.usage_count || 0),
          backgroundColor: PALETTE,
          borderRadius: 4,
          borderSkipped: false,
        }],
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: c => ` ${c.parsed.x} uses` } },
        },
        scales: {
          x: { grid: { color: '#232736' }, ticks: { color: '#6b7290' } },
          y: { grid: { display: false }, ticks: { color: '#e8eaf0', font: { weight: '500' } } },
        },
      },
    });
  } catch { setError(wrapperId); }
}

// ── Admission Types — Pie ─────────────────────────────────────────────────────

export function renderAdmissionTypePie(data, wrapperId = 'wrap-admission-type') {
  try {
    destroyChart('admType');
    const ctx = makeCanvas(wrapperId);
    if (!ctx) return;

    registry.admType = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: data.map(d => d.admission_type || ''),
        datasets: [{
          data: data.map(d => d.total || 0),
          backgroundColor: [C.pink, C.blue, C.green],
          borderColor: '#13161e',
          borderWidth: 3,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: '#6b7290', boxWidth: 10, padding: 12, font: { size: 11 } },
          },
          tooltip: { callbacks: { label: c => ` ${c.label}: ${c.raw}` } },
        },
      },
    });
  } catch { setError(wrapperId); }
}

// ── Diseases Full — Bar (Insights page) ──────────────────────────────────────

export function renderDiseasesBar(data, wrapperId = 'wrap-diseases-full') {
  try {
    destroyChart('diseasesFull');
    const ctx = makeCanvas(wrapperId);
    if (!ctx) return;

    registry.diseasesFull = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: data.map(d => d.disease_name || ''),
        datasets: [{
          label: 'Cases',
          data: data.map(d => d.cases || 0),
          backgroundColor: PALETTE,
          borderRadius: 5,
          borderSkipped: false,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#6b7290' } },
          y: { grid: { color: '#232736' }, ticks: { color: '#6b7290' } },
        },
      },
    });
  } catch { setError(wrapperId); }
}

// ── Doctor Efficiency — Bar (Insights page) ──────────────────────────────────

export function renderEfficiencyChart(data, wrapperId = 'wrap-efficiency') {
  try {
    destroyChart('efficiency');
    const ctx = makeCanvas(wrapperId);
    if (!ctx) return;

    registry.efficiency = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: data.map(d => d.doctor_name?.split(' ').slice(-1)[0] || ''),
        datasets: [{
          label: 'Treatments',
          data: data.map(d => d.total_treatments || 0),
          backgroundColor: C.purple + '99',
          borderColor: C.purple,
          borderWidth: 1,
          borderRadius: 5,
          borderSkipped: false,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#6b7290' } },
          y: { grid: { color: '#232736' }, ticks: { color: '#6b7290' } },
        },
      },
    });
  } catch { setError(wrapperId); }
}

// ── Specialization Revenue — Bar (Insights page) ─────────────────────────────

export function renderSpecRevenueChart(data, wrapperId = 'wrap-spec-revenue') {
  try {
    destroyChart('specRevenue');
    const ctx = makeCanvas(wrapperId);
    if (!ctx) return;

    registry.specRevenue = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: data.map(d => d.specialization || d.disease_name || ''),
        datasets: [{
          label: 'Revenue',
          data: data.map(d => d.revenue || 0),
          backgroundColor: C.orange + '88',
          borderColor: C.orange,
          borderWidth: 1,
          borderRadius: 5,
          borderSkipped: false,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: c => ` ${fmt(c.parsed.y)}` } },
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#6b7290' } },
          y: {
            grid: { color: '#232736' },
            ticks: { color: '#6b7290', callback: v => fmt(v) },
          },
        },
      },
    });
  } catch { setError(wrapperId); }
}

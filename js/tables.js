/**
 * tables.js — Table renderers for Doctors page
 */

import { fmt, pct, rankClass } from './utils.js';

/**
 * Render the Top Doctors ranked table.
 * @param {Array} doctors - [{ doctor_name, total_treatments }]
 * @param {string} bodyId  - ID of the container element
 * @param {string} countId - ID of the count label element
 */
export function renderTopDoctors(doctors, bodyId = 'top-doctors-body', countId = 'top-doctors-count') {
  const countEl = document.getElementById(countId);
  if (countEl) countEl.textContent = `${doctors.length} doctors`;

  const maxTx = Math.max(...doctors.map(d => d.total_treatments || 0));

  const rows = doctors.slice(0, 10).map((d, i) => {
    const percent = pct(d.total_treatments || 0, maxTx);
    return `
      <tr>
        <td><span class="rank-badge ${rankClass(i)}">${i + 1}</span></td>
        <td><strong>${d.doctor_name || '—'}</strong></td>
        <td><span class="tag green">${(d.total_treatments || 0).toLocaleString()} tx</span></td>
        <td style="min-width:130px">
          <div style="font-size:11px;color:var(--muted);margin-bottom:3px">${percent}%</div>
          <div class="progress-bar">
            <div class="progress-fill" style="width:${percent}%"></div>
          </div>
        </td>
      </tr>`;
  }).join('');

  const html = `
    <table class="data-table">
      <thead>
        <tr>
          <th>Rank</th>
          <th>Doctor</th>
          <th>Total Treatments</th>
          <th>Performance</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>`;

  const el = document.getElementById(bodyId);
  if (el) el.innerHTML = html;
}

/**
 * Render the Doctor Revenue table.
 * @param {Array} doctors - [{ doctor_name, revenue }]
 * @param {string} bodyId - ID of the container element
 */
export function renderDoctorRevenue(doctors, bodyId = 'doctor-revenue-body') {
  const maxRev = Math.max(...doctors.map(d => d.revenue || 0));

  const rows = doctors.map((d, i) => {
    const percent = pct(d.revenue || 0, maxRev);
    return `
      <tr>
        <td style="color:var(--muted);font-size:12px">${i + 1}</td>
        <td>${d.doctor_name || '—'}</td>
        <td><strong style="color:var(--accent)">${fmt(d.revenue || 0)}</strong></td>
        <td style="min-width:160px">
          <div style="font-size:11px;color:var(--muted);margin-bottom:3px">${percent}% of top</div>
          <div class="progress-bar">
            <div class="progress-fill" style="width:${percent}%"></div>
          </div>
        </td>
      </tr>`;
  }).join('');

  const html = `
    <table class="data-table">
      <thead>
        <tr>
          <th>#</th>
          <th>Doctor Name</th>
          <th>Revenue Generated</th>
          <th>Share of Top</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>`;

  const el = document.getElementById(bodyId);
  if (el) el.innerHTML = html;
}

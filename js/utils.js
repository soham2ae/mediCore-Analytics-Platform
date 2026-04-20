/**
 * utils.js — Shared helper functions
 */

/**
 * Format a number as a currency string.
 * e.g. 28473592 → "$28.47M"
 */
export function fmt(n) {
  if (n === null || n === undefined || isNaN(n)) return '—';
  if (n >= 1_000_000) return '$' + (n / 1_000_000).toFixed(2) + 'M';
  if (n >= 1_000)     return '$' + (n / 1_000).toFixed(1) + 'K';
  return '$' + Number(n).toFixed(2);
}

/**
 * Set an element's text content safely.
 */
export function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value ?? '—';
}

/**
 * Show a loading spinner inside a wrapper element.
 */
export function showLoading(id, message = 'Loading…') {
  const el = document.getElementById(id);
  if (el) {
    el.innerHTML = `<div class="loading-state" style="height:100%">
      <div class="spinner"></div> ${message}
    </div>`;
  }
}

/**
 * Show an error message inside a wrapper element.
 */
export function showError(id, message = 'Failed to load data.') {
  const el = document.getElementById(id);
  if (el) {
    el.innerHTML = `<div class="error-state">
      <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="10"/>
        <line x1="12" y1="8" x2="12" y2="12"/>
        <line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
      ${message}<br><small>Check backend connection.</small>
    </div>`;
  }
}

/**
 * Compute the percentage of a value relative to a max.
 */
export function pct(value, max) {
  if (!max) return 0;
  return Math.round((value / max) * 100);
}

/**
 * Rank badge class based on index.
 */
export function rankClass(i) {
  return ['gold', 'silver', 'bronze'][i] || '';
}

/**
 * Month name from 1-indexed month number.
 */
export function monthName(n) {
  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return MONTHS[(n || 1) - 1] || '';
}

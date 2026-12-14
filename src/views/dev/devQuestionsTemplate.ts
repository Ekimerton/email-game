export const DEV_QUESTIONS_CSS = `*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

:root {
  --bg-page: #f8fafc;
  --bg-surface: #ffffff;
  --bg-subtle: #f1f5f9;
  --border: #e2e8f0;
  --border-strong: #cbd5e1;
  --ink: #111827;
  --ink-secondary: #475569;
  --ink-muted: #64748b;
  --brand: #0b57d0;
  --brand-hover: #0842a0;
  --brand-tint: #eff6ff;
  --green: #15803d;
  --green-fill: #16a34a;
  --amber: #b45309;
  --danger: #b91c1c;
  --danger-tint: #fef2f2;
  --danger-border: #fecaca;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Helvetica, Arial, sans-serif;
  background-color: var(--bg-page);
  color: var(--ink);
  line-height: 1.45;
  min-height: 100vh;
  -webkit-font-smoothing: antialiased;
}

button,
input,
select {
  font: inherit;
}

[hidden]:not([hidden="until-found"]) {
  display: none !important;
}

.visually-hidden:where(:not(:focus-within, :active)) {
  position: absolute !important;
  clip-path: inset(50%) !important;
  overflow: hidden !important;
  width: 1px !important;
  height: 1px !important;
  margin: -1px !important;
  padding: 0 !important;
  border: 0 !important;
  white-space: nowrap !important;
}

/* Sticky Header */
.dev-header {
  position: sticky;
  top: 0;
  z-index: 40;
  background-color: var(--bg-surface);
  border-bottom: 1px solid var(--border);
  padding: 12px 20px;
}

.header-inner {
  max-width: 1280px;
  margin: 0 auto;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 18px;
}

.brand-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 14px;
}

.brand-logo-link {
  display: inline-flex;
  align-items: center;
  line-height: 0;
}

.brand-logo-link img {
  display: block;
  width: auto;
  height: 28px;
}

.header-kicker {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.65px;
  text-transform: uppercase;
  color: var(--brand);
}

.header-origin {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11.5px;
  color: var(--ink-muted);
}

.header-nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.nav-link,
.action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0 13px;
  border-radius: 8px;
  border: 1px solid var(--border-strong);
  background-color: var(--bg-surface);
  color: var(--ink);
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease;
}

.nav-link:hover,
.action-btn:hover {
  background-color: var(--bg-subtle);
  border-color: #94a3b8;
}

.nav-link-primary {
  background-color: var(--brand);
  border-color: var(--brand);
  color: #ffffff;
}

.nav-link-primary:hover {
  background-color: var(--brand-hover);
  border-color: var(--brand-hover);
}

.nav-link:focus-visible,
.action-btn:focus-visible,
.scope-btn:focus-visible,
.search-input:focus-visible,
.filter-select:focus-visible,
.table-action-link:focus-visible,
.source-link:focus-visible,
.row-btn:focus-visible,
.table-wrapper:focus-visible {
  outline: 2px solid var(--brand);
  outline-offset: 2px;
}

/* Main Content */
.page-main {
  max-width: 1280px;
  margin: 0 auto;
  padding: 20px 20px 56px;
}

.page-intro {
  margin-bottom: 18px;
}

.page-title {
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -0.4px;
  color: var(--ink);
  margin-bottom: 4px;
}

.page-subtitle {
  font-size: 14px;
  color: var(--ink-secondary);
}

/* Flat Summary Strip */
.metrics-strip {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  background-color: var(--bg-surface);
  margin-bottom: 18px;
}

.metric-cell {
  padding: 14px 16px;
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.metric-cell:last-child {
  border-right: none;
}

.metric-label {
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.45px;
  color: var(--ink-muted);
}

.metric-value {
  font-size: 22px;
  font-weight: 800;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.3px;
}

.metric-meta {
  font-size: 12px;
  color: var(--ink-secondary);
  font-variant-numeric: tabular-nums;
}

/* Search & Filter Toolbar */
.toolbar-section {
  background-color: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 14px 16px;
  margin-bottom: 22px;
}

.filter-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.toolbar-top {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 12px 16px;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.search-group {
  flex: 1 1 280px;
  min-width: 220px;
}

.field-label {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--ink-secondary);
}

.search-row {
  display: flex;
  gap: 8px;
}

.search-input,
.filter-select {
  min-height: 44px;
  padding: 8px 12px;
  border: 1.5px solid var(--border-strong);
  border-radius: 8px;
  background-color: var(--bg-surface);
  color: var(--ink);
  font-size: 14px;
}

.search-input {
  width: 100%;
}

.search-input:focus,
.filter-select:focus {
  border-color: var(--brand);
}

.scope-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.scope-btn {
  min-height: 44px;
  padding: 0 14px;
  border: 1.5px solid var(--border-strong);
  border-radius: 8px;
  background-color: var(--bg-surface);
  color: var(--ink-secondary);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.14s ease;
}

.scope-btn:hover {
  background-color: var(--bg-subtle);
  color: var(--ink);
}

.scope-btn[aria-pressed="true"] {
  background-color: var(--brand);
  border-color: var(--brand);
  color: #ffffff;
}

.toolbar-bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 16px;
  padding-top: 10px;
  border-top: 1px solid var(--border);
}

.controls-inline {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 16px;
}

.select-pair {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-status {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-muted);
  font-variant-numeric: tabular-nums;
}

/* Catalog Sections */
.catalog-section {
  margin: 0;
}

.section-inner {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 28px;
}

.section-header-row {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px 16px;
}

.section-heading {
  font-size: 18px;
  font-weight: 800;
  letter-spacing: -0.25px;
  color: var(--ink);
}

.section-kicker {
  display: block;
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.45px;
  color: var(--brand);
  margin-bottom: 2px;
}

.section-sub {
  font-size: 12.5px;
  color: var(--ink-muted);
  font-variant-numeric: tabular-nums;
}

/* Responsive Data Table (Sticky Context + Stacked Container Query) */
.table-wrapper {
  overflow: auto;
  max-inline-size: 100%;
  max-block-size: min(640px, 74vh);
  container-type: inline-size;
  background-color: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 10px;
}

table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 13.5px;
}

caption {
  padding: 10px 14px;
  border-bottom: 1px solid var(--border);
  background-color: var(--bg-page);
  text-align: left;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-muted);
}

thead {
  position: sticky;
  inset-block-start: 0;
  z-index: 2;
  background-color: var(--bg-page);
}

thead th {
  padding: 10px 14px;
  text-align: left;
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.45px;
  color: var(--ink-secondary);
  border-bottom: 1px solid var(--border);
  white-space: nowrap;
  background-color: var(--bg-page);
}

tbody tr {
  background-color: var(--bg-surface);
}

tbody tr:hover {
  background-color: #f8fafc;
}

tbody th,
tbody td {
  padding: 11px 14px;
  border-bottom: 1px solid var(--border);
  vertical-align: top;
}

tbody tr:last-child th,
tbody tr:last-child td {
  border-bottom: none;
}

tbody th {
  position: sticky;
  inset-inline-start: 0;
  z-index: 1;
  background-color: var(--bg-surface);
  text-align: left;
  font-weight: 800;
  color: var(--ink);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  width: 76px;
}

tbody tr:hover th {
  background-color: #f8fafc;
}

.today-label {
  display: inline-block;
  margin-left: 5px;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  color: var(--brand);
}

.q-primary {
  font-weight: 600;
  color: var(--ink);
  line-height: 1.38;
}

.q-secondary {
  margin-top: 3px;
  font-size: 12.5px;
  color: var(--ink-secondary);
  line-height: 1.35;
}

.q-id {
  margin-top: 4px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11px;
  color: var(--ink-muted);
}

.pct-cell {
  min-width: 112px;
  white-space: nowrap;
}

.pct-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pct-num {
  min-width: 36px;
  font-weight: 800;
  color: var(--brand);
  font-variant-numeric: tabular-nums;
}

.pct-bar-track {
  width: 64px;
  height: 6px;
  border-radius: 999px;
  background-color: var(--border);
  overflow: hidden;
  flex-shrink: 0;
}

.pct-bar-fill {
  height: 100%;
  border-radius: 999px;
  background-color: var(--brand);
}

.source-cell {
  min-width: 200px;
  font-size: 12.5px;
  color: var(--ink-secondary);
}

.source-link {
  color: var(--brand);
  text-decoration: underline;
  text-underline-offset: 2px;
  font-weight: 500;
}

.source-link:hover {
  color: var(--brand-hover);
}

.votes-cell {
  min-width: 185px;
}

.votes-progress {
  width: 100%;
  height: 8px;
  accent-color: var(--brand);
  display: block;
  margin-bottom: 4px;
}

.votes-meta {
  font-size: 12px;
  font-weight: 700;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
}

.votes-split {
  font-size: 11.5px;
  color: var(--ink-muted);
  font-variant-numeric: tabular-nums;
}

.status-cell {
  min-width: 150px;
  font-size: 12.5px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.status-collecting {
  color: var(--ink-secondary);
}

.status-graduated {
  color: var(--green);
}

.status-scheduled {
  color: var(--brand);
}

.actions-cell {
  white-space: nowrap;
}

.action-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.table-action-link,
.row-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 34px;
  padding: 4px 9px;
  border-radius: 6px;
  border: 1px solid var(--border-strong);
  background-color: var(--bg-surface);
  color: var(--ink);
  font-size: 12px;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}

.table-action-link:hover,
.row-btn:hover {
  background-color: var(--bg-subtle);
  border-color: #94a3b8;
}

.row-btn-primary {
  background-color: var(--brand-tint);
  border-color: #bfdbfe;
  color: var(--brand);
}

.row-btn-primary:hover {
  background-color: #dbeafe;
  border-color: #93c5fd;
}

.row-btn-danger {
  color: var(--danger);
}

.row-btn-danger:hover {
  background-color: var(--danger-tint);
  border-color: var(--danger-border);
}

.empty-row-cell {
  padding: 28px 16px !important;
  text-align: center;
  color: var(--ink-muted);
  font-weight: 600;
}

/* Container-Query Stacked Mobile Table Layout */
#known-table {
  --label-2: "Question";
  --label-3: "Real %";
  --label-4: "Source";
  --label-5: "Preview";
}

#surveys-table {
  --label-2: "Survey & Future Puzzle";
  --label-3: "Votes";
  --label-4: "Status";
  --label-5: "Actions";
}

@container (width < 680px) {
  .table-wrapper {
    max-block-size: none;
    border: none;
    background: transparent;
  }

  caption {
    background: transparent;
    border-bottom: none;
    padding: 0 0 8px;
  }

  table,
  caption,
  thead,
  tbody,
  tr,
  th,
  td {
    display: block;
    width: 100%;
  }

  thead {
    display: none;
  }

  tbody tr {
    margin-block-end: 12px;
    border: 1px solid var(--border);
    border-radius: 10px;
    overflow: hidden;
    background-color: var(--bg-surface);
  }

  tbody th {
    position: sticky;
    inset-block-start: 0;
    z-index: 2;
    background-color: var(--bg-subtle);
    width: 100%;
    padding: 8px 12px;
    border-bottom: 1px solid var(--border);
  }

  tbody td {
    padding: 9px 12px;
    border-bottom: 1px solid var(--border);
  }

  tbody td::before {
    display: block;
    font-size: 10.5px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.45px;
    color: var(--ink-muted);
    margin-bottom: 3px;
  }

  tbody td:nth-child(2)::before { content: var(--label-2); }
  tbody td:nth-child(3)::before { content: var(--label-3); }
  tbody td:nth-child(4)::before { content: var(--label-4); }
  tbody td:nth-child(5)::before { content: var(--label-5); }

  tbody tr:last-child th {
    border-bottom: 1px solid var(--border);
  }

  tbody tr:last-child td {
    border-bottom: 1px solid var(--border);
  }

  tbody tr td:last-child {
    border-bottom: none;
  }
}

.toast {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 60;
  padding: 10px 16px;
  border-radius: 8px;
  background-color: #111827;
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.22);
}

@media (max-width: 720px) {
  .metric-cell {
    border-right: none;
    border-bottom: 1px solid var(--border);
  }

  .metric-cell:last-child {
    border-bottom: none;
  }
}

@media (pointer: coarse) {
  .nav-link,
  .action-btn,
  .scope-btn,
  .search-input,
  .filter-select {
    min-height: 48px;
  }

  .table-action-link,
  .row-btn {
    min-height: 44px;
    padding: 6px 11px;
  }
}
`;

export const DEV_QUESTIONS_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Percentimate Dev — Known &amp; Survey Questions Catalog</title>
  <style>*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

:root {
  --bg-page: #f8fafc;
  --bg-surface: #ffffff;
  --bg-subtle: #f1f5f9;
  --border: #e2e8f0;
  --border-strong: #cbd5e1;
  --ink: #111827;
  --ink-secondary: #475569;
  --ink-muted: #64748b;
  --brand: #0b57d0;
  --brand-hover: #0842a0;
  --brand-tint: #eff6ff;
  --green: #15803d;
  --green-fill: #16a34a;
  --amber: #b45309;
  --danger: #b91c1c;
  --danger-tint: #fef2f2;
  --danger-border: #fecaca;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Helvetica, Arial, sans-serif;
  background-color: var(--bg-page);
  color: var(--ink);
  line-height: 1.45;
  min-height: 100vh;
  -webkit-font-smoothing: antialiased;
}

button,
input,
select {
  font: inherit;
}

[hidden]:not([hidden="until-found"]) {
  display: none !important;
}

.visually-hidden:where(:not(:focus-within, :active)) {
  position: absolute !important;
  clip-path: inset(50%) !important;
  overflow: hidden !important;
  width: 1px !important;
  height: 1px !important;
  margin: -1px !important;
  padding: 0 !important;
  border: 0 !important;
  white-space: nowrap !important;
}

/* Sticky Header */
.dev-header {
  position: sticky;
  top: 0;
  z-index: 40;
  background-color: var(--bg-surface);
  border-bottom: 1px solid var(--border);
  padding: 12px 20px;
}

.header-inner {
  max-width: 1280px;
  margin: 0 auto;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 18px;
}

.brand-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 14px;
}

.brand-logo-link {
  display: inline-flex;
  align-items: center;
  line-height: 0;
}

.brand-logo-link img {
  display: block;
  width: auto;
  height: 28px;
}

.header-kicker {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.65px;
  text-transform: uppercase;
  color: var(--brand);
}

.header-origin {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11.5px;
  color: var(--ink-muted);
}

.header-nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.nav-link,
.action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0 13px;
  border-radius: 8px;
  border: 1px solid var(--border-strong);
  background-color: var(--bg-surface);
  color: var(--ink);
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease;
}

.nav-link:hover,
.action-btn:hover {
  background-color: var(--bg-subtle);
  border-color: #94a3b8;
}

.nav-link-primary {
  background-color: var(--brand);
  border-color: var(--brand);
  color: #ffffff;
}

.nav-link-primary:hover {
  background-color: var(--brand-hover);
  border-color: var(--brand-hover);
}

.nav-link:focus-visible,
.action-btn:focus-visible,
.scope-btn:focus-visible,
.search-input:focus-visible,
.filter-select:focus-visible,
.table-action-link:focus-visible,
.source-link:focus-visible,
.row-btn:focus-visible,
.table-wrapper:focus-visible {
  outline: 2px solid var(--brand);
  outline-offset: 2px;
}

/* Main Content */
.page-main {
  max-width: 1280px;
  margin: 0 auto;
  padding: 20px 20px 56px;
}

.page-intro {
  margin-bottom: 18px;
}

.page-title {
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -0.4px;
  color: var(--ink);
  margin-bottom: 4px;
}

.page-subtitle {
  font-size: 14px;
  color: var(--ink-secondary);
}

/* Flat Summary Strip */
.metrics-strip {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  background-color: var(--bg-surface);
  margin-bottom: 18px;
}

.metric-cell {
  padding: 14px 16px;
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.metric-cell:last-child {
  border-right: none;
}

.metric-label {
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.45px;
  color: var(--ink-muted);
}

.metric-value {
  font-size: 22px;
  font-weight: 800;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.3px;
}

.metric-meta {
  font-size: 12px;
  color: var(--ink-secondary);
  font-variant-numeric: tabular-nums;
}

/* Search & Filter Toolbar */
.toolbar-section {
  background-color: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 14px 16px;
  margin-bottom: 22px;
}

.filter-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.toolbar-top {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 12px 16px;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.search-group {
  flex: 1 1 280px;
  min-width: 220px;
}

.field-label {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--ink-secondary);
}

.search-row {
  display: flex;
  gap: 8px;
}

.search-input,
.filter-select {
  min-height: 44px;
  padding: 8px 12px;
  border: 1.5px solid var(--border-strong);
  border-radius: 8px;
  background-color: var(--bg-surface);
  color: var(--ink);
  font-size: 14px;
}

.search-input {
  width: 100%;
}

.search-input:focus,
.filter-select:focus {
  border-color: var(--brand);
}

.scope-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.scope-btn {
  min-height: 44px;
  padding: 0 14px;
  border: 1.5px solid var(--border-strong);
  border-radius: 8px;
  background-color: var(--bg-surface);
  color: var(--ink-secondary);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.14s ease;
}

.scope-btn:hover {
  background-color: var(--bg-subtle);
  color: var(--ink);
}

.scope-btn[aria-pressed="true"] {
  background-color: var(--brand);
  border-color: var(--brand);
  color: #ffffff;
}

.toolbar-bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 16px;
  padding-top: 10px;
  border-top: 1px solid var(--border);
}

.controls-inline {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 16px;
}

.select-pair {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-status {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-muted);
  font-variant-numeric: tabular-nums;
}

/* Catalog Sections */
.catalog-section {
  margin: 0;
}

.section-inner {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 28px;
}

.section-header-row {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px 16px;
}

.section-heading {
  font-size: 18px;
  font-weight: 800;
  letter-spacing: -0.25px;
  color: var(--ink);
}

.section-kicker {
  display: block;
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.45px;
  color: var(--brand);
  margin-bottom: 2px;
}

.section-sub {
  font-size: 12.5px;
  color: var(--ink-muted);
  font-variant-numeric: tabular-nums;
}

/* Responsive Data Table (Sticky Context + Stacked Container Query) */
.table-wrapper {
  overflow: auto;
  max-inline-size: 100%;
  max-block-size: min(640px, 74vh);
  container-type: inline-size;
  background-color: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 10px;
}

table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 13.5px;
}

caption {
  padding: 10px 14px;
  border-bottom: 1px solid var(--border);
  background-color: var(--bg-page);
  text-align: left;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-muted);
}

thead {
  position: sticky;
  inset-block-start: 0;
  z-index: 2;
  background-color: var(--bg-page);
}

thead th {
  padding: 10px 14px;
  text-align: left;
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.45px;
  color: var(--ink-secondary);
  border-bottom: 1px solid var(--border);
  white-space: nowrap;
  background-color: var(--bg-page);
}

tbody tr {
  background-color: var(--bg-surface);
}

tbody tr:hover {
  background-color: #f8fafc;
}

tbody th,
tbody td {
  padding: 11px 14px;
  border-bottom: 1px solid var(--border);
  vertical-align: top;
}

tbody tr:last-child th,
tbody tr:last-child td {
  border-bottom: none;
}

tbody th {
  position: sticky;
  inset-inline-start: 0;
  z-index: 1;
  background-color: var(--bg-surface);
  text-align: left;
  font-weight: 800;
  color: var(--ink);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  width: 76px;
}

tbody tr:hover th {
  background-color: #f8fafc;
}

.today-label {
  display: inline-block;
  margin-left: 5px;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  color: var(--brand);
}

.q-primary {
  font-weight: 600;
  color: var(--ink);
  line-height: 1.38;
}

.q-secondary {
  margin-top: 3px;
  font-size: 12.5px;
  color: var(--ink-secondary);
  line-height: 1.35;
}

.q-id {
  margin-top: 4px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11px;
  color: var(--ink-muted);
}

.pct-cell {
  min-width: 112px;
  white-space: nowrap;
}

.pct-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pct-num {
  min-width: 36px;
  font-weight: 800;
  color: var(--brand);
  font-variant-numeric: tabular-nums;
}

.pct-bar-track {
  width: 64px;
  height: 6px;
  border-radius: 999px;
  background-color: var(--border);
  overflow: hidden;
  flex-shrink: 0;
}

.pct-bar-fill {
  height: 100%;
  border-radius: 999px;
  background-color: var(--brand);
}

.source-cell {
  min-width: 200px;
  font-size: 12.5px;
  color: var(--ink-secondary);
}

.source-link {
  color: var(--brand);
  text-decoration: underline;
  text-underline-offset: 2px;
  font-weight: 500;
}

.source-link:hover {
  color: var(--brand-hover);
}

.votes-cell {
  min-width: 185px;
}

.votes-progress {
  width: 100%;
  height: 8px;
  accent-color: var(--brand);
  display: block;
  margin-bottom: 4px;
}

.votes-meta {
  font-size: 12px;
  font-weight: 700;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
}

.votes-split {
  font-size: 11.5px;
  color: var(--ink-muted);
  font-variant-numeric: tabular-nums;
}

.status-cell {
  min-width: 150px;
  font-size: 12.5px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.status-collecting {
  color: var(--ink-secondary);
}

.status-graduated {
  color: var(--green);
}

.status-scheduled {
  color: var(--brand);
}

.actions-cell {
  white-space: nowrap;
}

.action-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.table-action-link,
.row-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 34px;
  padding: 4px 9px;
  border-radius: 6px;
  border: 1px solid var(--border-strong);
  background-color: var(--bg-surface);
  color: var(--ink);
  font-size: 12px;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}

.table-action-link:hover,
.row-btn:hover {
  background-color: var(--bg-subtle);
  border-color: #94a3b8;
}

.row-btn-primary {
  background-color: var(--brand-tint);
  border-color: #bfdbfe;
  color: var(--brand);
}

.row-btn-primary:hover {
  background-color: #dbeafe;
  border-color: #93c5fd;
}

.row-btn-danger {
  color: var(--danger);
}

.row-btn-danger:hover {
  background-color: var(--danger-tint);
  border-color: var(--danger-border);
}

.empty-row-cell {
  padding: 28px 16px !important;
  text-align: center;
  color: var(--ink-muted);
  font-weight: 600;
}

/* Container-Query Stacked Mobile Table Layout */
#known-table {
  --label-2: "Question";
  --label-3: "Real %";
  --label-4: "Source";
  --label-5: "Preview";
}

#surveys-table {
  --label-2: "Survey & Future Puzzle";
  --label-3: "Votes";
  --label-4: "Status";
  --label-5: "Actions";
}

@container (width < 680px) {
  .table-wrapper {
    max-block-size: none;
    border: none;
    background: transparent;
  }

  caption {
    background: transparent;
    border-bottom: none;
    padding: 0 0 8px;
  }

  table,
  caption,
  thead,
  tbody,
  tr,
  th,
  td {
    display: block;
    width: 100%;
  }

  thead {
    display: none;
  }

  tbody tr {
    margin-block-end: 12px;
    border: 1px solid var(--border);
    border-radius: 10px;
    overflow: hidden;
    background-color: var(--bg-surface);
  }

  tbody th {
    position: sticky;
    inset-block-start: 0;
    z-index: 2;
    background-color: var(--bg-subtle);
    width: 100%;
    padding: 8px 12px;
    border-bottom: 1px solid var(--border);
  }

  tbody td {
    padding: 9px 12px;
    border-bottom: 1px solid var(--border);
  }

  tbody td::before {
    display: block;
    font-size: 10.5px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.45px;
    color: var(--ink-muted);
    margin-bottom: 3px;
  }

  tbody td:nth-child(2)::before { content: var(--label-2); }
  tbody td:nth-child(3)::before { content: var(--label-3); }
  tbody td:nth-child(4)::before { content: var(--label-4); }
  tbody td:nth-child(5)::before { content: var(--label-5); }

  tbody tr:last-child th {
    border-bottom: 1px solid var(--border);
  }

  tbody tr:last-child td {
    border-bottom: 1px solid var(--border);
  }

  tbody tr td:last-child {
    border-bottom: none;
  }
}

.toast {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 60;
  padding: 10px 16px;
  border-radius: 8px;
  background-color: #111827;
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.22);
}

@media (max-width: 720px) {
  .metric-cell {
    border-right: none;
    border-bottom: 1px solid var(--border);
  }

  .metric-cell:last-child {
    border-bottom: none;
  }
}

@media (pointer: coarse) {
  .nav-link,
  .action-btn,
  .scope-btn,
  .search-input,
  .filter-select {
    min-height: 48px;
  }

  .table-action-link,
  .row-btn {
    min-height: 44px;
    padding: 6px 11px;
  }
}</style>
</head>
<body>
  <header class="dev-header">
    <div class="header-inner">
      <div class="brand-group">
        <a href="/dev" class="brand-logo-link" aria-label="inboxed.fun Dev Workbench">
          <img src="/logo-new.png" alt="inboxed.fun" height="28">
        </a>
        <span class="header-kicker">Questions &amp; Surveys</span>
        <span class="header-origin">{{ORIGIN_TEXT}}</span>
      </div>

      <nav class="header-nav" aria-label="Dev tools navigation">
        <a href="/dev" class="nav-link">Workbench</a>
        <a href="/dev/dashboard" class="nav-link">Dashboard</a>
        <a href="/" class="nav-link">Landing Page</a>
        <a href="/signup" class="nav-link">Signup Form</a>
        <button type="button" id="refresh-btn" class="action-btn">Refresh</button>
        <a href="/dev/api/questions" target="_blank" rel="noopener noreferrer" class="nav-link nav-link-primary">JSON API ↗</a>
      </nav>
    </div>
  </header>

  <main class="page-main">
    <div class="page-intro">
      <h1 class="page-title">Percentimate Question Bank</h1>
      <p class="page-subtitle">
        Inspect all known research-backed percentage questions and live crowdsourced Yes/No prompts (which unlock for future puzzles at {{MIN_SUBMISSIONS}} submissions).
      </p>
    </div>

    <section class="metrics-strip" aria-label="Question bank summary">
      <div class="metric-cell">
        <span class="metric-label">Known Questions</span>
        <span class="metric-value" id="metric-known-count">{{KNOWN_COUNT}}</span>
        <span class="metric-meta">Published stats with sources</span>
      </div>
      <div class="metric-cell">
        <span class="metric-label">Survey Questions</span>
        <span class="metric-value" id="metric-survey-count">{{SURVEY_COUNT}}</span>
        <span class="metric-meta">Crowdsourced Yes/No bank</span>
      </div>
      <div class="metric-cell">
        <span class="metric-label">Survey Status</span>
        <span class="metric-value" id="metric-graduated-count">{{GRADUATED_COUNT}} ready</span>
        <span class="metric-meta" id="metric-survey-breakdown">{{COLLECTING_COUNT}} collecting &middot; {{SCHEDULED_COUNT}} scheduled</span>
      </div>
      <div class="metric-cell">
        <span class="metric-label">Threshold</span>
        <span class="metric-value">{{MIN_SUBMISSIONS}} votes</span>
        <span class="metric-meta">Today: Puzzle #{{TODAY_PUZZLE_ID}}</span>
      </div>
    </section>

    <section class="toolbar-section" aria-label="Search and filter questions">
      <search>
        <form id="catalog-filter-form" class="filter-form" onsubmit="return false">
          <div class="toolbar-top">
            <div class="field-group search-group">
              <label for="catalog-search" class="field-label">Search questions, IDs, or sources</label>
              <div class="search-row">
                <input
                  type="search"
                  id="catalog-search"
                  name="q"
                  class="search-input"
                  placeholder="Search coffee, sleep, Pew..."
                  spellcheck="false"
                  autocorrect="off"
                  autocapitalize="none"
                  enterkeyhint="search"
                >
                <button type="button" id="clear-search-btn" class="action-btn">Clear</button>
              </div>
            </div>

            <div class="field-group">
              <span class="field-label" id="scope-label">Show</span>
              <div class="scope-group" role="group" aria-labelledby="scope-label">
                <button type="button" id="scope-all" class="scope-btn" data-scope="all" aria-pressed="{{BTN_ALL_PRESSED}}">All ({{TOTAL_COUNT}})</button>
                <button type="button" id="scope-known" class="scope-btn" data-scope="known" aria-pressed="{{BTN_KNOWN_PRESSED}}">Known ({{KNOWN_COUNT}})</button>
                <button type="button" id="scope-surveys" class="scope-btn" data-scope="surveys" aria-pressed="{{BTN_SURVEYS_PRESSED}}">Surveys ({{SURVEY_COUNT}})</button>
              </div>
            </div>
          </div>

          <div class="toolbar-bottom">
            <div class="controls-inline">
              <div class="select-pair">
                <label for="known-sort" class="field-label">Known sort</label>
                <select id="known-sort" class="filter-select">
                  <option value="index">Default (#1&ndash;#{{KNOWN_COUNT}})</option>
                  <option value="percent-desc">Real % High &rarr; Low</option>
                  <option value="percent-asc">Real % Low &rarr; High</option>
                  <option value="source">Source A &rarr; Z</option>
                </select>
              </div>

              <div class="select-pair">
                <label for="survey-status-filter" class="field-label">Survey status</label>
                <select id="survey-status-filter" class="filter-select">
                  <option value="all">All statuses</option>
                  <option value="collecting">Collecting</option>
                  <option value="graduated">Graduated</option>
                  <option value="scheduled">Scheduled</option>
                </select>
              </div>

              <div class="select-pair">
                <label for="survey-sort" class="field-label">Survey sort</label>
                <select id="survey-sort" class="filter-select">
                  <option value="index">Default (S1&ndash;S{{SURVEY_COUNT}})</option>
                  <option value="votes-desc">Most votes</option>
                  <option value="yes-desc">Highest Yes %</option>
                </select>
              </div>
            </div>

            <p id="filter-status" class="filter-status" role="status" aria-live="polite">{{FILTER_STATUS_TEXT}}</p>
          </div>
        </form>
      </search>
    </section>

    <section id="section-known" class="catalog-section" {{SECTION_KNOWN_HIDDEN}} aria-labelledby="known-heading">
      <div class="section-inner">
        <div class="section-header-row">
          <h2 id="known-heading" class="section-heading">
            <span class="section-kicker">Known Stats</span>
            Curated Research Questions
          </h2>
          <span class="section-sub" id="known-showing-sub">Showing {{KNOWN_COUNT}} of {{KNOWN_COUNT}}</span>
        </div>

        <div tabindex="0" role="region" aria-labelledby="known-heading" class="table-wrapper">
          <table id="known-table">
            <caption id="known-table-caption">
              Research-backed percentage estimation questions rotated across puzzle days.
            </caption>
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Question</th>
                <th scope="col">Real %</th>
                <th scope="col">Source</th>
                <th scope="col">Preview</th>
              </tr>
            </thead>
            <tbody id="known-tbody">
              {{CURATED_ROWS}}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section id="section-surveys" class="catalog-section" {{SECTION_SURVEYS_HIDDEN}} aria-labelledby="surveys-heading">
      <div class="section-inner">
        <div class="section-header-row">
          <h2 id="surveys-heading" class="section-heading">
            <span class="section-kicker">Needs 100 Votes</span>
            Crowdsourced Survey Questions
          </h2>
          <span class="section-sub" id="surveys-showing-sub">Showing {{SURVEY_COUNT}} of {{SURVEY_COUNT}}</span>
        </div>

        <div tabindex="0" role="region" aria-labelledby="surveys-heading" class="table-wrapper">
          <table id="surveys-table">
            <caption id="surveys-table-caption">
              Step 2 Yes/No survey prompts collecting player votes until reaching {{MIN_SUBMISSIONS}} responses.
            </caption>
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Survey &amp; Future Puzzle</th>
                <th scope="col">Votes</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody id="surveys-tbody">
              {{SURVEY_ROWS}}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  </main>

  <div id="toast" class="toast" role="status" aria-live="polite" hidden></div>

  <script id="questions-initial-data" type="application/json">{{INITIAL_DATA_JSON}}</script>
  <script>
    (() => {
      const initialScript = document.getElementById('questions-initial-data');
      let initialPayload = { minSubmissions: 100, todayPuzzleId: '1', curated: [], surveys: [], counts: {} };
      try {
        initialPayload = JSON.parse(initialScript?.textContent || '{}');
      } catch {}

      const state = {
        data: initialPayload,
        scope: '{{INITIAL_SCOPE}}' || 'all',
        query: '',
        knownSort: 'index',
        surveyStatus: 'all',
        surveySort: 'index',
        busyId: '',
      };

      const searchEl = document.getElementById('catalog-search');
      const clearBtn = document.getElementById('clear-search-btn');
      const refreshBtn = document.getElementById('refresh-btn');
      const knownSortEl = document.getElementById('known-sort');
      const surveyStatusEl = document.getElementById('survey-status-filter');
      const surveySortEl = document.getElementById('survey-sort');
      const scopeButtons = Array.from(document.querySelectorAll('.scope-btn'));

      const sectionKnown = document.getElementById('section-known');
      const sectionSurveys = document.getElementById('section-surveys');
      const knownTbody = document.getElementById('known-tbody');
      const surveysTbody = document.getElementById('surveys-tbody');
      const filterStatusEl = document.getElementById('filter-status');
      const knownShowingEl = document.getElementById('known-showing-sub');
      const surveysShowingEl = document.getElementById('surveys-showing-sub');
      const toastEl = document.getElementById('toast');

      const metricKnownEl = document.getElementById('metric-known-count');
      const metricSurveyEl = document.getElementById('metric-survey-count');
      const metricGraduatedEl = document.getElementById('metric-graduated-count');
      const metricBreakdownEl = document.getElementById('metric-survey-breakdown');

      let toastTimer;
      const showToast = (msg) => {
        if (!toastEl) return;
        toastEl.textContent = msg;
        toastEl.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          toastEl.hidden = true;
        }, 2800);
      };

      const applySectionVisibility = () => {
        if (sectionKnown) {
          if (state.scope === 'surveys') {
            sectionKnown.hidden = 'until-found';
          } else {
            sectionKnown.removeAttribute('hidden');
          }
        }
        if (sectionSurveys) {
          if (state.scope === 'known') {
            sectionSurveys.hidden = 'until-found';
          } else {
            sectionSurveys.removeAttribute('hidden');
          }
        }
        scopeButtons.forEach((btn) => {
          const active = btn.dataset.scope === state.scope;
          btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
      };

      const setScope = (nextScope) => {
        state.scope = nextScope === 'known' || nextScope === 'surveys' ? nextScope : 'all';
        applySectionVisibility();
        renderAll();
      };

      sectionKnown?.addEventListener('beforematch', () => setScope('all'));
      sectionSurveys?.addEventListener('beforematch', () => setScope('all'));

      const updateMetrics = () => {
        const curated = Array.isArray(state.data.curated) ? state.data.curated : [];
        const surveys = Array.isArray(state.data.surveys) ? state.data.surveys : [];
        const scheduled = surveys.filter((s) => Boolean(s.scheduledForPuzzleId)).length;
        const graduated = surveys.filter((s) => s.graduated).length;
        const collecting = surveys.length - graduated;

        if (metricKnownEl) metricKnownEl.textContent = String(curated.length);
        if (metricSurveyEl) metricSurveyEl.textContent = String(surveys.length);
        if (metricGraduatedEl) metricGraduatedEl.textContent = \`\${graduated} ready\`;
        if (metricBreakdownEl) metricBreakdownEl.textContent = \`\${collecting} collecting · \${scheduled} scheduled\`;

        const scopeAllBtn = document.getElementById('scope-all');
        const scopeKnownBtn = document.getElementById('scope-known');
        const scopeSurveysBtn = document.getElementById('scope-surveys');
        if (scopeAllBtn) scopeAllBtn.textContent = \`All (\${curated.length + surveys.length})\`;
        if (scopeKnownBtn) scopeKnownBtn.textContent = \`Known (\${curated.length})\`;
        if (scopeSurveysBtn) scopeSurveysBtn.textContent = \`Surveys (\${surveys.length})\`;
      };

      const renderKnownRows = (items) => {
        if (!knownTbody) return;
        const todayPuzzleId = String(state.data.todayPuzzleId || '1');
        knownTbody.replaceChildren();

        if (items.length === 0) {
          const tr = document.createElement('tr');
          const td = document.createElement('td');
          td.colSpan = 5;
          td.className = 'empty-row-cell';
          td.textContent = 'No known questions match your filter.';
          tr.append(td);
          knownTbody.append(tr);
          return;
        }

        items.forEach((item) => {
          const tr = document.createElement('tr');

          const th = document.createElement('th');
          th.scope = 'row';
          th.append(\`#\${item.index}\`);
          if (String(item.defaultPuzzleId) === todayPuzzleId) {
            const todayTag = document.createElement('span');
            todayTag.className = 'today-label';
            todayTag.textContent = 'Today';
            th.append(todayTag);
          }

          const tdQ = document.createElement('td');
          const qText = document.createElement('div');
          qText.className = 'q-primary';
          qText.textContent = item.question;
          const qId = document.createElement('div');
          qId.className = 'q-id';
          qId.textContent = item.id;
          tdQ.append(qText, qId);

          const tdPct = document.createElement('td');
          tdPct.className = 'pct-cell';
          const pctRow = document.createElement('div');
          pctRow.className = 'pct-row';
          const pctNum = document.createElement('span');
          pctNum.className = 'pct-num';
          pctNum.textContent = \`\${item.actualPercent}%\`;
          const track = document.createElement('div');
          track.className = 'pct-bar-track';
          track.setAttribute('aria-hidden', 'true');
          const fill = document.createElement('div');
          fill.className = 'pct-bar-fill';
          fill.style.width = \`\${item.actualPercent}%\`;
          track.append(fill);
          pctRow.append(pctNum, track);
          tdPct.append(pctRow);

          const tdSrc = document.createElement('td');
          tdSrc.className = 'source-cell';
          if (item.sourceUrl && /^https:\\/\\//i.test(item.sourceUrl)) {
            const srcLink = document.createElement('a');
            srcLink.className = 'source-link';
            srcLink.href = item.sourceUrl;
            srcLink.target = '_blank';
            srcLink.rel = 'noopener noreferrer';
            srcLink.append(item.sourceLabel, ' ');
            const arrow = document.createElement('span');
            arrow.setAttribute('aria-hidden', 'true');
            arrow.textContent = '↗';
            srcLink.append(arrow);
            tdSrc.append(srcLink);
          } else {
            tdSrc.textContent = item.sourceLabel;
          }

          const tdPrev = document.createElement('td');
          tdPrev.className = 'actions-cell';
          const actRow = document.createElement('div');
          actRow.className = 'action-row';

          const wbLink = document.createElement('a');
          wbLink.className = 'table-action-link';
          wbLink.target = '_blank';
          wbLink.rel = 'noopener noreferrer';
          wbLink.href = \`/dev?puzzle=\${encodeURIComponent(item.defaultPuzzleId)}&date=\${encodeURIComponent(item.defaultDate)}\`;
          wbLink.textContent = 'Workbench ↗';

          const ampLink = document.createElement('a');
          ampLink.className = 'table-action-link';
          ampLink.target = '_blank';
          ampLink.rel = 'noopener noreferrer';
          ampLink.href = \`/dev/render?puzzle=\${encodeURIComponent(item.defaultPuzzleId)}&date=\${encodeURIComponent(item.defaultDate)}&email=dev%40inboxed.fun\`;
          ampLink.textContent = 'AMP ↗';

          actRow.append(wbLink, ampLink);
          tdPrev.append(actRow);

          tr.append(th, tdQ, tdPct, tdSrc, tdPrev);
          knownTbody.append(tr);
        });
      };

      const renderSurveyRows = (items) => {
        if (!surveysTbody) return;
        const minSubs = Number(state.data.minSubmissions || 100);
        surveysTbody.replaceChildren();

        if (items.length === 0) {
          const tr = document.createElement('tr');
          const td = document.createElement('td');
          td.colSpan = 5;
          td.className = 'empty-row-cell';
          td.textContent = 'No survey questions match your filter.';
          tr.append(td);
          surveysTbody.append(tr);
          return;
        }

        items.forEach((item) => {
          const tr = document.createElement('tr');
          const sIndex = Number(item.index || 1);

          const th = document.createElement('th');
          th.scope = 'row';
          th.textContent = \`S\${sIndex}\`;

          const tdQ = document.createElement('td');
          const qPrimary = document.createElement('div');
          qPrimary.className = 'q-primary';
          qPrimary.textContent = item.surveyQuestion;
          const qEst = document.createElement('div');
          qEst.className = 'q-secondary';
          qEst.textContent = \`Future puzzle: \${item.estimationQuestion}\`;
          const qId = document.createElement('div');
          qId.className = 'q-id';
          qId.textContent = item.surveyId;
          tdQ.append(qPrimary, qEst, qId);

          const tdVotes = document.createElement('td');
          tdVotes.className = 'votes-cell';
          const prog = document.createElement('progress');
          prog.className = 'votes-progress';
          prog.max = minSubs;
          prog.value = Math.min(minSubs, item.totalResponses);
          const votesMeta = document.createElement('div');
          votesMeta.className = 'votes-meta';
          votesMeta.textContent = \`\${item.totalResponses} / \${minSubs}\`;
          const votesSplit = document.createElement('div');
          votesSplit.className = 'votes-split';
          votesSplit.textContent = item.totalResponses > 0 && item.livePercent !== null
            ? \`Yes: \${item.yesCount} · No: \${item.noCount} · \${item.livePercent}% yes\`
            : \`Yes: \${item.yesCount} · No: \${item.noCount}\`;
          tdVotes.append(prog, votesMeta, votesSplit);

          const tdStatus = document.createElement('td');
          tdStatus.className = 'status-cell';
          if (item.scheduledForPuzzleId) {
            tdStatus.classList.add('status-scheduled');
            const pct = typeof item.lockedActualPercent === 'number' ? item.lockedActualPercent : (item.livePercent ?? 0);
            tdStatus.textContent = \`Scheduled #\${item.scheduledForPuzzleId} (\${pct}%)\`;
          } else if (item.graduated) {
            tdStatus.classList.add('status-graduated');
            tdStatus.textContent = \`Graduated (\${item.livePercent ?? 0}% yes)\`;
          } else {
            tdStatus.classList.add('status-collecting');
            tdStatus.textContent = \`Collecting (\${item.remaining} left)\`;
          }

          const tdAct = document.createElement('td');
          tdAct.className = 'actions-cell';
          const actRow = document.createElement('div');
          actRow.className = 'action-row';

          const btn10 = document.createElement('button');
          btn10.type = 'button';
          btn10.className = 'row-btn';
          btn10.dataset.action = 'boost-10';
          btn10.dataset.surveyId = item.surveyId;
          btn10.textContent = '+10';
          btn10.disabled = state.busyId === item.surveyId;

          const btn100 = document.createElement('button');
          btn100.type = 'button';
          btn100.className = 'row-btn row-btn-primary';
          btn100.dataset.action = 'boost-100';
          btn100.dataset.surveyId = item.surveyId;
          btn100.textContent = '+100';
          btn100.disabled = state.busyId === item.surveyId;

          const btnReset = document.createElement('button');
          btnReset.type = 'button';
          btnReset.className = 'row-btn row-btn-danger';
          btnReset.dataset.action = 'reset';
          btnReset.dataset.surveyId = item.surveyId;
          btnReset.textContent = 'Reset';
          btnReset.disabled = state.busyId === item.surveyId;

          actRow.append(btn10, btn100, btnReset);
          tdAct.append(actRow);

          tr.append(th, tdQ, tdVotes, tdStatus, tdAct);
          surveysTbody.append(tr);
        });
      };

      surveysTbody?.addEventListener('click', (e) => {
        const btn = e.target?.closest?.('button[data-action][data-survey-id]');
        if (!btn || btn.disabled) return;
        const surveyId = btn.dataset.surveyId;
        const action = btn.dataset.action;
        if (!surveyId) return;
        if (action === 'boost-10') {
          mutateSurvey('/dev/api/surveys/boost', { surveyId, count: 10, yesRatio: 0.62 }, surveyId);
        } else if (action === 'boost-100') {
          mutateSurvey('/dev/api/surveys/boost', { surveyId, count: 100, yesRatio: 0.62 }, surveyId);
        } else if (action === 'reset') {
          mutateSurvey('/dev/api/surveys/reset', { surveyId }, surveyId);
        }
      });

      const renderAll = () => {
        const q = state.query.trim().toLowerCase();
        const curatedAll = Array.isArray(state.data.curated) ? state.data.curated : [];
        const surveysAll = (Array.isArray(state.data.surveys) ? state.data.surveys : []).map((s, idx) => ({
          ...s,
          index: idx + 1,
        }));

        const filteredKnown = curatedAll
          .filter((item) => {
            if (!q) return true;
            return (
              item.id.toLowerCase().includes(q) ||
              item.question.toLowerCase().includes(q) ||
              item.sourceLabel.toLowerCase().includes(q) ||
              (item.sourceUrl || '').toLowerCase().includes(q)
            );
          })
          .sort((a, b) => {
            if (state.knownSort === 'percent-desc') return b.actualPercent - a.actualPercent || a.index - b.index;
            if (state.knownSort === 'percent-asc') return a.actualPercent - b.actualPercent || a.index - b.index;
            if (state.knownSort === 'source') return a.sourceLabel.localeCompare(b.sourceLabel) || a.index - b.index;
            return a.index - b.index;
          });

        const filteredSurveys = surveysAll
          .filter((item) => {
            if (state.surveyStatus === 'scheduled' && !item.scheduledForPuzzleId) return false;
            if (state.surveyStatus === 'graduated' && (!item.graduated || item.scheduledForPuzzleId)) return false;
            if (state.surveyStatus === 'collecting' && item.graduated) return false;
            if (!q) return true;
            return (
              item.surveyId.toLowerCase().includes(q) ||
              item.surveyQuestion.toLowerCase().includes(q) ||
              item.estimationQuestion.toLowerCase().includes(q)
            );
          })
          .sort((a, b) => {
            if (state.surveySort === 'votes-desc') return b.totalResponses - a.totalResponses || a.index - b.index;
            if (state.surveySort === 'yes-desc') return (b.livePercent ?? -1) - (a.livePercent ?? -1) || a.index - b.index;
            return a.index - b.index;
          });

        updateMetrics();
        renderKnownRows(filteredKnown);
        renderSurveyRows(filteredSurveys);

        if (knownShowingEl) knownShowingEl.textContent = \`Showing \${filteredKnown.length} of \${curatedAll.length}\`;
        if (surveysShowingEl) surveysShowingEl.textContent = \`Showing \${filteredSurveys.length} of \${surveysAll.length}\`;

        if (filterStatusEl) {
          if (state.scope === 'known') {
            filterStatusEl.textContent = \`Showing \${filteredKnown.length} known questions\`;
          } else if (state.scope === 'surveys') {
            filterStatusEl.textContent = \`Showing \${filteredSurveys.length} survey questions\`;
          } else {
            filterStatusEl.textContent = \`Showing \${filteredKnown.length} known questions and \${filteredSurveys.length} survey questions\`;
          }
        }
      };

      const fetchLatestQuestions = async (quiet = false) => {
        if (refreshBtn) refreshBtn.disabled = true;
        try {
          const res = await fetch('/dev/api/questions');
          const payload = await res.json();
          if (payload && payload.success) {
            state.data = payload;
            renderAll();
            if (!quiet) showToast('Refreshed question bank & live vote tallies');
          }
        } catch {
          showToast('Could not refresh question bank');
        } finally {
          if (refreshBtn) refreshBtn.disabled = false;
        }
      };

      const mutateSurvey = async (endpoint, body, surveyId) => {
        state.busyId = surveyId;
        renderAll();
        try {
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          });
          const data = await res.json();
          if (!res.ok || !data.success) {
            showToast(data?.error || 'Could not update survey votes');
            return;
          }
          showToast(data.message || \`Updated \${surveyId}\`);
          await fetchLatestQuestions(true);
        } catch {
          showToast('Request failed');
        } finally {
          state.busyId = '';
          renderAll();
        }
      };

      searchEl?.addEventListener('input', () => {
        state.query = searchEl.value;
        renderAll();
      });

      clearBtn?.addEventListener('click', () => {
        if (searchEl) searchEl.value = '';
        state.query = '';
        state.knownSort = 'index';
        state.surveyStatus = 'all';
        state.surveySort = 'index';
        if (knownSortEl) knownSortEl.value = 'index';
        if (surveyStatusEl) surveyStatusEl.value = 'all';
        if (surveySortEl) surveySortEl.value = 'index';
        renderAll();
        searchEl?.focus();
      });

      refreshBtn?.addEventListener('click', () => fetchLatestQuestions(false));
      knownSortEl?.addEventListener('change', () => {
        state.knownSort = knownSortEl.value;
        renderAll();
      });
      surveyStatusEl?.addEventListener('change', () => {
        state.surveyStatus = surveyStatusEl.value;
        renderAll();
      });
      surveySortEl?.addEventListener('change', () => {
        state.surveySort = surveySortEl.value;
        renderAll();
      });
      scopeButtons.forEach((btn) => {
        btn.addEventListener('click', () => setScope(btn.dataset.scope || 'all'));
      });

      applySectionVisibility();
      updateMetrics();
    })();
  </script>
</body>
</html>
`;

export const SIGNUP_CSS = `*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Helvetica, Arial, sans-serif;
  background-color: #ffffff;
  color: #18181b;
  min-height: 100vh;
  line-height: 1.4;
  -webkit-font-smoothing: antialiased;
}

img,
video {
  display: block;
  max-width: 100%;
}

button,
input {
  font: inherit;
}

h1,
h2 {
  text-wrap: balance;
}

p,
li {
  text-wrap: pretty;
}

[hidden]:not(.step-panel):not(.error-banner) {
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

.container {
  width: 100%;
  max-width: 480px;
  margin: 0 auto;
  padding: 28px 16px 36px;
}

/* Minimal Game Navbar */
.game-top {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
  text-align: left;
}

.logo-link {
  display: inline-block;
  line-height: 0;
  flex-shrink: 0;
}

.logo-img {
  width: 120px;
  height: auto;
  margin: 0;
}

.puzzle-subhead {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  text-align: right;
  gap: 2px;
  flex-shrink: 0;
  line-height: 1.2;
}

.game-brand-name {
  font-size: 14px;
  font-weight: 800;
  color: #111827;
  letter-spacing: -0.3px;
}

.puzzle-meta {
  font-size: 11.5px;
  font-weight: 600;
  color: #64748b;
  font-variant-numeric: tabular-nums;
}

.landing-intro {
  font-size: 13.5px;
  line-height: 1.5;
  color: #475569;
  text-wrap: pretty;
  margin-block-end: 20px;
  padding-block-end: 18px;
  border-block-end: 1px solid #e2e8f0;
}

/* Main Game Area (matches Percentimate AMP email) */
.demo-game {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  margin-bottom: 20px;
}

.step-panel {
  grid-area: 1 / 1;
  width: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.step-panel[hidden] {
  display: flex;
  visibility: hidden;
  opacity: 0;
  pointer-events: none;
  z-index: 0;
}

.step-panel:not([hidden]) {
  visibility: visible;
  opacity: 1;
  z-index: 1;
}

@media (prefers-reduced-motion: no-preference) {
  .step-panel:not([hidden]) {
    animation: step-fade-in 0.18s ease-out both;
  }

  @keyframes step-fade-in {
    from {
      opacity: 0;
      transform: translateY(4px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
}

.step-eyebrow {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.45px;
  text-transform: uppercase;
  color: #0b57d0;
  margin-bottom: 6px;
}

.question-heading {
  font-size: 21px;
  font-weight: 800;
  line-height: 1.28;
  letter-spacing: -0.35px;
  color: #111827;
  text-align: left;
  margin-bottom: 20px;
  outline: none;
}

/* Step 1 Input */
.guess-form {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  align-items: stretch;
}

.percent-input-row {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 6px;
  margin: auto 0;
  padding: 10px 0 12px;
}

.percent-input {
  width: 92px;
  padding: 4px 4px 6px;
  border: none;
  border-bottom: 1.5px solid #cbd5e1;
  background: transparent;
  color: #0b57d0;
  font-size: 28px;
  font-weight: 800;
  text-align: center;
  outline: none;
  font-variant-numeric: tabular-nums;
  transition: border-color 0.14s ease;
}

.percent-input::placeholder {
  color: #94a3b8;
}

.percent-input:focus {
  border-bottom-color: #0b57d0;
}

.percent-input.invalid-pulse {
  border-bottom-color: #dc2626;
  color: #dc2626;
}

.percent-symbol {
  font-size: 22px;
  font-weight: 700;
  color: #111827;
  line-height: 1;
}

@media (prefers-reduced-motion: no-preference) {
  .percent-input-row.shake {
    animation: input-shake 0.25s ease;
  }

  @keyframes input-shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-4px); }
    55% { transform: translateX(4px); }
    80% { transform: translateX(-2px); }
  }
}

/* Step 2 Survey Radio Cards */
.survey-form {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  align-items: stretch;
}

.survey-fieldset {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  border: none;
  min-width: 0;
  margin: 0;
  padding: 0;
}

.survey-fieldset legend {
  display: block;
  width: 100%;
  padding: 0;
}

.survey-options {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: auto;
  margin-bottom: 4px;
}

.survey-option {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 13px 16px;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  background-color: #f8fafc;
  cursor: pointer;
  text-align: left;
  transition: border-color 0.12s ease, background-color 0.12s ease;
}

.survey-option:hover {
  border-color: #cbd5e1;
}

.survey-option:has(.survey-radio:checked),
.survey-option.selected {
  border-color: #2563eb;
  background-color: #eff6ff;
}

.survey-option:has(.survey-radio:focus-visible) {
  outline: 2px solid #0b57d0;
  outline-offset: 2px;
}

.survey-radio {
  width: 17px;
  height: 17px;
  margin: 0;
  flex-shrink: 0;
  accent-color: #0b57d0;
  cursor: pointer;
}

.survey-radio-mark {
  display: none;
}

@supports not (accent-color: #0b57d0) {
  .survey-radio {
    position: absolute;
    opacity: 0;
    width: 1px;
    height: 1px;
    margin: 0;
  }

  .survey-radio-mark {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 17px;
    height: 17px;
    border-radius: 50%;
    border: 2px solid #94a3b8;
    background: #ffffff;
    flex-shrink: 0;
  }

  .survey-radio:checked + .survey-radio-mark {
    border-color: #0b57d0;
    background: #0b57d0;
    box-shadow: inset 0 0 0 3px #ffffff;
  }
}

.survey-option-label {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
}

/* Error Banner & Primary Pill CTA */
.error-banner {
  font-size: 12.5px;
  font-weight: 600;
  color: #dc2626;
  text-align: center;
  min-height: 18px;
  line-height: 18px;
  margin: 4px 0 8px;
}

.error-banner[hidden] {
  display: block;
  visibility: hidden;
}

.btn-pill {
  display: block;
  width: 100%;
  height: 44px;
  padding: 0 20px;
  border: none;
  border-radius: 999px;
  background-color: #0b57d0;
  color: #ffffff;
  font-size: 14px;
  font-weight: 700;
  text-align: center;
  line-height: 44px;
  cursor: pointer;
  transition: background-color 0.12s ease, opacity 0.12s ease;
}

.btn-pill:hover {
  background-color: #0842a0;
}

.btn-pill:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.btn-pill:focus-visible {
  outline: 2px solid #0b57d0;
  outline-offset: 2px;
}

/* Step 3 Spectrum Comparison & Stats */
.spectrum-wrap {
  margin: auto 0;
  padding: 8px 2px 14px;
}

.spectrum-labels-top,
.spectrum-labels-bottom {
  position: relative;
  height: 18px;
  width: 100%;
}

.spectrum-labels-top {
  margin-bottom: 4px;
}

.spectrum-labels-bottom {
  margin-top: 4px;
}

.spectrum-label-you,
.spectrum-label-real {
  position: absolute;
  top: 0;
  transform: translateX(-50%);
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.spectrum-label-you {
  color: #0b57d0;
}

.spectrum-label-real {
  color: #15803d;
}

.spectrum-track-wrap {
  position: relative;
  height: 14px;
  width: 100%;
}

.spectrum-track {
  position: absolute;
  top: 4px;
  left: 0;
  right: 0;
  height: 6px;
  border-radius: 999px;
  background-color: #e2e8f0;
}

.spectrum-delta {
  position: absolute;
  top: 4px;
  height: 6px;
  border-radius: 999px;
  background-color: #bfdbfe;
  z-index: 1;
}

.spectrum-dot {
  position: absolute;
  top: 1px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  margin-left: -6px;
  border: 2px solid #ffffff;
  z-index: 2;
}

.spectrum-dot-you {
  background-color: #0b57d0;
}

.spectrum-dot-real {
  background-color: #16a34a;
}

.stats-grid {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 4px 0 2px;
}

.stat-col {
  flex: 1 1 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  min-width: 0;
}

.stat-label {
  font-size: 11px;
  font-weight: 600;
  color: #64748b;
}

.stat-value {
  font-size: 19px;
  font-weight: 800;
  color: #111827;
  letter-spacing: -0.3px;
  font-variant-numeric: tabular-nums;
}

/* Section Divider */
.section-divider {
  border: none;
  border-top: 1px solid #e2e8f0;
  margin: 0 0 20px;
}

.section-title {
  font-size: 12px;
  font-weight: 800;
  color: #111827;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.leaderboard-heading {
  font-size: 16px;
  font-weight: 800;
  color: #111827;
  letter-spacing: -0.25px;
  text-align: left;
}

/* Ghost Leaderboard + How to Play (State 1) */
.how-to-play {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.ghost-leaderboard {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.lb-tabs {
  display: flex;
  align-items: center;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 999px;
  padding: 3px;
}

.lb-tabs-ghost {
  background-color: #f9fafb;
}

.lb-tab-ghost {
  flex: 1 1 0;
  height: 28px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  color: #94a3b8;
  text-align: center;
  line-height: 28px;
}

.lb-tab-ghost-active {
  background-color: #e5e7eb;
  color: #64748b;
}

.lb-tab {
  flex: 1 1 0;
  height: 28px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  color: #64748b;
  text-align: center;
  line-height: 28px;
}

.lb-tab.active {
  background-color: #0b57d0;
  color: #ffffff;
}

.lb-rows {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.lb-row-ghost {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background-color: #f9fafb;
}

.lb-row-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  flex: 1;
}

.lb-rank-ghost {
  min-width: 18px;
  font-size: 12.5px;
  font-weight: 600;
  color: #94a3b8;
  font-variant-numeric: tabular-nums;
}

.lb-you-ghost {
  font-size: 12.5px;
  font-weight: 600;
  color: #94a3b8;
}

.skeleton-pill {
  display: inline-block;
  height: 10px;
  border-radius: 999px;
  background-color: #e5e7eb;
}

.sk-w-lg { width: 120px; }
.sk-w-md { width: 96px; }
.sk-w-sm { width: 72px; }
.sk-w-xs { width: 56px; }
.sk-score { width: 48px; }

.how-to-play-card {
  padding-top: 4px;
}

.how-to-play-card .section-title {
  text-align: left;
  margin-bottom: 10px;
}

.how-to-play-list {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.how-to-play-item {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 12px;
  line-height: 1.38;
  color: #475569;
}

.how-to-play-item strong {
  color: #111827;
  font-weight: 700;
}

.how-to-play-bullet {
  width: 19px;
  height: 19px;
  min-width: 19px;
  border-radius: 50%;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  color: #0b57d0;
  font-size: 11px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
  flex-shrink: 0;
}

/* Inline Quick Subscribe Bar */
.quick-subscribe-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
  padding-top: 12px;
  border-top: 1px solid #e2e8f0;
}

.quick-subscribe-copy {
  font-size: 12px;
  color: #475569;
  line-height: 1.4;
}

.inline-cta-link {
  display: inline-flex;
  align-items: center;
  min-height: 36px;
  padding: 2px 0;
  border: none;
  background: none;
  color: #0b57d0;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}

.inline-cta-link:hover {
  color: #0842a0;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.inline-cta-link:focus-visible {
  outline: 2px solid #0b57d0;
  outline-offset: 2px;
  border-radius: 3px;
}

/* State 2: Post-Game Subscribe CTA + Leaderboard Tease */
.postgame-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.how-to-play:not([hidden]) + .postgame-section:not([hidden]) {
  margin-block-start: 20px;
  padding-block-start: 20px;
  border-block-start: 1px solid #e2e8f0;
}

.subscribe-block {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.leaderboard-tease {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-block-start: 20px;
  border-block-start: 1px solid #e2e8f0;
}

.lb-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.lb-lock-label {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.45px;
  text-transform: uppercase;
  color: #0b57d0;
}

.lb-rank-callout {
  font-size: 13px;
  color: #475569;
  line-height: 1.45;
}

.lb-board {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.lb-rows-blurred {
  display: flex;
  flex-direction: column;
  gap: 8px;
  filter: blur(4px);
  opacity: 0.55;
  user-select: none;
  pointer-events: none;
}

.lb-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  font-size: 13px;
  color: #111827;
}

.lb-rank {
  min-width: 18px;
  font-weight: 700;
  color: #64748b;
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}

.lb-name {
  flex: 1 1 auto;
  font-weight: 600;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.lb-score {
  font-weight: 700;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.lb-row.current-player {
  background: #eff6ff;
  border-color: #2563eb;
  color: #0b57d0;
}

.lb-row.current-player .lb-rank,
.lb-row.current-player .lb-name,
.lb-row.current-player .lb-score {
  color: #0b57d0;
  font-weight: 700;
}

.lb-unranked-tag {
  font-weight: 500;
  color: #64748b;
  font-size: 11.5px;
}

.data-source-note {
  margin-top: 14px;
  text-align: center;
  font-size: 11px;
  font-weight: 500;
  color: #94a3b8;
  line-height: 1.4;
}

.data-source-link {
  color: #64748b;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.data-source-link:hover {
  color: #0b57d0;
}

.data-source-link:focus-visible {
  outline: 2px solid #0b57d0;
  outline-offset: 2px;
  border-radius: 3px;
}

/* Subscribe Form */
.subscribe-wrap {
  padding-top: 0;
}

.signup-title {
  display: block;
  font-size: 16px;
  font-weight: 800;
  line-height: 1.3;
  letter-spacing: -0.25px;
  color: #111827;
  text-wrap: balance;
  margin-bottom: 6px;
}

.signup-hint {
  display: block;
  font-size: 13px;
  color: #475569;
  margin-bottom: 14px;
  line-height: 1.45;
  text-wrap: pretty;
}

.input-row {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.input-field-wrap {
  flex: 1 1 auto;
  min-width: 0;
}

.email-input {
  width: 100%;
  height: 44px;
  padding: 0 14px;
  border: 1.5px solid #cbd5e1;
  border-radius: 10px;
  font-size: 16px; /* Prevents iOS Safari auto-zoom */
  line-height: 1.2;
  color: #111827;
  background: #ffffff;
  -webkit-appearance: none;
}

.email-input::placeholder {
  color: #a1a1aa;
}

.email-input:focus {
  border-color: #0b57d0;
}

.email-input:focus-visible {
  outline: 2px solid #0b57d0;
  outline-offset: 2px;
}

.email-input:is(:user-invalid, .user-invalid-fallback) {
  border-color: #dc2626;
  background-color: #fef2f2;
}

.email-input:is(:user-valid, .user-valid-fallback) {
  border-color: #16a34a;
}

.field-error-msg {
  display: none;
  margin-top: 5px;
  font-size: 12px;
  font-weight: 600;
  color: #dc2626;
}

.email-input:is(:user-invalid, .user-invalid-fallback) + .field-error-msg {
  display: block;
}

.btn-submit {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 44px;
  padding: 0 22px;
  background: #0b57d0;
  color: #ffffff;
  border: none;
  border-radius: 999px;
  font-size: 13.5px;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.12s ease;
}

.btn-submit:hover {
  background: #0842a0;
}

.btn-submit:disabled {
  background: #94a3b8;
  cursor: not-allowed;
}

.btn-submit:focus-visible {
  outline: 2px solid #0b57d0;
  outline-offset: 2px;
}

.status-msg {
  margin-top: 8px;
  padding: 8px 10px;
  border-radius: 6px;
  font-size: 12.5px;
  font-weight: 600;
}

.status-error {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #991b1b;
}

.success-card {
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  border-radius: 10px;
  padding: 16px;
}

.success-title {
  font-size: 16px;
  font-weight: 800;
  color: #14532d;
  margin-bottom: 4px;
}

.success-desc {
  font-size: 13px;
  color: #166534;
}

.client-note {
  font-size: 12px;
  color: #64748b;
  line-height: 1.5;
}

.client-note strong {
  color: #334155;
}

.client-note a,
.inline-link-btn {
  color: #475569;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 2px;
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  font-size: inherit;
}

.client-note a:hover,
.inline-link-btn:hover {
  color: #18181b;
}

.client-note a:focus-visible,
.inline-link-btn:focus-visible {
  outline: 2px solid #0b57d0;
  outline-offset: 2px;
  border-radius: 3px;
}

/* Updates / Patch Notes Strip */
.news-ticker-container {
  width: 100%;
  margin: 20px 0 0;
}

.news-ticker-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  padding: 9px 0;
  background-color: transparent;
  border-top: 1px solid #e2e8f0;
  border-bottom: 1px solid #e2e8f0;
  text-align: left;
}

.news-ticker-content {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  overflow: hidden;
}

.news-ticker-label {
  color: #0b57d0;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.4px;
  text-transform: uppercase;
  line-height: 1.3;
  flex-shrink: 0;
  white-space: nowrap;
}

.news-ticker-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #111827;
  font-weight: 600;
  font-size: 11px;
  line-height: 1.3;
}

.news-ticker-link {
  color: #0b57d0;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.3;
  text-decoration: underline;
  white-space: nowrap;
  flex-shrink: 0;
}

.news-ticker-link:hover {
  color: #0842a0;
}

.news-ticker-link:focus-visible {
  outline: 2px solid #0b57d0;
  outline-offset: 2px;
  border-radius: 3px;
}

/* Footer */
.footer-text {
  margin-top: 20px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
  gap: 14px 16px;
  font-size: 11.5px;
  color: #71717a;
  text-align: left;
  line-height: 1.4;
}

.footer-col {
  min-inline-size: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
}

.footer-col-title {
  font-size: 10.5px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #18181b;
  margin-bottom: 4px;
  text-align: left;
}

.footer-col-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
}

.footer-col-list a,
.footer-link-btn {
  display: inline-flex;
  align-items: center;
  min-block-size: 24px;
  color: #52525b;
  font-size: 11.5px;
  font-weight: 500;
  line-height: 1.4;
  background: none;
  border: none;
  padding: 0;
  text-decoration: none;
  text-align: left;
  cursor: pointer;
}

.footer-col-list a:hover,
.footer-link-btn:hover {
  color: #18181b;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.footer-col-list a:focus-visible,
.footer-link-btn:focus-visible {
  outline: 2px solid #0b57d0;
  outline-offset: 2px;
  border-radius: 3px;
}

/* Native Modal Dialog for Optional Gmail Demo */
.demo-dialog {
  width: min(560px, calc(100vw - 24px));
  margin: auto;
  padding: 14px;
  border: 1px solid #d4d4d8;
  border-radius: 12px;
  background: #ffffff;
  color: #18181b;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.22);
}

.demo-dialog:modal {
  overscroll-behavior: contain;
}

.demo-dialog::backdrop {
  background: rgba(24, 24, 27, 0.5);
  overflow: hidden;
  overscroll-behavior: contain;
}

.dialog-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.dialog-title {
  font-size: 15px;
  font-weight: 800;
  color: #18181b;
}

.dialog-close {
  padding: 5px 10px;
  border: 1px solid #d4d4d8;
  border-radius: 6px;
  background: #f4f4f5;
  color: #18181b;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.dialog-close:hover {
  background: #e4e4e7;
}

.video-frame {
  position: relative;
  width: 100%;
  aspect-ratio: 1264 / 720;
  background: #f4f4f5;
  border: 1px solid #e4e4e7;
  border-radius: 8px;
  overflow: hidden;
}

.game-video {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.video-toggle-btn {
  position: absolute;
  right: 8px;
  bottom: 8px;
  z-index: 3;
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.25);
  background: rgba(24, 24, 27, 0.84);
  color: #ffffff;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.video-replay-btn {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 3;
  padding: 7px 16px;
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  background: rgba(24, 24, 27, 0.9);
  color: #ffffff;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

@media (min-width: 440px) {
  .input-row {
    flex-direction: row;
    align-items: flex-start;
  }
}

@media (pointer: coarse) {
  .email-input,
  .btn-submit {
    height: 48px;
  }

  .btn-pill,
  .survey-option {
    min-height: 48px;
  }
}
`;

export const SIGNUP_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Percentimate #{{PUZZLE_ID}} — inboxed.fun</title>
  <meta name="description" content="Play today's Percentimate estimation game (#{{PUZZLE_ID}}) right now, then subscribe to play daily inside your email.">
  <meta property="og:site_name" content="inboxed.fun">
  <meta property="og:title" content="Percentimate by inboxed.fun — Daily Email Estimation Game">
  <meta property="og:description" content="Estimate the daily percentage, answer a crowdsourced survey question, and compete on your leaderboard — all inside your inbox.">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://inboxed.fun">
  <meta property="og:image" content="https://inboxed.fun/og-image.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Percentimate by inboxed.fun">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="Percentimate by inboxed.fun — Daily Email Estimation Game">
  <meta name="twitter:description" content="Estimate the daily percentage, answer a crowdsourced survey question, and compete on your leaderboard — all inside your inbox.">
  <meta name="twitter:image" content="https://inboxed.fun/og-image.png">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <style>*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Helvetica, Arial, sans-serif;
  background-color: #ffffff;
  color: #18181b;
  min-height: 100vh;
  line-height: 1.4;
  -webkit-font-smoothing: antialiased;
}

img,
video {
  display: block;
  max-width: 100%;
}

button,
input {
  font: inherit;
}

h1,
h2 {
  text-wrap: balance;
}

p,
li {
  text-wrap: pretty;
}

[hidden]:not(.step-panel):not(.error-banner) {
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

.container {
  width: 100%;
  max-width: 480px;
  margin: 0 auto;
  padding: 28px 16px 36px;
}

/* Minimal Game Navbar */
.game-top {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
  text-align: left;
}

.logo-link {
  display: inline-block;
  line-height: 0;
  flex-shrink: 0;
}

.logo-img {
  width: 120px;
  height: auto;
  margin: 0;
}

.puzzle-subhead {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  text-align: right;
  gap: 2px;
  flex-shrink: 0;
  line-height: 1.2;
}

.game-brand-name {
  font-size: 14px;
  font-weight: 800;
  color: #111827;
  letter-spacing: -0.3px;
}

.puzzle-meta {
  font-size: 11.5px;
  font-weight: 600;
  color: #64748b;
  font-variant-numeric: tabular-nums;
}

.landing-intro {
  font-size: 13.5px;
  line-height: 1.5;
  color: #475569;
  text-wrap: pretty;
  margin-block-end: 20px;
  padding-block-end: 18px;
  border-block-end: 1px solid #e2e8f0;
}

/* Main Game Area (matches Percentimate AMP email) */
.demo-game {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  margin-bottom: 20px;
}

.step-panel {
  grid-area: 1 / 1;
  width: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.step-panel[hidden] {
  display: flex;
  visibility: hidden;
  opacity: 0;
  pointer-events: none;
  z-index: 0;
}

.step-panel:not([hidden]) {
  visibility: visible;
  opacity: 1;
  z-index: 1;
}

@media (prefers-reduced-motion: no-preference) {
  .step-panel:not([hidden]) {
    animation: step-fade-in 0.18s ease-out both;
  }

  @keyframes step-fade-in {
    from {
      opacity: 0;
      transform: translateY(4px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
}

.step-eyebrow {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.45px;
  text-transform: uppercase;
  color: #0b57d0;
  margin-bottom: 6px;
}

.question-heading {
  font-size: 21px;
  font-weight: 800;
  line-height: 1.28;
  letter-spacing: -0.35px;
  color: #111827;
  text-align: left;
  margin-bottom: 20px;
  outline: none;
}

/* Step 1 Input */
.guess-form {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  align-items: stretch;
}

.percent-input-row {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 6px;
  margin: auto 0;
  padding: 10px 0 12px;
}

.percent-input {
  width: 92px;
  padding: 4px 4px 6px;
  border: none;
  border-bottom: 1.5px solid #cbd5e1;
  background: transparent;
  color: #0b57d0;
  font-size: 28px;
  font-weight: 800;
  text-align: center;
  outline: none;
  font-variant-numeric: tabular-nums;
  transition: border-color 0.14s ease;
}

.percent-input::placeholder {
  color: #94a3b8;
}

.percent-input:focus {
  border-bottom-color: #0b57d0;
}

.percent-input.invalid-pulse {
  border-bottom-color: #dc2626;
  color: #dc2626;
}

.percent-symbol {
  font-size: 22px;
  font-weight: 700;
  color: #111827;
  line-height: 1;
}

@media (prefers-reduced-motion: no-preference) {
  .percent-input-row.shake {
    animation: input-shake 0.25s ease;
  }

  @keyframes input-shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-4px); }
    55% { transform: translateX(4px); }
    80% { transform: translateX(-2px); }
  }
}

/* Step 2 Survey Radio Cards */
.survey-form {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  align-items: stretch;
}

.survey-fieldset {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  border: none;
  min-width: 0;
  margin: 0;
  padding: 0;
}

.survey-fieldset legend {
  display: block;
  width: 100%;
  padding: 0;
}

.survey-options {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: auto;
  margin-bottom: 4px;
}

.survey-option {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 13px 16px;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  background-color: #f8fafc;
  cursor: pointer;
  text-align: left;
  transition: border-color 0.12s ease, background-color 0.12s ease;
}

.survey-option:hover {
  border-color: #cbd5e1;
}

.survey-option:has(.survey-radio:checked),
.survey-option.selected {
  border-color: #2563eb;
  background-color: #eff6ff;
}

.survey-option:has(.survey-radio:focus-visible) {
  outline: 2px solid #0b57d0;
  outline-offset: 2px;
}

.survey-radio {
  width: 17px;
  height: 17px;
  margin: 0;
  flex-shrink: 0;
  accent-color: #0b57d0;
  cursor: pointer;
}

.survey-radio-mark {
  display: none;
}

@supports not (accent-color: #0b57d0) {
  .survey-radio {
    position: absolute;
    opacity: 0;
    width: 1px;
    height: 1px;
    margin: 0;
  }

  .survey-radio-mark {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 17px;
    height: 17px;
    border-radius: 50%;
    border: 2px solid #94a3b8;
    background: #ffffff;
    flex-shrink: 0;
  }

  .survey-radio:checked + .survey-radio-mark {
    border-color: #0b57d0;
    background: #0b57d0;
    box-shadow: inset 0 0 0 3px #ffffff;
  }
}

.survey-option-label {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
}

/* Error Banner & Primary Pill CTA */
.error-banner {
  font-size: 12.5px;
  font-weight: 600;
  color: #dc2626;
  text-align: center;
  min-height: 18px;
  line-height: 18px;
  margin: 4px 0 8px;
}

.error-banner[hidden] {
  display: block;
  visibility: hidden;
}

.btn-pill {
  display: block;
  width: 100%;
  height: 44px;
  padding: 0 20px;
  border: none;
  border-radius: 999px;
  background-color: #0b57d0;
  color: #ffffff;
  font-size: 14px;
  font-weight: 700;
  text-align: center;
  line-height: 44px;
  cursor: pointer;
  transition: background-color 0.12s ease, opacity 0.12s ease;
}

.btn-pill:hover {
  background-color: #0842a0;
}

.btn-pill:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.btn-pill:focus-visible {
  outline: 2px solid #0b57d0;
  outline-offset: 2px;
}

/* Step 3 Spectrum Comparison & Stats */
.spectrum-wrap {
  margin: auto 0;
  padding: 8px 2px 14px;
}

.spectrum-labels-top,
.spectrum-labels-bottom {
  position: relative;
  height: 18px;
  width: 100%;
}

.spectrum-labels-top {
  margin-bottom: 4px;
}

.spectrum-labels-bottom {
  margin-top: 4px;
}

.spectrum-label-you,
.spectrum-label-real {
  position: absolute;
  top: 0;
  transform: translateX(-50%);
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.spectrum-label-you {
  color: #0b57d0;
}

.spectrum-label-real {
  color: #15803d;
}

.spectrum-track-wrap {
  position: relative;
  height: 14px;
  width: 100%;
}

.spectrum-track {
  position: absolute;
  top: 4px;
  left: 0;
  right: 0;
  height: 6px;
  border-radius: 999px;
  background-color: #e2e8f0;
}

.spectrum-delta {
  position: absolute;
  top: 4px;
  height: 6px;
  border-radius: 999px;
  background-color: #bfdbfe;
  z-index: 1;
}

.spectrum-dot {
  position: absolute;
  top: 1px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  margin-left: -6px;
  border: 2px solid #ffffff;
  z-index: 2;
}

.spectrum-dot-you {
  background-color: #0b57d0;
}

.spectrum-dot-real {
  background-color: #16a34a;
}

.stats-grid {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 4px 0 2px;
}

.stat-col {
  flex: 1 1 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  min-width: 0;
}

.stat-label {
  font-size: 11px;
  font-weight: 600;
  color: #64748b;
}

.stat-value {
  font-size: 19px;
  font-weight: 800;
  color: #111827;
  letter-spacing: -0.3px;
  font-variant-numeric: tabular-nums;
}

/* Section Divider */
.section-divider {
  border: none;
  border-top: 1px solid #e2e8f0;
  margin: 0 0 20px;
}

.section-title {
  font-size: 12px;
  font-weight: 800;
  color: #111827;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.leaderboard-heading {
  font-size: 16px;
  font-weight: 800;
  color: #111827;
  letter-spacing: -0.25px;
  text-align: left;
}

/* Ghost Leaderboard + How to Play (State 1) */
.how-to-play {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.ghost-leaderboard {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.lb-tabs {
  display: flex;
  align-items: center;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 999px;
  padding: 3px;
}

.lb-tabs-ghost {
  background-color: #f9fafb;
}

.lb-tab-ghost {
  flex: 1 1 0;
  height: 28px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  color: #94a3b8;
  text-align: center;
  line-height: 28px;
}

.lb-tab-ghost-active {
  background-color: #e5e7eb;
  color: #64748b;
}

.lb-tab {
  flex: 1 1 0;
  height: 28px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  color: #64748b;
  text-align: center;
  line-height: 28px;
}

.lb-tab.active {
  background-color: #0b57d0;
  color: #ffffff;
}

.lb-rows {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.lb-row-ghost {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background-color: #f9fafb;
}

.lb-row-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  flex: 1;
}

.lb-rank-ghost {
  min-width: 18px;
  font-size: 12.5px;
  font-weight: 600;
  color: #94a3b8;
  font-variant-numeric: tabular-nums;
}

.lb-you-ghost {
  font-size: 12.5px;
  font-weight: 600;
  color: #94a3b8;
}

.skeleton-pill {
  display: inline-block;
  height: 10px;
  border-radius: 999px;
  background-color: #e5e7eb;
}

.sk-w-lg { width: 120px; }
.sk-w-md { width: 96px; }
.sk-w-sm { width: 72px; }
.sk-w-xs { width: 56px; }
.sk-score { width: 48px; }

.how-to-play-card {
  padding-top: 4px;
}

.how-to-play-card .section-title {
  text-align: left;
  margin-bottom: 10px;
}

.how-to-play-list {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.how-to-play-item {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 12px;
  line-height: 1.38;
  color: #475569;
}

.how-to-play-item strong {
  color: #111827;
  font-weight: 700;
}

.how-to-play-bullet {
  width: 19px;
  height: 19px;
  min-width: 19px;
  border-radius: 50%;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  color: #0b57d0;
  font-size: 11px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
  flex-shrink: 0;
}

/* Inline Quick Subscribe Bar */
.quick-subscribe-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
  padding-top: 12px;
  border-top: 1px solid #e2e8f0;
}

.quick-subscribe-copy {
  font-size: 12px;
  color: #475569;
  line-height: 1.4;
}

.inline-cta-link {
  display: inline-flex;
  align-items: center;
  min-height: 36px;
  padding: 2px 0;
  border: none;
  background: none;
  color: #0b57d0;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}

.inline-cta-link:hover {
  color: #0842a0;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.inline-cta-link:focus-visible {
  outline: 2px solid #0b57d0;
  outline-offset: 2px;
  border-radius: 3px;
}

/* State 2: Post-Game Subscribe CTA + Leaderboard Tease */
.postgame-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.how-to-play:not([hidden]) + .postgame-section:not([hidden]) {
  margin-block-start: 20px;
  padding-block-start: 20px;
  border-block-start: 1px solid #e2e8f0;
}

.subscribe-block {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.leaderboard-tease {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-block-start: 20px;
  border-block-start: 1px solid #e2e8f0;
}

.lb-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.lb-lock-label {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.45px;
  text-transform: uppercase;
  color: #0b57d0;
}

.lb-rank-callout {
  font-size: 13px;
  color: #475569;
  line-height: 1.45;
}

.lb-board {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.lb-rows-blurred {
  display: flex;
  flex-direction: column;
  gap: 8px;
  filter: blur(4px);
  opacity: 0.55;
  user-select: none;
  pointer-events: none;
}

.lb-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  font-size: 13px;
  color: #111827;
}

.lb-rank {
  min-width: 18px;
  font-weight: 700;
  color: #64748b;
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}

.lb-name {
  flex: 1 1 auto;
  font-weight: 600;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.lb-score {
  font-weight: 700;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.lb-row.current-player {
  background: #eff6ff;
  border-color: #2563eb;
  color: #0b57d0;
}

.lb-row.current-player .lb-rank,
.lb-row.current-player .lb-name,
.lb-row.current-player .lb-score {
  color: #0b57d0;
  font-weight: 700;
}

.lb-unranked-tag {
  font-weight: 500;
  color: #64748b;
  font-size: 11.5px;
}

.data-source-note {
  margin-top: 14px;
  text-align: center;
  font-size: 11px;
  font-weight: 500;
  color: #94a3b8;
  line-height: 1.4;
}

.data-source-link {
  color: #64748b;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.data-source-link:hover {
  color: #0b57d0;
}

.data-source-link:focus-visible {
  outline: 2px solid #0b57d0;
  outline-offset: 2px;
  border-radius: 3px;
}

/* Subscribe Form */
.subscribe-wrap {
  padding-top: 0;
}

.signup-title {
  display: block;
  font-size: 16px;
  font-weight: 800;
  line-height: 1.3;
  letter-spacing: -0.25px;
  color: #111827;
  text-wrap: balance;
  margin-bottom: 6px;
}

.signup-hint {
  display: block;
  font-size: 13px;
  color: #475569;
  margin-bottom: 14px;
  line-height: 1.45;
  text-wrap: pretty;
}

.input-row {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.input-field-wrap {
  flex: 1 1 auto;
  min-width: 0;
}

.email-input {
  width: 100%;
  height: 44px;
  padding: 0 14px;
  border: 1.5px solid #cbd5e1;
  border-radius: 10px;
  font-size: 16px; /* Prevents iOS Safari auto-zoom */
  line-height: 1.2;
  color: #111827;
  background: #ffffff;
  -webkit-appearance: none;
}

.email-input::placeholder {
  color: #a1a1aa;
}

.email-input:focus {
  border-color: #0b57d0;
}

.email-input:focus-visible {
  outline: 2px solid #0b57d0;
  outline-offset: 2px;
}

.email-input:is(:user-invalid, .user-invalid-fallback) {
  border-color: #dc2626;
  background-color: #fef2f2;
}

.email-input:is(:user-valid, .user-valid-fallback) {
  border-color: #16a34a;
}

.field-error-msg {
  display: none;
  margin-top: 5px;
  font-size: 12px;
  font-weight: 600;
  color: #dc2626;
}

.email-input:is(:user-invalid, .user-invalid-fallback) + .field-error-msg {
  display: block;
}

.btn-submit {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 44px;
  padding: 0 22px;
  background: #0b57d0;
  color: #ffffff;
  border: none;
  border-radius: 999px;
  font-size: 13.5px;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.12s ease;
}

.btn-submit:hover {
  background: #0842a0;
}

.btn-submit:disabled {
  background: #94a3b8;
  cursor: not-allowed;
}

.btn-submit:focus-visible {
  outline: 2px solid #0b57d0;
  outline-offset: 2px;
}

.status-msg {
  margin-top: 8px;
  padding: 8px 10px;
  border-radius: 6px;
  font-size: 12.5px;
  font-weight: 600;
}

.status-error {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #991b1b;
}

.success-card {
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  border-radius: 10px;
  padding: 16px;
}

.success-title {
  font-size: 16px;
  font-weight: 800;
  color: #14532d;
  margin-bottom: 4px;
}

.success-desc {
  font-size: 13px;
  color: #166534;
}

.client-note {
  font-size: 12px;
  color: #64748b;
  line-height: 1.5;
}

.client-note strong {
  color: #334155;
}

.client-note a,
.inline-link-btn {
  color: #475569;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 2px;
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  font-size: inherit;
}

.client-note a:hover,
.inline-link-btn:hover {
  color: #18181b;
}

.client-note a:focus-visible,
.inline-link-btn:focus-visible {
  outline: 2px solid #0b57d0;
  outline-offset: 2px;
  border-radius: 3px;
}

/* Updates / Patch Notes Strip */
.news-ticker-container {
  width: 100%;
  margin: 20px 0 0;
}

.news-ticker-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  padding: 9px 0;
  background-color: transparent;
  border-top: 1px solid #e2e8f0;
  border-bottom: 1px solid #e2e8f0;
  text-align: left;
}

.news-ticker-content {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  overflow: hidden;
}

.news-ticker-label {
  color: #0b57d0;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.4px;
  text-transform: uppercase;
  line-height: 1.3;
  flex-shrink: 0;
  white-space: nowrap;
}

.news-ticker-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #111827;
  font-weight: 600;
  font-size: 11px;
  line-height: 1.3;
}

.news-ticker-link {
  color: #0b57d0;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.3;
  text-decoration: underline;
  white-space: nowrap;
  flex-shrink: 0;
}

.news-ticker-link:hover {
  color: #0842a0;
}

.news-ticker-link:focus-visible {
  outline: 2px solid #0b57d0;
  outline-offset: 2px;
  border-radius: 3px;
}

/* Footer */
.footer-text {
  margin-top: 20px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
  gap: 14px 16px;
  font-size: 11.5px;
  color: #71717a;
  text-align: left;
  line-height: 1.4;
}

.footer-col {
  min-inline-size: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
}

.footer-col-title {
  font-size: 10.5px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #18181b;
  margin-bottom: 4px;
  text-align: left;
}

.footer-col-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
}

.footer-col-list a,
.footer-link-btn {
  display: inline-flex;
  align-items: center;
  min-block-size: 24px;
  color: #52525b;
  font-size: 11.5px;
  font-weight: 500;
  line-height: 1.4;
  background: none;
  border: none;
  padding: 0;
  text-decoration: none;
  text-align: left;
  cursor: pointer;
}

.footer-col-list a:hover,
.footer-link-btn:hover {
  color: #18181b;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.footer-col-list a:focus-visible,
.footer-link-btn:focus-visible {
  outline: 2px solid #0b57d0;
  outline-offset: 2px;
  border-radius: 3px;
}

/* Native Modal Dialog for Optional Gmail Demo */
.demo-dialog {
  width: min(560px, calc(100vw - 24px));
  margin: auto;
  padding: 14px;
  border: 1px solid #d4d4d8;
  border-radius: 12px;
  background: #ffffff;
  color: #18181b;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.22);
}

.demo-dialog:modal {
  overscroll-behavior: contain;
}

.demo-dialog::backdrop {
  background: rgba(24, 24, 27, 0.5);
  overflow: hidden;
  overscroll-behavior: contain;
}

.dialog-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.dialog-title {
  font-size: 15px;
  font-weight: 800;
  color: #18181b;
}

.dialog-close {
  padding: 5px 10px;
  border: 1px solid #d4d4d8;
  border-radius: 6px;
  background: #f4f4f5;
  color: #18181b;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.dialog-close:hover {
  background: #e4e4e7;
}

.video-frame {
  position: relative;
  width: 100%;
  aspect-ratio: 1264 / 720;
  background: #f4f4f5;
  border: 1px solid #e4e4e7;
  border-radius: 8px;
  overflow: hidden;
}

.game-video {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.video-toggle-btn {
  position: absolute;
  right: 8px;
  bottom: 8px;
  z-index: 3;
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.25);
  background: rgba(24, 24, 27, 0.84);
  color: #ffffff;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.video-replay-btn {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 3;
  padding: 7px 16px;
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  background: rgba(24, 24, 27, 0.9);
  color: #ffffff;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

@media (min-width: 440px) {
  .input-row {
    flex-direction: row;
    align-items: flex-start;
  }
}

@media (pointer: coarse) {
  .email-input,
  .btn-submit {
    height: 48px;
  }

  .btn-pill,
  .survey-option {
    min-height: 48px;
  }
}</style>
</head>
<body>
  <main class="container">
    <header class="game-top">
      <a href="/" class="logo-link" aria-label="inboxed.fun">
        <img src="/logo-new.png" alt="inboxed.fun" width="120" height="42" class="logo-img" fetchpriority="high">
      </a>
      <div class="puzzle-subhead">
        <span class="game-brand-name">Percentimate</span>
        <span class="puzzle-meta">#{{PUZZLE_ID}} &middot; {{SHORT_DATE}}</span>
      </div>
    </header>

    <p class="landing-intro">
      Inboxed is a quick game you play right inside your inbox every weekday. Try today’s below and sign up if you like it.
    </p>

    <!-- The Game -->
    <section
      class="demo-game"
      id="demo-game"
      aria-label="Percentimate #{{PUZZLE_ID}}"
      data-puzzle-id="{{PUZZLE_ID}}"
      data-question="{{QUESTION}}"
      data-survey-id="{{SURVEY_ID}}"
      data-survey-question="{{SURVEY_QUESTION}}"
      data-source-label="{{DATA_SOURCE}}"
      data-source-url="{{DATA_SOURCE_URL}}"
    >
      <!-- Step 1: Daily Percentage Estimate -->
      <div id="demo-step1-panel" class="step-panel">
        <h1 id="demo-step1-heading" class="question-heading" tabindex="-1">{{QUESTION}}</h1>

        <form id="demo-guess-form" class="guess-form" autocomplete="off" novalidate>
          <div class="percent-input-row" id="demo-input-row">
            <input
              type="text"
              id="demo-guess-input"
              name="guess"
              class="percent-input"
              inputmode="numeric"
              pattern="[0-9]*"
              maxlength="3"
              placeholder="0"
              autocomplete="off"
              enterkeyhint="go"
              required
              aria-labelledby="demo-step1-heading"
              aria-describedby="demo-step1-error"
            >
            <span class="percent-symbol" aria-hidden="true">%</span>
          </div>

          <p id="demo-step1-error" class="error-banner" role="status" aria-live="polite" hidden></p>

          <button type="submit" id="demo-step1-submit" class="btn-pill">
            Lock in guess
          </button>
        </form>
      </div>

      <!-- Step 2: Crowdsourced Survey Loop -->
      <div id="demo-step2-panel" class="step-panel" hidden>
        <form id="demo-survey-form" class="survey-form" novalidate>
          <p class="step-eyebrow">Quick survey &middot; unlocks your result</p>
          <fieldset class="survey-fieldset">
            <legend id="demo-step2-heading" class="question-heading" tabindex="-1">{{SURVEY_QUESTION}}</legend>
            <div class="survey-options" id="demo-survey-options">
              <label class="survey-option" id="demo-opt-yes">
                <input type="radio" name="surveyAnswer" value="yes" class="survey-radio" required>
                <span class="survey-radio-mark" aria-hidden="true"></span>
                <span class="survey-option-label">Yes</span>
              </label>
              <label class="survey-option" id="demo-opt-no">
                <input type="radio" name="surveyAnswer" value="no" class="survey-radio" required>
                <span class="survey-radio-mark" aria-hidden="true"></span>
                <span class="survey-option-label">No</span>
              </label>
            </div>
          </fieldset>

          <p id="demo-step2-error" class="error-banner" role="status" aria-live="polite" hidden></p>

          <button type="submit" id="demo-step2-submit" class="btn-pill">
            Submit &amp; See Results
          </button>
        </form>
      </div>

      <!-- Step 3: Results Spectrum + Stats -->
      <div id="demo-step3-panel" class="step-panel" hidden>
        <h2 id="demo-step3-heading" class="question-heading" tabindex="-1">{{QUESTION}}</h2>

        <div class="spectrum-wrap" role="group" aria-label="Estimate comparison">
          <div class="spectrum-labels-top">
            <span id="demo-you-label" class="spectrum-label-you" style="left: 50%">You 0%</span>
          </div>
          <div class="spectrum-track-wrap">
            <div class="spectrum-track"></div>
            <div id="demo-delta-bar" class="spectrum-delta" style="left: 0%; width: 0%"></div>
            <div id="demo-dot-you" class="spectrum-dot spectrum-dot-you" style="left: 50%"></div>
            <div id="demo-dot-real" class="spectrum-dot spectrum-dot-real" style="left: 50%"></div>
          </div>
          <div class="spectrum-labels-bottom">
            <span id="demo-real-label" class="spectrum-label-real" style="left: 50%">Real 0%</span>
          </div>
        </div>

        <div class="stats-grid">
          <div class="stat-col">
            <span class="stat-label">Points</span>
            <span class="stat-value" id="demo-stat-points">0 pts</span>
          </div>
          <div class="stat-col">
            <span class="stat-label">Off by</span>
            <span class="stat-value" id="demo-stat-offby">0%</span>
          </div>
          <div class="stat-col">
            <span class="stat-label">Streak</span>
            <span class="stat-value" id="demo-stat-streak">1 day</span>
          </div>
        </div>

        <p class="visually-hidden" id="demo-result-sr" role="status" aria-live="polite"></p>
      </div>
    </section>

    <hr class="section-divider">

    <!-- State 1: Ghost Leaderboard + How to Play (shown while playing, matching the email game) -->
    <section class="how-to-play" id="how-to-play-section" {{HOW_TO_PLAY_HIDDEN}} aria-label="Leaderboard preview and how to play">
      <div class="ghost-leaderboard" aria-hidden="true">
        <div class="lb-head">
          <h2 class="leaderboard-heading">Today's Leaderboard</h2>
        </div>
        <div class="lb-tabs lb-tabs-ghost">
          <span class="lb-tab-ghost lb-tab-ghost-active">Global</span>
          <span class="lb-tab-ghost">Domain</span>
        </div>
        <div class="lb-rows">
          <div class="lb-row-ghost"><div class="lb-row-left"><span class="lb-rank-ghost">1</span><span class="skeleton-pill sk-w-lg"></span></div><span class="skeleton-pill sk-score"></span></div>
          <div class="lb-row-ghost"><div class="lb-row-left"><span class="lb-rank-ghost">2</span><span class="skeleton-pill sk-w-md"></span></div><span class="skeleton-pill sk-score"></span></div>
          <div class="lb-row-ghost"><div class="lb-row-left"><span class="lb-rank-ghost">3</span><span class="skeleton-pill sk-w-sm"></span></div><span class="skeleton-pill sk-score"></span></div>
          <div class="lb-row-ghost"><div class="lb-row-left"><span class="lb-rank-ghost">4</span><span class="skeleton-pill sk-w-lg"></span></div><span class="skeleton-pill sk-score"></span></div>
          <div class="lb-row-ghost"><div class="lb-row-left"><span class="lb-rank-ghost">5</span><span class="skeleton-pill sk-w-md"></span></div><span class="skeleton-pill sk-score"></span></div>
          <div class="lb-row-ghost"><div class="lb-row-left"><span class="lb-rank-ghost">&ndash;</span><span class="lb-you-ghost">You</span></div><span class="skeleton-pill sk-w-xs"></span></div>
        </div>
      </div>

      <div class="how-to-play-card" aria-labelledby="how-to-play-heading">
        <h2 id="how-to-play-heading" class="section-title">How to Play</h2>
        <div class="how-to-play-list">
          <div class="how-to-play-item">
            <span class="how-to-play-bullet" aria-hidden="true">1</span>
            <span><strong>Estimate the percentage</strong> between 0% and 100% — closer guesses earn up to 100 points.</span>
          </div>
          <div class="how-to-play-item">
            <span class="how-to-play-bullet" aria-hidden="true">2</span>
            <span><strong>Answer one Yes/No survey</strong> for future players (prompts unlock once 100 responses are collected).</span>
          </div>
          <div class="how-to-play-item">
            <span class="how-to-play-bullet" aria-hidden="true">3</span>
            <span><strong>See the real stat</strong> on the spectrum and compare scores on Global or coworker @domain leaderboards.</span>
          </div>
        </div>
      </div>

      <div class="quick-subscribe-bar">
        <span class="quick-subscribe-copy">New question every weekday at 9am PT in your inbox.</span>
        <button type="button" class="inline-cta-link" id="quick-subscribe-btn">Get daily emails &rarr;</button>
      </div>
    </section>

    <!-- State 2: Subscribe CTA + Leaderboard Tease (revealed on finish, or via explicit signup link) -->
    <section class="postgame-section" id="postgame-section" {{SUBSCRIBE_HIDDEN}} aria-label="Subscription and leaderboard">
      <div class="subscribe-block">
        <div class="subscribe-wrap" id="signup-container">
          {{STATUS_CONTENT}}
        </div>

        <p class="client-note">
          Use a work or school email to auto-join your <strong>@domain</strong> leaderboard, or Gmail for global.
          Interactive play works in Gmail &amp; Yahoo Mail (not Apple Mail or Outlook yet &middot;
          <a href="https://amp.dev/support/faq/email-support/" target="_blank" rel="noopener noreferrer">supported clients</a>) &middot;
          <button type="button" class="inline-link-btn" command="show-modal" commandfor="gmail-demo-dialog">See how it looks in Gmail</button>
        </p>
      </div>

      <div class="leaderboard-tease" id="leaderboard-tease" hidden>
        <div class="lb-head">
          <h2 class="leaderboard-heading">Today's Leaderboard</h2>
          <span class="lb-lock-label">Sign up to join</span>
        </div>
        <div class="lb-tabs lb-tabs-demo" aria-hidden="true">
          <span class="lb-tab active">Global</span>
          <span class="lb-tab">Domain</span>
        </div>
        <p class="lb-rank-callout" id="lb-rank-callout">
          Sign up to get your score on the global leaderboard (or compete with coworkers at your @domain).
        </p>

        <div class="lb-board" id="lb-board">
          <div class="lb-rows lb-rows-blurred" id="lb-rows-blurred" aria-hidden="true">
            <div class="lb-row">
              <div class="lb-row-left">
                <span class="lb-rank">1</span>
                <span class="lb-name">maya@acme.co</span>
              </div>
              <span class="lb-score">98 pts</span>
            </div>
            <div class="lb-row">
              <div class="lb-row-left">
                <span class="lb-rank">2</span>
                <span class="lb-name">Anonymous User</span>
              </div>
              <span class="lb-score">95 pts</span>
            </div>
            <div class="lb-row">
              <div class="lb-row-left">
                <span class="lb-rank">3</span>
                <span class="lb-name">alex@studio.io</span>
              </div>
              <span class="lb-score">91 pts</span>
            </div>
          </div>

          <div class="lb-row current-player" id="lb-row-you" hidden>
            <div class="lb-row-left">
              <span class="lb-rank" id="lb-you-rank">&ndash;</span>
              <span class="lb-name">You <span class="lb-unranked-tag">(unranked)</span></span>
            </div>
            <span class="lb-score" id="lb-you-score">0 pts</span>
          </div>
        </div>
      </div>
    </section>

    <section class="news-ticker-container" aria-label="Latest update">
      <div class="news-ticker-box">
        <div class="news-ticker-content">
          <span class="news-ticker-label">Update</span>
          <span class="news-ticker-text">{{UPDATE_TEASER}}</span>
        </div>
        <a href="/updates" class="news-ticker-link">Read more</a>
      </div>
    </section>

    <footer class="footer-text">
      <div class="footer-col">
        <h2 class="footer-col-title">Inboxed</h2>
        <ul class="footer-col-list" role="list">
          <li><button type="button" class="footer-link-btn" id="footer-subscribe-btn">Get daily emails</button></li>
          <li><button type="button" class="footer-link-btn" command="show-modal" commandfor="gmail-demo-dialog">See in Gmail</button></li>
        </ul>
      </div>
      <div class="footer-col">
        <h2 class="footer-col-title">Resources</h2>
        <ul class="footer-col-list" role="list">
          <li><a href="https://amp.dev/support/faq/email-support/" target="_blank" rel="noopener noreferrer">Supported Clients</a></li>
          <li><a href="/updates">Updates</a></li>
          <li><a href="/privacy">Privacy Policy</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h2 class="footer-col-title">Feedback</h2>
        <ul class="footer-col-list" role="list">
          <li><a href="https://forms.gle/o3rAMb56i7cL1T1n8" target="_blank" rel="noopener noreferrer">Give Feedback</a></li>
          <li><a href="https://forms.gle/YoPVkYgR7cHwFUAP9" target="_blank" rel="noopener noreferrer">Suggest a Game</a></li>
        </ul>
      </div>
    </footer>

    <p id="demo-source-caption" class="data-source-note">{{DATA_SOURCE_HTML}}</p>
  </main>

  <!-- Native Modal Dialog for Optional Gmail Demo Clip -->
  <dialog id="gmail-demo-dialog" class="demo-dialog" closedby="any" aria-labelledby="gmail-demo-title">
    <div class="dialog-head">
      <h1 id="gmail-demo-title" class="dialog-title">Playing inside Gmail</h1>
      <form method="dialog">
        <button class="dialog-close" autofocus aria-label="Close">Close</button>
      </form>
    </div>
    <div class="video-frame">
      <video id="demo-video" class="game-video" muted playsinline preload="metadata">
        <source src="/demo-4.mp4" type="video/mp4">
        <source src="/demo.mp4" type="video/mp4">
        Your browser does not support the video tag.
      </video>
      <button type="button" id="video-replay-btn" class="video-replay-btn" hidden>
        <span aria-hidden="true">↻</span> Replay
      </button>
      <button type="button" id="video-toggle-btn" class="video-toggle-btn">
        Play
      </button>
    </div>
  </dialog>

  <script>
    (() => {
      // ------------------------------------------------------------------
      // 1. Accessible :user-invalid ARIA sync + older browser fallback
      // ------------------------------------------------------------------
      const linkError = (el, shown) => {
        const errorId = el.dataset.error;
        if (!errorId) return;
        const ids = (el.getAttribute('aria-describedby') || '')
          .split(/\\s+/)
          .filter((id) => id && id !== errorId);
        if (shown) ids.push(errorId);
        if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
        else el.removeAttribute('aria-describedby');
      };

      const announcer = document.createElement('div');
      announcer.setAttribute('aria-live', 'polite');
      announcer.classList.add('visually-hidden');
      document.body.append(announcer);
      let announceTimer;
      let announcedField;

      const spokenText = (node) => {
        const copy = node.cloneNode(true);
        copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
        copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => {
          n.replaceWith(\`\${n.getAttribute('aria-label')}: \`);
        });
        return copy.textContent.replace(/\\s+/g, ' ').trim();
      };

      const announceError = (el) => {
        const error = document.getElementById(el.dataset.error);
        if (!error) return;
        const label = el.labels?.[0] ? \`\${spokenText(el.labels[0])}: \` : '';
        clearTimeout(announceTimer);
        announcer.textContent = '';
        announcedField = el;
        announceTimer = setTimeout(() => {
          announcer.textContent = label + spokenText(error);
        }, 500);
      };

      const supportsUserInvalid = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('selector(:user-invalid)');
      const dirtyState = new WeakMap();
      const flagged = new WeakSet();
      const announced = new WeakSet();

      const syncAria = (el, shouldAnnounce = false) => {
        if (!el || !el.matches?.('input[data-error]')) return;
        let isInvalid = false;
        if (supportsUserInvalid) {
          isInvalid = el.matches(':user-invalid');
        } else {
          const st = dirtyState.get(el);
          isInvalid = Boolean(st && st.hasBlurred && st.hasInteracted && !el.validity.valid);
          el.classList.toggle('user-invalid-fallback', isInvalid);
          el.classList.toggle('user-valid-fallback', Boolean(st && st.hasBlurred && st.hasInteracted && el.validity.valid));
        }

        if (isInvalid) {
          if (shouldAnnounce && !announced.has(el)) {
            announceError(el);
            announced.add(el);
          }
          el.setAttribute('aria-invalid', 'true');
          linkError(el, true);
          flagged.add(el);
        } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
          el.setAttribute('aria-invalid', 'false');
          linkError(el, false);
          flagged.delete(el);
          announced.delete(el);
          if (announcedField === el) {
            clearTimeout(announceTimer);
            announcer.textContent = '';
          }
        }
      };

      document.querySelectorAll('input[data-error]').forEach((el) => syncAria(el));

      document.addEventListener('blur', (e) => {
        const el = e.target;
        if (!el?.matches?.('input[data-error]')) return;
        if (!supportsUserInvalid) {
          const st = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
          st.hasBlurred = true;
          dirtyState.set(el, st);
        }
        syncAria(el, true);
      }, true);

      document.addEventListener('input', (e) => {
        const el = e.target;
        if (!el?.matches?.('input[data-error]')) return;
        if (!supportsUserInvalid) {
          const st = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
          st.hasInteracted = true;
          dirtyState.set(el, st);
        }
        syncAria(el);
      });

      document.addEventListener('invalid', (e) => {
        const el = e.target;
        if (!el?.matches?.('input[data-error]')) return;
        if (!supportsUserInvalid) {
          dirtyState.set(el, { hasInteracted: true, hasBlurred: true });
        }
        announced.add(el);
        syncAria(el);
      }, true);

      // ------------------------------------------------------------------
      // 2. Email Signup Form Submission + Early Reveal Shortcut
      // ------------------------------------------------------------------
      const postgameSection = document.getElementById('postgame-section');
      const howToPlaySection = document.getElementById('how-to-play-section');
      const footerSubBtn = document.getElementById('footer-subscribe-btn');
      const quickSubBtn = document.getElementById('quick-subscribe-btn');

      const revealSubscribeForm = () => {
        if (!postgameSection) return;
        postgameSection.hidden = false;
        const emailEl = document.getElementById('email-input');
        postgameSection.scrollIntoView({
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
          block: 'nearest',
        });
        emailEl?.focus({ preventScroll: true });
      };

      footerSubBtn?.addEventListener('click', revealSubscribeForm);
      quickSubBtn?.addEventListener('click', revealSubscribeForm);

      const signupForm = document.getElementById('signup-form');
      if (signupForm) {
        const emailInput = document.getElementById('email-input');
        const submitBtn = document.getElementById('submit-btn');
        const statusMsg = document.getElementById('status-msg');
        const signupContainer = document.getElementById('signup-container');

        signupForm.addEventListener('submit', async (e) => {
          e.preventDefault();
          const email = emailInput.value.trim();
          if (!email || !email.includes('@') || !emailInput.validity.valid) {
            emailInput.focus();
            syncAria(emailInput, true);
            return;
          }

          submitBtn.disabled = true;
          submitBtn.textContent = 'Sending...';
          statusMsg.hidden = true;

          try {
            const res = await fetch('/api/subscribe', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ email })
            });
            const data = await res.json();
            if (data.success) {
              const card = document.createElement('div');
              card.className = 'success-card';
              card.setAttribute('role', 'status');
              card.setAttribute('aria-live', 'polite');

              const title = document.createElement('h2');
              title.className = 'success-title';
              title.textContent = 'Check your email';

              const desc = document.createElement('p');
              desc.className = 'success-desc';
              desc.append('We sent a confirmation link to ');
              const strong = document.createElement('strong');
              strong.textContent = email;
              desc.append(strong, '. Click it to get weekday puzzles and join the leaderboard.');

              card.append(title, desc);
              signupContainer.replaceChildren(card);
            } else {
              statusMsg.textContent = data.message || 'Could not subscribe. Please try again.';
              statusMsg.className = 'status-msg status-error';
              statusMsg.hidden = false;
              submitBtn.disabled = false;
              submitBtn.textContent = 'Subscribe';
            }
          } catch {
            statusMsg.textContent = 'Something went wrong. Check your connection and try again.';
            statusMsg.className = 'status-msg status-error';
            statusMsg.hidden = false;
            submitBtn.disabled = false;
            submitBtn.textContent = 'Subscribe';
          }
        });
      }

      // ------------------------------------------------------------------
      // 3. Playable Percentimate Daily Demo + Post-Game Leaderboard Tease
      // ------------------------------------------------------------------
      const demoGame = document.getElementById('demo-game');
      if (demoGame) {
        const puzzleId = demoGame.dataset.puzzleId || '';
        const initialSourceLabel = demoGame.dataset.sourceLabel || '';
        const initialSourceUrl = demoGame.dataset.sourceUrl || '';

        const step1Panel = document.getElementById('demo-step1-panel');
        const step2Panel = document.getElementById('demo-step2-panel');
        const step3Panel = document.getElementById('demo-step3-panel');

        const step1Form = document.getElementById('demo-guess-form');
        const guessInput = document.getElementById('demo-guess-input');
        const inputRow = document.getElementById('demo-input-row');
        const step1ErrorEl = document.getElementById('demo-step1-error');
        const step1SubmitBtn = document.getElementById('demo-step1-submit');

        const step2Heading = document.getElementById('demo-step2-heading');
        const surveyForm = document.getElementById('demo-survey-form');
        const surveyRadios = Array.from(document.querySelectorAll('#demo-survey-options input[name="surveyAnswer"]'));
        const step2ErrorEl = document.getElementById('demo-step2-error');
        const step2SubmitBtn = document.getElementById('demo-step2-submit');

        const step3Heading = document.getElementById('demo-step3-heading');
        const youLabelEl = document.getElementById('demo-you-label');
        const realLabelEl = document.getElementById('demo-real-label');
        const dotYouEl = document.getElementById('demo-dot-you');
        const dotRealEl = document.getElementById('demo-dot-real');
        const deltaBarEl = document.getElementById('demo-delta-bar');
        const statPointsEl = document.getElementById('demo-stat-points');
        const statOffByEl = document.getElementById('demo-stat-offby');
        const statStreakEl = document.getElementById('demo-stat-streak');
        const resultSrEl = document.getElementById('demo-result-sr');
        const sourceCaptionEl = document.getElementById('demo-source-caption');

        const lbTeaseEl = document.getElementById('leaderboard-tease');
        const lbCalloutEl = document.getElementById('lb-rank-callout');
        const lbBlurredEl = document.getElementById('lb-rows-blurred');
        const lbYouRowEl = document.getElementById('lb-row-you');
        const lbYouRankEl = document.getElementById('lb-you-rank');
        const lbYouScoreEl = document.getElementById('lb-you-score');

        const state = {
          guess: null,
          busy: false,
          finished: false,
        };

        const parseEstimate = (rawValue) => {
          const clean = String(rawValue ?? '').replace(/[^0-9]/g, '');
          if (!clean) return null;
          const n = Number(clean);
          if (!Number.isInteger(n) || n < 0 || n > 100) return null;
          return n;
        };

        const syncStep1Cta = () => {
          const digitsOnly = guessInput.value.replace(/[^0-9]/g, '').slice(0, 3);
          if (guessInput.value !== digitsOnly) {
            guessInput.value = digitsOnly;
          }
          const parsed = parseEstimate(digitsOnly);
          step1SubmitBtn.textContent = parsed !== null ? \`Lock in \${parsed}%\` : 'Lock in guess';
          if (digitsOnly === '' || parsed !== null) {
            guessInput.classList.remove('invalid-pulse');
            step1ErrorEl.hidden = true;
            step1ErrorEl.textContent = '';
          }
        };

        const showStep1Error = (msg) => {
          step1ErrorEl.textContent = msg;
          step1ErrorEl.hidden = false;
          guessInput.classList.add('invalid-pulse');
          inputRow.classList.remove('shake');
          void inputRow.offsetWidth;
          inputRow.classList.add('shake');
          guessInput.focus();
        };

        const showStep2Error = (msg) => {
          step2ErrorEl.textContent = msg;
          step2ErrorEl.hidden = false;
        };

        const clampLabelPos = (pct) => Math.max(12, Math.min(88, pct));

        const renderSourceCaption = (label, url) => {
          if (!sourceCaptionEl) return;
          const cleanLabel = label || '';
          const cleanUrl = url && /^https:\\/\\//i.test(url) ? url : '';
          if (cleanUrl) {
            const link = document.createElement('a');
            link.className = 'data-source-link';
            link.href = cleanUrl;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.textContent = cleanLabel;
            sourceCaptionEl.replaceChildren(link);
          } else {
            sourceCaptionEl.textContent = cleanLabel;
          }
        };

        const revealPostgameCta = async (score) => {
          if (howToPlaySection) howToPlaySection.hidden = true;
          if (postgameSection) postgameSection.hidden = false;
          if (lbTeaseEl) lbTeaseEl.hidden = false;

          const hasScore = typeof score === 'number' && Number.isFinite(score);
          if (hasScore && lbYouRowEl && lbYouScoreEl) {
            lbYouRowEl.hidden = false;
            lbYouScoreEl.textContent = \`\${score} pts\`;
          }

          const signupHeading = document.getElementById('signup-heading');
          if (signupHeading) {
            signupHeading.textContent = hasScore
              ? 'Join the leaderboard & play tomorrow in your inbox'
              : 'Get tomorrow’s Percentimate right inside your inbox';
          }

          try {
            const q = new URLSearchParams({ puzzleId });
            if (hasScore) q.set('score', String(score));
            const res = await fetch(\`/api/demo/leaderboard?\${q.toString()}\`);
            const lb = await res.json();

            if (lb && Array.isArray(lb.previewRows) && lb.previewRows.length > 0 && lbBlurredEl) {
              lbBlurredEl.replaceChildren();
              lb.previewRows.forEach((row) => {
                const div = document.createElement('div');
                div.className = 'lb-row';
                const left = document.createElement('div');
                left.className = 'lb-row-left';
                const rSpan = document.createElement('span');
                rSpan.className = 'lb-rank';
                rSpan.textContent = String(row.rank);
                const nSpan = document.createElement('span');
                nSpan.className = 'lb-name';
                nSpan.textContent = row.maskedName;
                left.append(rSpan, nSpan);
                const sSpan = document.createElement('span');
                sSpan.className = 'lb-score';
                sSpan.textContent = \`\${row.score} pts\`;
                div.append(left, sSpan);
                lbBlurredEl.append(div);
              });
            }

            if (hasScore && lbCalloutEl) {
              if (lb && lb.playerCount > 0 && lb.wouldRank) {
                if (lbYouRankEl) lbYouRankEl.textContent = \`#\${lb.wouldRank}?\`;
                lbCalloutEl.textContent = \`Your \${score} pts would rank #\${lb.wouldRank} out of \${lb.playerCount + 1} players today. Sign up to compete on the global or your @domain leaderboard.\`;
              } else {
                if (lbYouRankEl) lbYouRankEl.textContent = '–';
                lbCalloutEl.textContent = \`Subscribe to lock in your spot on tomorrow's global or coworker @domain leaderboard.\`;
              }
            } else if (!hasScore && lbCalloutEl) {
              lbCalloutEl.textContent = \`Subscribe to compete on the daily global or coworker @domain leaderboard.\`;
            }
          } catch {
            // Keep default teaser copy if fetch fails
          }
        };

        guessInput.addEventListener('input', syncStep1Cta);
        guessInput.addEventListener('blur', () => {
          const val = guessInput.value.trim();
          if (val !== '' && parseEstimate(val) === null) {
            showStep1Error('Enter a whole percentage between 0 and 100.');
          }
        });

        step1Form.addEventListener('submit', async (e) => {
          e.preventDefault();
          if (state.busy || state.finished) return;

          const parsed = parseEstimate(guessInput.value);
          if (parsed === null) {
            showStep1Error('Please enter a whole percentage between 0 and 100.');
            return;
          }

          state.busy = true;
          step1SubmitBtn.disabled = true;
          step1SubmitBtn.textContent = 'Locking in...';
          step1ErrorEl.hidden = true;

          try {
            const res = await fetch('/api/demo/guess', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ puzzleId, guess: parsed }),
            });
            const data = await res.json();
            if (!data.ok) {
              showStep1Error(data.message || 'Please enter a whole percentage between 0 and 100.');
              return;
            }

            state.guess = data.guess;
            if (step2Heading && data.surveyQuestion) {
              step2Heading.textContent = data.surveyQuestion;
            }
            if (data.surveySourceLabel) {
              renderSourceCaption(data.surveySourceLabel, '');
            }

            step1Panel.hidden = true;
            step2Panel.hidden = false;
            step2Heading?.focus();
          } catch {
            showStep1Error('Could not lock in your guess right now. Please try again.');
          } finally {
            state.busy = false;
            step1SubmitBtn.disabled = false;
            syncStep1Cta();
          }
        });

        surveyRadios.forEach((radio) => {
          radio.addEventListener('change', () => {
            surveyRadios.forEach((r) => {
              r.closest('.survey-option')?.classList.toggle('selected', r.checked);
            });
            step2ErrorEl.hidden = true;
            step2ErrorEl.textContent = '';
          });
        });

        surveyForm.addEventListener('submit', async (e) => {
          e.preventDefault();
          if (state.busy || state.finished) return;

          const selected = surveyRadios.find((r) => r.checked);
          if (!selected) {
            showStep2Error('Please choose Yes or No to see your results.');
            surveyRadios[0]?.focus();
            return;
          }

          state.busy = true;
          step2SubmitBtn.disabled = true;
          step2SubmitBtn.textContent = 'Submitting...';
          step2ErrorEl.hidden = true;

          try {
            const res = await fetch('/api/demo/survey', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                puzzleId,
                guess: state.guess,
                surveyAnswer: selected.value,
              }),
            });
            const data = await res.json();
            if (!data.ok) {
              showStep2Error(data.message || 'Could not compute results. Please try again.');
              return;
            }

            state.finished = true;
            const guess = Number(data.guess);
            const actual = Number(data.actualPercent);
            const points = Number(data.points);
            const offBy = Number(data.offBy);

            if (step3Heading && data.question) {
              step3Heading.textContent = data.question;
            }

            youLabelEl.textContent = \`You \${guess}%\`;
            youLabelEl.style.left = \`\${clampLabelPos(guess)}%\`;
            realLabelEl.textContent = \`Real \${actual}%\`;
            realLabelEl.style.left = \`\${clampLabelPos(actual)}%\`;

            dotYouEl.style.left = \`\${guess}%\`;
            dotRealEl.style.left = \`\${actual}%\`;
            deltaBarEl.style.left = \`\${Math.min(guess, actual)}%\`;
            deltaBarEl.style.width = \`\${Math.abs(guess - actual)}%\`;

            statPointsEl.textContent = \`\${points} pts\`;
            statOffByEl.textContent = \`\${offBy}%\`;
            statStreakEl.textContent = data.streakLabel || '1 day';

            renderSourceCaption(
              data.sourceLabel || initialSourceLabel,
              data.sourceUrl !== undefined ? data.sourceUrl : initialSourceUrl
            );

            step2Panel.hidden = true;
            step3Panel.hidden = false;
            step3Heading?.focus();
            if (resultSrEl) {
              resultSrEl.textContent = \`You guessed \${guess} percent. Real answer is \${actual} percent. You scored \${points} points, off by \${offBy} percent.\`;
            }

            revealPostgameCta(points);
          } catch {
            showStep2Error('Could not submit your answer right now. Please try again.');
          } finally {
            state.busy = false;
            step2SubmitBtn.disabled = false;
            step2SubmitBtn.textContent = 'Submit & See Results';
          }
        });

        syncStep1Cta();
      }

      // ------------------------------------------------------------------
      // 4. Native Modal Dialog (Optional Gmail Video Demo) + Fallbacks
      // ------------------------------------------------------------------
      const demoDialog = document.getElementById('gmail-demo-dialog');
      const demoVideo = document.getElementById('demo-video');
      const toggleBtn = document.getElementById('video-toggle-btn');
      const replayBtn = document.getElementById('video-replay-btn');

      if (!('commandForElement' in HTMLButtonElement.prototype)) {
        document.addEventListener('click', (e) => {
          const btn = e.target.closest('button[command="show-modal"]');
          if (!btn) return;
          const target = document.getElementById(btn.getAttribute('commandfor'));
          if (target && typeof target.showModal === 'function') {
            target.showModal();
          }
        });
      }

      if (demoDialog && !('closedBy' in HTMLDialogElement.prototype)) {
        const outside = (e, dialog) => {
          const r = dialog.getBoundingClientRect();
          return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        };
        let pressedOutside = false;
        demoDialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, demoDialog); });
        demoDialog.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e, demoDialog)) demoDialog.close(); });
      }

      if (demoDialog && demoVideo && toggleBtn && replayBtn) {
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const syncVideoControls = () => {
          const isPlaying = !demoVideo.paused && !demoVideo.ended;
          toggleBtn.textContent = isPlaying ? 'Pause' : 'Play';
          replayBtn.hidden = !demoVideo.ended;
        };

        const startFromZero = () => {
          replayBtn.hidden = true;
          demoVideo.currentTime = 0;
          demoVideo.play().catch(() => {});
        };

        // Start playback when dialog opens (unless reduced motion)
        const dialogObserver = new MutationObserver(() => {
          if (demoDialog.open && !prefersReduced) {
            startFromZero();
          }
        });
        dialogObserver.observe(demoDialog, { attributes: true, attributeFilter: ['open'] });

        demoDialog.addEventListener('close', () => {
          demoDialog.returnValue = '';
          demoVideo.pause();
          syncVideoControls();
        });

        toggleBtn.addEventListener('click', () => {
          if (demoVideo.ended) {
            startFromZero();
            return;
          }
          if (demoVideo.paused) demoVideo.play().catch(() => {});
          else demoVideo.pause();
        });

        replayBtn.addEventListener('click', startFromZero);
        demoVideo.addEventListener('play', syncVideoControls);
        demoVideo.addEventListener('pause', syncVideoControls);
        demoVideo.addEventListener('ended', () => {
          demoVideo.pause();
          syncVideoControls();
        });
        syncVideoControls();
      }
    })();
  </script>
</body>
</html>
`;

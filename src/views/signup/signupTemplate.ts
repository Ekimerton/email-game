export const SIGNUP_CSS = `*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: "Helvetica Neue", Helvetica, Arial, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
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

[hidden] {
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

/* Minimal Game Header */
.game-top {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  text-align: center;
  margin-bottom: 20px;
}

.logo-link {
  display: inline-block;
}

.logo-img {
  width: 164px;
  height: auto;
  margin: 0 auto;
}

.puzzle-subhead {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  font-weight: 600;
  color: #71717a;
}

/* Game Area (matches real Inboxed email) */
.demo-game {
  margin-bottom: 20px;
}

.clue-wrap {
  position: relative;
  padding-bottom: 12px;
  margin-bottom: 12px;
}

.definitions-section {
  border: 3px double #d4d4d8;
  border-radius: 12px;
  padding: 22px 16px 26px;
  min-height: 108px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  background: #ffffff;
}

.clue-text {
  font-size: 16.5px;
  font-weight: 500;
  color: #09090b;
  line-height: 1.42;
}

.clue-locked-hint {
  font-size: 12.5px;
  color: #71717a;
}

.clue-tabs-bar {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: #ffffff;
  padding: 0 10px;
  border-radius: 999px;
}

.clue-tab-btn {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: none;
  background: #f4f4f5;
  color: #a1a1aa;
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.12s ease, color 0.12s ease;
}

.clue-tab-btn.unlocked {
  background: #f4f4f5;
  color: #18181b;
}

.clue-tab-btn.active {
  background: #fcd34d;
  color: #000000;
}

.clue-tab-btn.locked.active {
  background: #d4d4d8;
  color: #3f3f46;
}

.clue-tab-btn:focus-visible {
  outline: 2px solid #18181b;
  outline-offset: 2px;
}

.message-banner {
  font-size: 12.5px;
  font-weight: 500;
  text-align: center;
  color: #52525b;
  margin-bottom: 10px;
  min-height: 18px;
}

.message-banner[data-tone="synonym"] {
  color: #92400e;
  font-weight: 600;
}

.message-banner[data-tone="warn"] {
  color: #b91c1c;
  font-weight: 600;
}

.message-banner[data-tone="hint"] {
  color: #1e40af;
  font-weight: 600;
}

.guess-form {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.tiles-wrap {
  position: relative;
  width: 100%;
  display: flex;
  justify-content: center;
  cursor: text;
}

.mask-grid {
  display: flex;
  justify-content: center;
  gap: 5px;
  width: 100%;
}

.mask-tile {
  flex: 0 1 42px;
  min-width: 32px;
  max-width: 44px;
  aspect-ratio: 1;
  border-radius: 6px;
  background: #ffffff;
  border: 2px solid #d4d4d8;
  font-family: ui-monospace, SFMono-Regular, "Roboto Mono", Menlo, Monaco, Consolas, monospace;
  font-size: 20px;
  font-weight: 800;
  color: #18181b;
  text-transform: uppercase;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  user-select: none;
}

.mask-tile.tile-revealed {
  border-color: #a1a1aa;
  color: #71717a;
}

.mask-tile.tile-typed {
  border-color: #000000;
  color: #000000;
}

.mask-tile.tile-cursor {
  border-color: #3b82f6;
}

.hidden-guess-input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0.001;
  border: none;
  background: transparent;
  color: transparent;
  caret-color: transparent;
  font-size: 16px; /* Prevents iOS Safari auto-zoom */
  cursor: text;
}

@media (prefers-reduced-motion: no-preference) {
  .tiles-wrap.shake {
    animation: tile-shake 0.25s ease;
  }

  @keyframes tile-shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-4px); }
    55% { transform: translateX(4px); }
    80% { transform: translateX(-2px); }
  }
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 8px;
}

.btn {
  border: none;
  border-radius: 8px;
  padding: 8px 18px;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.12s ease;
}

.btn-primary {
  background: #fcd34d;
  color: #000000;
}

.btn-primary:hover {
  background: #fbbf24;
}

.btn-hint {
  background: #e4e4e7;
  color: #27272a;
}

.btn-hint:hover {
  background: #d4d4d8;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn:focus-visible {
  outline: 2px solid #18181b;
  outline-offset: 2px;
}

.guesses-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  margin-top: 12px;
}

.guess-chip {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 4px;
  background: #f4f4f5;
  color: #52525b;
}

.guess-chip-syn {
  background: #fef3c7;
  color: #92400e;
}

.reveal-bar {
  text-align: center;
  margin-top: 10px;
}

.reveal-link {
  background: none;
  border: none;
  padding: 2px 4px;
  font-size: 11.5px;
  font-weight: 600;
  color: #71717a;
  text-decoration: underline;
  text-underline-offset: 2px;
  cursor: pointer;
}

.reveal-link:hover {
  color: #18181b;
}

/* Win & Reveal States */
.win-state {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.win-score-card {
  position: relative;
  overflow: hidden;
  border: 3px double #d4d4d8;
  border-radius: 12px;
  background: #ffffff;
  padding: 22px 16px;
  text-align: center;
}

.win-star {
  position: absolute;
  line-height: 1;
  opacity: 0.85;
  pointer-events: none;
}

.win-star-1 { top: -8px; left: 8px; font-size: 26px; transform: rotate(-16deg); }
.win-star-2 { top: 14px; right: 14px; font-size: 20px; transform: rotate(16deg); }
.win-star-3 { bottom: -6px; left: 16px; font-size: 22px; transform: rotate(12deg); }
.win-star-4 { bottom: -6px; right: 12px; font-size: 24px; transform: rotate(-16deg); }
.win-star-5 { top: 50%; left: -8px; font-size: 18px; transform: translateY(-50%); }
.win-star-6 { top: 48%; right: -6px; font-size: 18px; transform: translateY(-50%); }

.win-congrats-title {
  position: relative;
  z-index: 1;
  font-size: 23px;
  font-weight: 900;
  color: #09090b;
  margin-bottom: 8px;
}

.win-score-pill {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  background: #fcd34d;
  color: #000000;
  padding: 5px 16px;
  border-radius: 999px;
  margin-bottom: 8px;
}

.win-score-number {
  font-size: 24px;
  font-weight: 900;
  line-height: 1.1;
}

.win-score-unit {
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
}

.win-score-sub {
  position: relative;
  z-index: 1;
  font-size: 13px;
  color: #52525b;
}

.share-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.share-card-text {
  flex: 1 1 auto;
  min-width: 0;
  padding: 7px 10px;
  background: #ffffff;
  border: 1px solid #d4d4d8;
  border-radius: 8px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11.5px;
  font-weight: 600;
  color: #18181b;
}

.copy-wrap {
  position: relative;
  flex-shrink: 0;
}

.copy-btn {
  min-inline-size: 56px;
  min-block-size: 32px;
  padding: 6px 12px;
  border: 1px solid #d4d4d8;
  border-radius: 8px;
  background: #f4f4f5;
  color: #18181b;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.copy-btn:hover {
  background: #e4e4e7;
}

.copy-btn[data-copied] {
  background: #dcfce7;
  border-color: #86efac;
  color: #14532d;
}

.copy-btn[data-failed] {
  background: #fef2f2;
  border-color: #fecaca;
  color: #991b1b;
}

.copy-tip {
  position: absolute;
  inset-block-end: calc(100% + 5px);
  inset-inline-end: 0;
  padding: 2px 7px;
  border-radius: 5px;
  background: #18181b;
  color: #ffffff;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.15s ease;
}

.copy-btn:is([data-copied], [data-failed]) + .copy-tip {
  opacity: 1;
}

.reveal-state {
  border: 1px solid #e4e4e7;
  border-radius: 10px;
  padding: 14px 16px;
  text-align: left;
}

.reveal-label {
  font-size: 14px;
  margin-bottom: 8px;
}

.reveal-defs {
  padding-left: 18px;
  font-size: 13px;
  color: #52525b;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

/* Section Divider */
.section-divider {
  border: none;
  border-top: 1px solid #e4e4e7;
  margin: 0 0 18px;
}

.section-title {
  font-size: 13px;
  font-weight: 800;
  color: #18181b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* State 1: How to Play (matches real Inboxed email) */
.how-to-play .section-title {
  text-align: center;
  margin-bottom: 12px;
}

.how-to-play-list {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.how-to-play-item {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  font-size: 12.5px;
  line-height: 1.4;
  color: #52525b;
}

.how-to-play-item strong {
  color: #18181b;
  font-weight: 700;
}

.how-to-play-bullet {
  width: 19px;
  height: 19px;
  min-width: 19px;
  border-radius: 50%;
  background: #fcd34d;
  color: #000000;
  font-size: 11px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-top: 1px;
}

/* State 2: Post-Game Leaderboard Tease + Subscribe CTA */
.postgame-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.leaderboard-tease {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.lb-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.lb-lock-pill {
  font-size: 11px;
  font-weight: 700;
  color: #18181b;
  background: #bfdbfe;
  padding: 2px 8px;
  border-radius: 999px;
}

.lb-rank-callout {
  font-size: 13px;
  color: #3f3f46;
  line-height: 1.45;
}

.lb-board {
  border: 1px solid #e4e4e7;
  border-radius: 10px;
  padding: 8px;
  background: #fafafa;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.lb-rows-blurred {
  display: flex;
  flex-direction: column;
  gap: 4px;
  filter: blur(4px);
  opacity: 0.55;
  user-select: none;
  pointer-events: none;
}

.lb-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 7px;
  background: #ffffff;
  font-size: 12.5px;
  color: #27272a;
}

.lb-rank {
  font-weight: 800;
  color: #71717a;
  min-width: 28px;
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
  font-weight: 800;
  white-space: nowrap;
}

.lb-row-you {
  background: #dbeafe;
  border: 1px solid #93c5fd;
  color: #09090b;
}

.lb-row-you .lb-rank {
  color: #1d4ed8;
}

.lb-unranked-tag {
  font-weight: 500;
  color: #52525b;
  font-size: 11.5px;
}

/* Subscribe Form */
.subscribe-wrap {
  padding-top: 2px;
}

.signup-title {
  display: block;
  font-size: 15px;
  font-weight: 800;
  color: #18181b;
  margin-bottom: 2px;
}

.signup-hint {
  display: block;
  font-size: 12.5px;
  color: #52525b;
  margin-bottom: 10px;
  line-height: 1.45;
}

.input-row {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.input-field-wrap {
  flex: 1 1 auto;
  min-width: 0;
}

.email-input {
  width: 100%;
  padding: 10px 12px;
  border: 1.5px solid #d4d4d8;
  border-radius: 8px;
  font-size: 16px; /* Prevents iOS Safari auto-zoom */
  color: #18181b;
  background: #ffffff;
  -webkit-appearance: none;
}

.email-input::placeholder {
  color: #a1a1aa;
}

.email-input:focus {
  outline: none;
  border-color: #18181b;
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
  padding: 10px 18px;
  min-height: 42px;
  background: #18181b;
  color: #ffffff;
  border: none;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.12s ease;
}

.btn-submit:hover {
  background: #27272a;
}

.btn-submit:disabled {
  background: #a1a1aa;
  cursor: not-allowed;
}

.btn-submit:focus-visible {
  outline: 2px solid #18181b;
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
  font-size: 11.5px;
  color: #71717a;
  line-height: 1.5;
}

.client-note strong {
  color: #3f3f46;
}

.client-note a,
.inline-link-btn {
  color: #52525b;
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

/* Footer */
.footer-text {
  margin-top: 24px;
  padding-top: 14px;
  border-top: 1px solid #e4e4e7;
  font-size: 12px;
  color: #71717a;
  text-align: center;
  line-height: 1.6;
}

.footer-text a {
  color: #18181b;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.footer-links {
  margin-top: 4px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 6px;
}

.footer-links a,
.footer-link-btn {
  color: #71717a;
  font-weight: 500;
  background: none;
  border: none;
  padding: 0;
  font-size: inherit;
  text-decoration: underline;
  text-underline-offset: 2px;
  cursor: pointer;
}

.footer-links a:hover,
.footer-link-btn:hover {
  color: #18181b;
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
`;

export const SIGNUP_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Inboxed #{{PUZZLE_ID}} — Play Today's Puzzle</title>
  <meta name="description" content="Play today's Inboxed word puzzle (#{{PUZZLE_ID}}) right now, then subscribe to play daily inside your email.">
  <meta property="og:site_name" content="inboxed.fun">
  <meta property="og:title" content="inboxed.fun — Daily Word Game">
  <meta property="og:description" content="Guess the word from its definitions. Play today's puzzle right here, then get it in your inbox every weekday.">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://inboxed.fun">
  <meta property="og:image" content="https://inboxed.fun/og-image.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="inboxed.fun — Daily Word Game">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="inboxed.fun — Daily Word Game">
  <meta name="twitter:description" content="Guess the word from its definitions. Play today's puzzle right here, then get it in your inbox every weekday.">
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
  font-family: "Helvetica Neue", Helvetica, Arial, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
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

[hidden] {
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

/* Minimal Game Header */
.game-top {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  text-align: center;
  margin-bottom: 20px;
}

.logo-link {
  display: inline-block;
}

.logo-img {
  width: 164px;
  height: auto;
  margin: 0 auto;
}

.puzzle-subhead {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  font-weight: 600;
  color: #71717a;
}

/* Game Area (matches real Inboxed email) */
.demo-game {
  margin-bottom: 20px;
}

.clue-wrap {
  position: relative;
  padding-bottom: 12px;
  margin-bottom: 12px;
}

.definitions-section {
  border: 3px double #d4d4d8;
  border-radius: 12px;
  padding: 22px 16px 26px;
  min-height: 108px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  background: #ffffff;
}

.clue-text {
  font-size: 16.5px;
  font-weight: 500;
  color: #09090b;
  line-height: 1.42;
}

.clue-locked-hint {
  font-size: 12.5px;
  color: #71717a;
}

.clue-tabs-bar {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: #ffffff;
  padding: 0 10px;
  border-radius: 999px;
}

.clue-tab-btn {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: none;
  background: #f4f4f5;
  color: #a1a1aa;
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.12s ease, color 0.12s ease;
}

.clue-tab-btn.unlocked {
  background: #f4f4f5;
  color: #18181b;
}

.clue-tab-btn.active {
  background: #fcd34d;
  color: #000000;
}

.clue-tab-btn.locked.active {
  background: #d4d4d8;
  color: #3f3f46;
}

.clue-tab-btn:focus-visible {
  outline: 2px solid #18181b;
  outline-offset: 2px;
}

.message-banner {
  font-size: 12.5px;
  font-weight: 500;
  text-align: center;
  color: #52525b;
  margin-bottom: 10px;
  min-height: 18px;
}

.message-banner[data-tone="synonym"] {
  color: #92400e;
  font-weight: 600;
}

.message-banner[data-tone="warn"] {
  color: #b91c1c;
  font-weight: 600;
}

.message-banner[data-tone="hint"] {
  color: #1e40af;
  font-weight: 600;
}

.guess-form {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.tiles-wrap {
  position: relative;
  width: 100%;
  display: flex;
  justify-content: center;
  cursor: text;
}

.mask-grid {
  display: flex;
  justify-content: center;
  gap: 5px;
  width: 100%;
}

.mask-tile {
  flex: 0 1 42px;
  min-width: 32px;
  max-width: 44px;
  aspect-ratio: 1;
  border-radius: 6px;
  background: #ffffff;
  border: 2px solid #d4d4d8;
  font-family: ui-monospace, SFMono-Regular, "Roboto Mono", Menlo, Monaco, Consolas, monospace;
  font-size: 20px;
  font-weight: 800;
  color: #18181b;
  text-transform: uppercase;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  user-select: none;
}

.mask-tile.tile-revealed {
  border-color: #a1a1aa;
  color: #71717a;
}

.mask-tile.tile-typed {
  border-color: #000000;
  color: #000000;
}

.mask-tile.tile-cursor {
  border-color: #3b82f6;
}

.hidden-guess-input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0.001;
  border: none;
  background: transparent;
  color: transparent;
  caret-color: transparent;
  font-size: 16px; /* Prevents iOS Safari auto-zoom */
  cursor: text;
}

@media (prefers-reduced-motion: no-preference) {
  .tiles-wrap.shake {
    animation: tile-shake 0.25s ease;
  }

  @keyframes tile-shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-4px); }
    55% { transform: translateX(4px); }
    80% { transform: translateX(-2px); }
  }
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 8px;
}

.btn {
  border: none;
  border-radius: 8px;
  padding: 8px 18px;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.12s ease;
}

.btn-primary {
  background: #fcd34d;
  color: #000000;
}

.btn-primary:hover {
  background: #fbbf24;
}

.btn-hint {
  background: #e4e4e7;
  color: #27272a;
}

.btn-hint:hover {
  background: #d4d4d8;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn:focus-visible {
  outline: 2px solid #18181b;
  outline-offset: 2px;
}

.guesses-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  margin-top: 12px;
}

.guess-chip {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 4px;
  background: #f4f4f5;
  color: #52525b;
}

.guess-chip-syn {
  background: #fef3c7;
  color: #92400e;
}

.reveal-bar {
  text-align: center;
  margin-top: 10px;
}

.reveal-link {
  background: none;
  border: none;
  padding: 2px 4px;
  font-size: 11.5px;
  font-weight: 600;
  color: #71717a;
  text-decoration: underline;
  text-underline-offset: 2px;
  cursor: pointer;
}

.reveal-link:hover {
  color: #18181b;
}

/* Win & Reveal States */
.win-state {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.win-score-card {
  position: relative;
  overflow: hidden;
  border: 3px double #d4d4d8;
  border-radius: 12px;
  background: #ffffff;
  padding: 22px 16px;
  text-align: center;
}

.win-star {
  position: absolute;
  line-height: 1;
  opacity: 0.85;
  pointer-events: none;
}

.win-star-1 { top: -8px; left: 8px; font-size: 26px; transform: rotate(-16deg); }
.win-star-2 { top: 14px; right: 14px; font-size: 20px; transform: rotate(16deg); }
.win-star-3 { bottom: -6px; left: 16px; font-size: 22px; transform: rotate(12deg); }
.win-star-4 { bottom: -6px; right: 12px; font-size: 24px; transform: rotate(-16deg); }
.win-star-5 { top: 50%; left: -8px; font-size: 18px; transform: translateY(-50%); }
.win-star-6 { top: 48%; right: -6px; font-size: 18px; transform: translateY(-50%); }

.win-congrats-title {
  position: relative;
  z-index: 1;
  font-size: 23px;
  font-weight: 900;
  color: #09090b;
  margin-bottom: 8px;
}

.win-score-pill {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  background: #fcd34d;
  color: #000000;
  padding: 5px 16px;
  border-radius: 999px;
  margin-bottom: 8px;
}

.win-score-number {
  font-size: 24px;
  font-weight: 900;
  line-height: 1.1;
}

.win-score-unit {
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
}

.win-score-sub {
  position: relative;
  z-index: 1;
  font-size: 13px;
  color: #52525b;
}

.share-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.share-card-text {
  flex: 1 1 auto;
  min-width: 0;
  padding: 7px 10px;
  background: #ffffff;
  border: 1px solid #d4d4d8;
  border-radius: 8px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11.5px;
  font-weight: 600;
  color: #18181b;
}

.copy-wrap {
  position: relative;
  flex-shrink: 0;
}

.copy-btn {
  min-inline-size: 56px;
  min-block-size: 32px;
  padding: 6px 12px;
  border: 1px solid #d4d4d8;
  border-radius: 8px;
  background: #f4f4f5;
  color: #18181b;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.copy-btn:hover {
  background: #e4e4e7;
}

.copy-btn[data-copied] {
  background: #dcfce7;
  border-color: #86efac;
  color: #14532d;
}

.copy-btn[data-failed] {
  background: #fef2f2;
  border-color: #fecaca;
  color: #991b1b;
}

.copy-tip {
  position: absolute;
  inset-block-end: calc(100% + 5px);
  inset-inline-end: 0;
  padding: 2px 7px;
  border-radius: 5px;
  background: #18181b;
  color: #ffffff;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.15s ease;
}

.copy-btn:is([data-copied], [data-failed]) + .copy-tip {
  opacity: 1;
}

.reveal-state {
  border: 1px solid #e4e4e7;
  border-radius: 10px;
  padding: 14px 16px;
  text-align: left;
}

.reveal-label {
  font-size: 14px;
  margin-bottom: 8px;
}

.reveal-defs {
  padding-left: 18px;
  font-size: 13px;
  color: #52525b;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

/* Section Divider */
.section-divider {
  border: none;
  border-top: 1px solid #e4e4e7;
  margin: 0 0 18px;
}

.section-title {
  font-size: 13px;
  font-weight: 800;
  color: #18181b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* State 1: How to Play (matches real Inboxed email) */
.how-to-play .section-title {
  text-align: center;
  margin-bottom: 12px;
}

.how-to-play-list {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.how-to-play-item {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  font-size: 12.5px;
  line-height: 1.4;
  color: #52525b;
}

.how-to-play-item strong {
  color: #18181b;
  font-weight: 700;
}

.how-to-play-bullet {
  width: 19px;
  height: 19px;
  min-width: 19px;
  border-radius: 50%;
  background: #fcd34d;
  color: #000000;
  font-size: 11px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-top: 1px;
}

/* State 2: Post-Game Leaderboard Tease + Subscribe CTA */
.postgame-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.leaderboard-tease {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.lb-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.lb-lock-pill {
  font-size: 11px;
  font-weight: 700;
  color: #18181b;
  background: #bfdbfe;
  padding: 2px 8px;
  border-radius: 999px;
}

.lb-rank-callout {
  font-size: 13px;
  color: #3f3f46;
  line-height: 1.45;
}

.lb-board {
  border: 1px solid #e4e4e7;
  border-radius: 10px;
  padding: 8px;
  background: #fafafa;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.lb-rows-blurred {
  display: flex;
  flex-direction: column;
  gap: 4px;
  filter: blur(4px);
  opacity: 0.55;
  user-select: none;
  pointer-events: none;
}

.lb-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 7px;
  background: #ffffff;
  font-size: 12.5px;
  color: #27272a;
}

.lb-rank {
  font-weight: 800;
  color: #71717a;
  min-width: 28px;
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
  font-weight: 800;
  white-space: nowrap;
}

.lb-row-you {
  background: #dbeafe;
  border: 1px solid #93c5fd;
  color: #09090b;
}

.lb-row-you .lb-rank {
  color: #1d4ed8;
}

.lb-unranked-tag {
  font-weight: 500;
  color: #52525b;
  font-size: 11.5px;
}

/* Subscribe Form */
.subscribe-wrap {
  padding-top: 2px;
}

.signup-title {
  display: block;
  font-size: 15px;
  font-weight: 800;
  color: #18181b;
  margin-bottom: 2px;
}

.signup-hint {
  display: block;
  font-size: 12.5px;
  color: #52525b;
  margin-bottom: 10px;
  line-height: 1.45;
}

.input-row {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.input-field-wrap {
  flex: 1 1 auto;
  min-width: 0;
}

.email-input {
  width: 100%;
  padding: 10px 12px;
  border: 1.5px solid #d4d4d8;
  border-radius: 8px;
  font-size: 16px; /* Prevents iOS Safari auto-zoom */
  color: #18181b;
  background: #ffffff;
  -webkit-appearance: none;
}

.email-input::placeholder {
  color: #a1a1aa;
}

.email-input:focus {
  outline: none;
  border-color: #18181b;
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
  padding: 10px 18px;
  min-height: 42px;
  background: #18181b;
  color: #ffffff;
  border: none;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.12s ease;
}

.btn-submit:hover {
  background: #27272a;
}

.btn-submit:disabled {
  background: #a1a1aa;
  cursor: not-allowed;
}

.btn-submit:focus-visible {
  outline: 2px solid #18181b;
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
  font-size: 11.5px;
  color: #71717a;
  line-height: 1.5;
}

.client-note strong {
  color: #3f3f46;
}

.client-note a,
.inline-link-btn {
  color: #52525b;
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

/* Footer */
.footer-text {
  margin-top: 24px;
  padding-top: 14px;
  border-top: 1px solid #e4e4e7;
  font-size: 12px;
  color: #71717a;
  text-align: center;
  line-height: 1.6;
}

.footer-text a {
  color: #18181b;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.footer-links {
  margin-top: 4px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 6px;
}

.footer-links a,
.footer-link-btn {
  color: #71717a;
  font-weight: 500;
  background: none;
  border: none;
  padding: 0;
  font-size: inherit;
  text-decoration: underline;
  text-underline-offset: 2px;
  cursor: pointer;
}

.footer-links a:hover,
.footer-link-btn:hover {
  color: #18181b;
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
}</style>
</head>
<body>
  <main class="container">
    <header class="game-top">
      <a href="/" class="logo-link" aria-label="inboxed.fun">
        <img src="/logo-new.png" alt="inboxed.fun" width="164" height="57" class="logo-img">
      </a>
      <div class="puzzle-subhead">
        <span>Puzzle #{{PUZZLE_ID}}</span>
        <span aria-hidden="true">&middot;</span>
        <span>{{PUZZLE_DATE}}</span>
      </div>
    </header>

    <!-- The Game -->
    <section
      class="demo-game"
      id="demo-game"
      aria-label="Inboxed Puzzle #{{PUZZLE_ID}}"
      data-puzzle-id="{{PUZZLE_ID}}"
      data-word-length="{{WORD_LENGTH}}"
      data-total-clues="{{TOTAL_CLUES}}"
    >
      <div id="demo-play-state">
        <div class="clue-wrap">
          <div class="definitions-section">
            <p class="clue-text" id="demo-clue-text">{{FIRST_DEFINITION}}</p>
            <p class="clue-locked-hint" id="demo-clue-locked-hint" hidden></p>
          </div>
          <div class="clue-tabs-bar" id="demo-clue-tabs" role="group" aria-label="Clue switcher">
            {{CLUE_TABS_HTML}}
          </div>
        </div>

        <p class="message-banner" id="demo-message" role="status" aria-live="polite">
          Guess the {{WORD_LENGTH}}-letter word! Definition #1 revealed.
        </p>

        <form id="demo-guess-form" class="guess-form" autocomplete="off">
          <div class="tiles-wrap" id="demo-tiles-wrap">
            <div class="mask-grid" id="demo-tiles">
              {{LETTER_TILES_HTML}}
            </div>
            <input
              type="text"
              id="demo-guess-input"
              class="hidden-guess-input"
              maxlength="{{WORD_LENGTH}}"
              inputmode="text"
              autocapitalize="characters"
              autocomplete="off"
              autocorrect="off"
              spellcheck="false"
              enterkeyhint="go"
              aria-label="Enter your {{WORD_LENGTH}}-letter guess for Puzzle #{{PUZZLE_ID}}"
            >
          </div>

          <div class="action-buttons">
            <button type="button" id="demo-hint-btn" class="btn btn-hint">Letter Hint</button>
            <button type="submit" id="demo-submit-btn" class="btn btn-primary">Submit Guess</button>
          </div>
        </form>

        <div class="guesses-row" id="demo-guesses" hidden aria-label="Previous guesses"></div>

        <div class="reveal-bar" id="demo-reveal-bar" hidden>
          <button type="button" id="demo-reveal-btn" class="reveal-link">Give up &amp; show word</button>
        </div>
      </div>

      <!-- Win State -->
      <div id="demo-win-state" class="win-state" hidden>
        <div class="win-score-card">
          <span class="win-star win-star-1" aria-hidden="true">⭐</span>
          <span class="win-star win-star-2" aria-hidden="true">🎉</span>
          <span class="win-star win-star-3" aria-hidden="true">🎊</span>
          <span class="win-star win-star-4" aria-hidden="true">⭐</span>
          <span class="win-star win-star-5" aria-hidden="true">🎉</span>
          <span class="win-star win-star-6" aria-hidden="true">⭐</span>
          <div class="win-congrats-title" id="demo-win-title">You killed it!</div>
          <div class="win-score-pill">
            <span class="win-score-number" id="demo-win-score">1000</span>
            <span class="win-score-unit">pts</span>
          </div>
          <div class="win-score-sub" id="demo-win-sub">You got today's word!</div>
        </div>

        <div class="share-row">
          <input
            type="text"
            readonly
            id="demo-share-text"
            class="share-card-text"
            value=""
            aria-label="Shareable score"
          >
          <span class="copy-wrap">
            <button
              type="button"
              class="copy-btn"
              command="--copy"
              commandfor="demo-share-text"
              aria-label="Copy score"
            >
              Copy
            </button>
            <span class="copy-tip" role="status"></span>
          </span>
        </div>
      </div>

      <!-- Reveal / Give Up State -->
      <div id="demo-reveal-state" class="reveal-state" hidden>
        <p class="reveal-label">Today's word was <strong id="demo-reveal-word"></strong></p>
        <ol class="reveal-defs" id="demo-reveal-defs"></ol>
      </div>
    </section>

    <hr class="section-divider">

    <!-- State 1: How to Play (shown while playing, matching the real email game) -->
    <section class="how-to-play" id="how-to-play-section" {{HOW_TO_PLAY_HIDDEN}} aria-labelledby="how-to-play-heading">
      <h2 id="how-to-play-heading" class="section-title">How to Play</h2>
      <div class="how-to-play-list">
        <div class="how-to-play-item">
          <span class="how-to-play-bullet" aria-hidden="true">1</span>
          <span><strong>Guess the word</strong> that matches the definition clue by typing in the tiles.</span>
        </div>
        <div class="how-to-play-item">
          <span class="how-to-play-bullet" aria-hidden="true">2</span>
          <span><strong>Misses unlock clues:</strong> Wrong guesses reveal the next definition (-100 pts, or -25 pts for synonyms).</span>
        </div>
        <div class="how-to-play-item">
          <span class="how-to-play-bullet" aria-hidden="true">3</span>
          <span><strong>Use Letter Hints</strong> anytime to reveal the next missing letter (-150 pts).</span>
        </div>
        <div class="how-to-play-item">
          <span class="how-to-play-bullet" aria-hidden="true">4</span>
          <span><strong>Finish to see the leaderboard</strong> and get daily puzzles played right inside your inbox.</span>
        </div>
      </div>
    </section>

    <!-- State 2: Leaderboard Tease + Subscribe CTA (revealed on finish, or via explicit signup link) -->
    <section class="postgame-section" id="postgame-section" {{SUBSCRIBE_HIDDEN}} aria-label="Leaderboard and subscription">
      <div class="leaderboard-tease" id="leaderboard-tease" hidden>
        <div class="lb-head">
          <h2 class="section-title">Today's Leaderboard</h2>
          <span class="lb-lock-pill">Sign up to join</span>
        </div>
        <p class="lb-rank-callout" id="lb-rank-callout">
          Sign up to get your score on the global leaderboard (or compete with coworkers at your @domain).
        </p>

        <div class="lb-board" id="lb-board">
          <div class="lb-rows-blurred" id="lb-rows-blurred" aria-hidden="true">
            <div class="lb-row">
              <span class="lb-rank">#1</span>
              <span class="lb-name">alex@company.com</span>
              <span class="lb-score">🔥4 1000 pts</span>
            </div>
            <div class="lb-row">
              <span class="lb-rank">#2</span>
              <span class="lb-name">sam@gmail.com</span>
              <span class="lb-score">🔥2 975 pts</span>
            </div>
            <div class="lb-row">
              <span class="lb-rank">#3</span>
              <span class="lb-name">jordan@school.edu</span>
              <span class="lb-score">900 pts</span>
            </div>
          </div>

          <div class="lb-row lb-row-you" id="lb-row-you" hidden>
            <span class="lb-rank" id="lb-you-rank">#?</span>
            <span class="lb-name">you <span class="lb-unranked-tag">(unranked)</span></span>
            <span class="lb-score" id="lb-you-score">900 pts</span>
          </div>
        </div>
      </div>

      <div class="subscribe-wrap" id="signup-container">
        {{STATUS_CONTENT}}
      </div>

      <p class="client-note">
        Use a work or school email to auto-join your <strong>@domain</strong> leaderboard, or Gmail for global.
        Interactive play works in Gmail &amp; Yahoo Mail (not Apple Mail or Outlook yet &middot;
        <a href="https://amp.dev/support/faq/email-support/" target="_blank" rel="noopener noreferrer">supported clients</a>) &middot;
        <button type="button" class="inline-link-btn" command="show-modal" commandfor="gmail-demo-dialog">See how it looks in Gmail</button>
      </p>
    </section>

    <footer class="footer-text">
      <div>Game made with ❤️ by <a href="https://ekimerton.github.io" target="_blank" rel="noopener noreferrer">Ekim</a></div>
      <div class="footer-links">
        <button type="button" class="footer-link-btn" id="footer-subscribe-btn">Get daily emails</button>
        <span aria-hidden="true">&bull;</span>
        <a href="/updates">Patch Notes</a>
        <span aria-hidden="true">&bull;</span>
        <a href="/privacy">Privacy Policy</a>
        <span aria-hidden="true">&bull;</span>
        <a href="https://forms.gle/o3rAMb56i7cL1T1n8" target="_blank" rel="noopener noreferrer">Give Feedback</a>
      </div>
    </footer>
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

      if (footerSubBtn && postgameSection) {
        footerSubBtn.addEventListener('click', () => {
          postgameSection.hidden = false;
          const emailEl = document.getElementById('email-input');
          postgameSection.scrollIntoView({
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
            block: 'nearest',
          });
          emailEl?.focus({ preventScroll: true });
        });
      }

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
      // 3. Playable Today's Puzzle + Post-Game Leaderboard Tease
      // ------------------------------------------------------------------
      const demoGame = document.getElementById('demo-game');
      if (demoGame) {
        const puzzleId = demoGame.dataset.puzzleId || '';
        const wordLength = Number(demoGame.dataset.wordLength || 5);
        const totalClues = Number(demoGame.dataset.totalClues || 4);

        const playStateEl = document.getElementById('demo-play-state');
        const winStateEl = document.getElementById('demo-win-state');
        const revealStateEl = document.getElementById('demo-reveal-state');

        const clueTabsEl = document.getElementById('demo-clue-tabs');
        const clueTextEl = document.getElementById('demo-clue-text');
        const clueLockedHintEl = document.getElementById('demo-clue-locked-hint');
        const msgEl = document.getElementById('demo-message');

        const guessForm = document.getElementById('demo-guess-form');
        const guessInput = document.getElementById('demo-guess-input');
        const tilesWrap = document.getElementById('demo-tiles-wrap');
        const tiles = Array.from(document.querySelectorAll('#demo-tiles .mask-tile'));
        const hintBtn = document.getElementById('demo-hint-btn');
        const submitBtn = document.getElementById('demo-submit-btn');
        const guessesEl = document.getElementById('demo-guesses');
        const revealBar = document.getElementById('demo-reveal-bar');
        const revealBtn = document.getElementById('demo-reveal-btn');

        const lbTeaseEl = document.getElementById('leaderboard-tease');
        const lbCalloutEl = document.getElementById('lb-rank-callout');
        const lbBlurredEl = document.getElementById('lb-rows-blurred');
        const lbYouRowEl = document.getElementById('lb-row-you');
        const lbYouRankEl = document.getElementById('lb-you-rank');
        const lbYouScoreEl = document.getElementById('lb-you-score');

        const state = {
          unlockedDefinitions: [clueTextEl.textContent.trim()],
          activeClueIdx: 0,
          guesses: [],
          guessMeta: [],
          hintsUsed: 0,
          revealedIndices: [],
          letterMask: new Array(wordLength).fill('_'),
          busy: false,
          finished: false,
        };

        const setMessage = (text, tone = 'neutral') => {
          msgEl.textContent = text;
          msgEl.dataset.tone = tone;
        };

        const renderClues = () => {
          const tabBtns = clueTabsEl.querySelectorAll('.clue-tab-btn');
          tabBtns.forEach((btn, idx) => {
            const unlocked = idx < state.unlockedDefinitions.length;
            const active = idx === state.activeClueIdx;
            btn.classList.toggle('unlocked', unlocked);
            btn.classList.toggle('locked', !unlocked);
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
            btn.setAttribute('aria-label', \`Clue \${idx + 1} (\${unlocked ? 'unlocked' : 'locked'})\`);
          });

          const isUnlocked = state.activeClueIdx < state.unlockedDefinitions.length;
          if (isUnlocked) {
            clueTextEl.textContent = state.unlockedDefinitions[state.activeClueIdx];
            clueTextEl.hidden = false;
            clueLockedHintEl.hidden = true;
          } else {
            clueTextEl.hidden = true;
            clueLockedHintEl.textContent = \`Miss a guess to unlock definition #\${state.activeClueIdx + 1}.\`;
            clueLockedHintEl.hidden = false;
          }
        };

        const renderTiles = () => {
          const typed = guessInput.value.toUpperCase().replace(/[^A-Z]/g, '');
          if (guessInput.value !== typed) {
            guessInput.value = typed;
          }
          const focused = document.activeElement === guessInput;
          const activePos = Math.min(typed.length, wordLength - 1);

          tiles.forEach((tile, idx) => {
            const typedChar = typed[idx] || '';
            const hintChar = state.letterMask[idx] && state.letterMask[idx] !== '_' ? state.letterMask[idx] : '';
            if (typedChar) {
              tile.textContent = typedChar;
              tile.classList.add('tile-typed');
              tile.classList.remove('tile-revealed');
            } else if (hintChar) {
              tile.textContent = hintChar;
              tile.classList.add('tile-revealed');
              tile.classList.remove('tile-typed');
            } else {
              tile.textContent = '';
              tile.classList.remove('tile-typed', 'tile-revealed');
            }
            tile.classList.toggle('tile-cursor', focused && idx === activePos && typed.length < wordLength);
          });
        };

        const renderGuesses = () => {
          if (state.guessMeta.length === 0) {
            guessesEl.hidden = true;
            return;
          }
          guessesEl.hidden = false;
          guessesEl.replaceChildren();
          state.guessMeta.forEach((item) => {
            const chip = document.createElement('span');
            chip.className = item.isSynonym ? 'guess-chip guess-chip-syn' : 'guess-chip';
            chip.textContent = item.isSynonym ? \`\${item.word} (synonym)\` : item.word;
            guessesEl.append(chip);
          });
        };

        const shakeTiles = () => {
          tilesWrap.classList.remove('shake');
          void tilesWrap.offsetWidth;
          tilesWrap.classList.add('shake');
        };

        const setBusy = (busy) => {
          state.busy = busy;
          submitBtn.disabled = busy;
          hintBtn.disabled = busy || state.revealedIndices.length >= wordLength;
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
              : 'Try tomorrow’s word right inside your inbox';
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
                const rSpan = document.createElement('span');
                rSpan.className = 'lb-rank';
                rSpan.textContent = \`#\${row.rank}\`;
                const nSpan = document.createElement('span');
                nSpan.className = 'lb-name';
                nSpan.textContent = row.maskedName;
                const sSpan = document.createElement('span');
                sSpan.className = 'lb-score';
                sSpan.textContent = \`\${row.score} pts\`;
                div.append(rSpan, nSpan, sSpan);
                lbBlurredEl.append(div);
              });
            }

            if (hasScore && lbCalloutEl) {
              if (lb && lb.playerCount > 0 && lb.wouldRank) {
                if (lbYouRankEl) lbYouRankEl.textContent = \`#\${lb.wouldRank}?\`;
                lbCalloutEl.textContent = \`Your \${score} pts would rank #\${lb.wouldRank} out of \${lb.playerCount + 1} players today. Sign up to compete on the global or your @domain leaderboard.\`;
              } else {
                if (lbYouRankEl) lbYouRankEl.textContent = '#?';
                lbCalloutEl.textContent = \`Subscribe to lock in your spot on tomorrow's global or coworker @domain leaderboard.\`;
              }
            } else if (!hasScore && lbCalloutEl) {
              lbCalloutEl.textContent = \`Subscribe to compete on the daily global or coworker @domain leaderboard.\`;
            }
          } catch {
            // Keep default teaser copy if fetch fails
          }
        };

        clueTabsEl.addEventListener('click', (e) => {
          const btn = e.target.closest('.clue-tab-btn');
          if (!btn) return;
          const idx = Number(btn.dataset.clueIndex);
          if (!Number.isInteger(idx)) return;
          state.activeClueIdx = idx;
          renderClues();
        });

        tilesWrap.addEventListener('click', () => {
          guessInput.focus();
        });

        guessInput.addEventListener('input', renderTiles);
        guessInput.addEventListener('focus', renderTiles);
        guessInput.addEventListener('blur', renderTiles);

        // Global Wordle-style typing so desktop players can start typing immediately
        document.addEventListener('keydown', (e) => {
          if (state.finished || state.busy) return;
          if (e.metaKey || e.ctrlKey || e.altKey) return;
          const active = document.activeElement;
          if (active && active !== guessInput && active.matches('input, textarea, select, [contenteditable]')) return;
          if (document.querySelector('dialog[open]')) return;

          if (/^[a-zA-Z]$/.test(e.key) || e.key === 'Backspace') {
            if (active !== guessInput) {
              guessInput.focus();
              const end = guessInput.value.length;
              guessInput.setSelectionRange(end, end);
            }
          } else if (e.key === 'Enter' && active !== guessInput && (!active || active === document.body)) {
            e.preventDefault();
            guessForm.requestSubmit();
          }
        });

        guessForm.addEventListener('submit', async (e) => {
          e.preventDefault();
          if (state.busy || state.finished) return;
          const rawGuess = guessInput.value.toUpperCase().replace(/[^A-Z]/g, '').trim();
          if (!rawGuess) {
            guessInput.focus();
            setMessage(\`Please enter a \${wordLength}-letter word.\`, 'warn');
            shakeTiles();
            return;
          }

          setBusy(true);
          try {
            const res = await fetch('/api/demo/guess', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                puzzleId,
                guess: rawGuess,
                guesses: state.guesses,
                hintsUsed: state.hintsUsed,
                revealedIndices: state.revealedIndices,
              }),
            });
            const data = await res.json();

            if (!data.ok) {
              setMessage(data.message || 'Try another guess.', 'warn');
              shakeTiles();
              guessInput.focus();
              return;
            }

            state.guesses.push(data.guess);
            state.letterMask = data.letterMask || state.letterMask;
            state.revealedIndices = data.revealedIndices || state.revealedIndices;

            if (Array.isArray(data.unlockedDefinitions) && data.unlockedDefinitions.length > 0) {
              const prevCount = state.unlockedDefinitions.length;
              state.unlockedDefinitions = data.unlockedDefinitions;
              if (data.unlockedDefinitions.length > prevCount) {
                state.activeClueIdx = data.unlockedDefinitions.length - 1;
              }
            }

            if (data.hasWon) {
              state.finished = true;
              playStateEl.hidden = true;
              winStateEl.hidden = false;
              document.getElementById('demo-win-title').textContent = data.winTitle || 'You killed it!';
              document.getElementById('demo-win-score').textContent = String(data.score);
              document.getElementById('demo-win-sub').textContent = data.message || \`You solved Puzzle #\${puzzleId}!\`;
              const shareInput = document.getElementById('demo-share-text');
              if (shareInput) shareInput.value = data.shareText || '';
              revealPostgameCta(data.score);
              return;
            }

            state.guessMeta.push({ word: data.guess, isSynonym: Boolean(data.isSynonym) });
            guessInput.value = '';
            renderClues();
            renderTiles();
            renderGuesses();

            if (state.guesses.length >= 2 || state.unlockedDefinitions.length >= totalClues) {
              revealBar.hidden = false;
            }

            setMessage(data.message || \`"\${data.guess}" is incorrect.\`, data.isSynonym ? 'synonym' : 'miss');
            shakeTiles();
            guessInput.focus();
          } catch {
            setMessage('Could not check your guess. Try again.', 'warn');
          } finally {
            setBusy(false);
          }
        });

        hintBtn.addEventListener('click', async () => {
          if (state.busy || state.finished) return;
          setBusy(true);
          try {
            const res = await fetch('/api/demo/hint', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                puzzleId,
                guesses: state.guesses,
                hintsUsed: state.hintsUsed,
                revealedIndices: state.revealedIndices,
              }),
            });
            const data = await res.json();
            if (data.letterMask) state.letterMask = data.letterMask;
            if (data.revealedIndices) state.revealedIndices = data.revealedIndices;
            if (typeof data.hintsUsed === 'number') state.hintsUsed = data.hintsUsed;
            setMessage(data.message || 'Letter revealed!', 'hint');
            renderTiles();
            guessInput.focus();
          } catch {
            setMessage('Could not reveal a hint right now.', 'warn');
          } finally {
            setBusy(false);
          }
        });

        revealBtn.addEventListener('click', async () => {
          if (state.busy || state.finished) return;
          setBusy(true);
          try {
            const res = await fetch('/api/demo/reveal', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ puzzleId }),
            });
            const data = await res.json();
            if (!data.ok || !data.word) return;
            state.finished = true;
            playStateEl.hidden = true;
            revealStateEl.hidden = false;
            document.getElementById('demo-reveal-word').textContent = data.word;

            const defsEl = document.getElementById('demo-reveal-defs');
            defsEl.replaceChildren();
            (data.definitions || []).forEach((def) => {
              const li = document.createElement('li');
              li.textContent = def;
              defsEl.append(li);
            });
            revealPostgameCta(null);
          } finally {
            setBusy(false);
          }
        });

        renderTiles();
      }

      // ------------------------------------------------------------------
      // 4. Accessible Copy Button (Invoker Commands + click fallback)
      // ------------------------------------------------------------------
      const copyTimers = new WeakMap();
      let lastCopyAnnouncement = '';

      function legacyCopy(text) {
        const previousFocus = document.activeElement;
        const field = Object.assign(document.createElement('textarea'), { value: text });
        field.setAttribute('readonly', '');
        field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
        document.body.append(field);
        field.select();
        try {
          return document.execCommand('copy');
        } finally {
          field.remove();
          previousFocus?.focus?.({ preventScroll: true });
        }
      }

      function reportCopy(button, ok) {
        const tip = button.nextElementSibling;
        clearTimeout(copyTimers.get(button));
        button.removeAttribute('data-copied');
        button.removeAttribute('data-failed');
        let message = ok ? 'Copied' : 'Copy failed';
        if (message === lastCopyAnnouncement) message += '\\u00A0';
        lastCopyAnnouncement = message;
        if (tip) tip.textContent = '';
        void button.offsetWidth;
        button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
        requestAnimationFrame(() => {
          if (tip) tip.textContent = message;
        });
        copyTimers.set(button, setTimeout(() => {
          button.removeAttribute('data-copied');
          button.removeAttribute('data-failed');
          if (tip) tip.textContent = '';
        }, 2000));
      }

      async function performCopy(button, target) {
        if (!target) return;
        const text = target.matches('input, textarea') ? target.value : target.innerText.trim();
        if (!text) return;
        try {
          if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(text);
          } else if (!legacyCopy(text)) {
            throw new Error('Copy failed');
          }
          reportCopy(button, true);
        } catch {
          if (legacyCopy(text)) {
            reportCopy(button, true);
          } else {
            reportCopy(button, false);
          }
        }
      }

      if ('CommandEvent' in window) {
        document.addEventListener('command', (event) => {
          if (event.command === '--copy') {
            performCopy(event.source, event.target);
          }
        }, true);
      } else {
        document.addEventListener('click', (event) => {
          if (event.defaultPrevented) return;
          const button = event.target.closest('button[command="--copy"]');
          if (!button) return;
          const target = document.getElementById(button.getAttribute('commandfor'));
          if (target) performCopy(button, target);
        });
      }

      // ------------------------------------------------------------------
      // 5. Native Modal Dialog (Optional Gmail Video Demo) + Fallbacks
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

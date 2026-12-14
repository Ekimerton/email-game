import type { DailyAssignment } from '../../core'
import { escapeHtml, formatPrettyDate } from '../../game'
import { DEV_WORKBENCH_CSS } from './devWorkbenchTemplate'

export function getDevWorkbenchHtml(params: {
  ampHtml: string
  fallbackHtml: string
  subject: string
  puzzle: DailyAssignment
  userEmail: string
  currentOrigin: string
}): string {
  const { ampHtml, puzzle, userEmail } = params
  const safeEmail = escapeHtml(userEmail)
  const safeDate = escapeHtml(puzzle.date)
  const safeAnswer = `${puzzle.actualPercent}%`
  const sourceBadge =
    puzzle.questionType === 'crowdsourced'
      ? `Crowdsourced (n=${puzzle.sampleSize || 100})`
      : 'Curated'
  const encodedEmail = encodeURIComponent(userEmail)
  const encodedDate = encodeURIComponent(puzzle.date)
  const encodedPuzzle = encodeURIComponent(puzzle.id)

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Percentimate Dev Workbench - All Pages &amp; HTML Inspector</title>
  <style>${DEV_WORKBENCH_CSS}
    .survey-modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.5);
      display: none;
      align-items: center;
      justify-content: center;
      z-index: 9000;
      padding: 16px;
    }
    .survey-modal-backdrop.open {
      display: flex;
    }
    .survey-modal-card {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      width: 100%;
      max-width: 720px;
      max-height: 82vh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 20px 35px rgba(0,0,0,0.18);
    }
    .survey-modal-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 18px;
      border-bottom: 1px solid #e2e8f0;
    }
    .survey-modal-body {
      padding: 14px 18px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .survey-item-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 12px;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      font-size: 12.5px;
    }
    .survey-item-meta {
      display: flex;
      flex-direction: column;
      gap: 3px;
      min-width: 0;
      flex: 1;
    }
    .survey-item-actions {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }
    .source-pill {
      display: inline-block;
      padding: 2px 7px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      background: #eff6ff;
      color: #0b57d0;
      border: 1px solid #bfdbfe;
    }
  </style>
</head>
<body>
  <header class="dev-header">
    <div class="header-content">
      <div class="brand-section">
        <img src="/logo-new.png" alt="INBOXED" height="28" style="height: 28px; width: auto; display: block;">
        <span class="badge-dev">PERCENTIMATE DEV</span>
        <span class="badge-local">Local Only</span>
      </div>

      <form id="dev-params-form" class="controls-section" method="GET" action="/dev">
        <input
          type="text"
          id="puzzle-input"
          name="puzzle"
          class="dev-input"
          value="#${puzzle.id}"
          placeholder="Puzzle #"
          title="Enter Puzzle # (e.g. 1, 43)"
          style="width: 75px;"
        >
        <input
          type="date"
          id="date-input"
          name="date"
          class="dev-input"
          value="${safeDate}"
          title="Select Puzzle Date"
        >
        <input
          type="email"
          id="email-input"
          name="email"
          class="dev-input"
          value="${safeEmail}"
          placeholder="player@acme.co"
          title="Test User Email"
          style="width: 190px;"
        >
        <button type="submit" class="btn-dev btn-primary">Update</button>
        <button type="button" id="seed-lb-btn" class="btn-dev btn-secondary" title="Populate Global &amp; Domain demo scores">🌱 Seed Leaderboard</button>
        <button type="button" id="survey-pool-btn" class="btn-dev btn-secondary" title="Inspect &amp; boost crowdsourced surveys">🗳️ Survey Pool</button>
        <button type="button" id="reset-state-btn" class="btn-dev btn-danger" title="Reset save state for this puzzle">Reset Game</button>
        <a
          id="standalone-link"
          href="/dev/render?puzzle=${encodedPuzzle}&date=${encodedDate}&email=${encodedEmail}"
          target="_blank"
          rel="noopener noreferrer"
          class="btn-dev btn-secondary"
          title="Open page in a new full-screen tab"
        >
          ↗ Standalone Tab
        </a>
      </form>
    </div>
  </header>

  <!-- Navigation bar for all app pages -->
  <nav class="pages-nav-bar">
    <div class="pages-nav-content">
      <button type="button" class="page-tab-btn active" data-page="game">🎯 Daily Game (AMP)</button>
      <button type="button" class="page-tab-btn" data-page="confirmed">🎉 Subscription Confirmed</button>
      <button type="button" class="page-tab-btn" data-page="signup">📝 Landing / Signup</button>
      <button type="button" class="page-tab-btn" data-page="account">⚙️ Account Preferences</button>
      <button type="button" class="page-tab-btn" data-page="fallback">✉️ Fallback Email</button>
      <button type="button" class="page-tab-btn" data-page="confirm-email">✉️ Confirm Email</button>
      <button type="button" class="page-tab-btn" data-page="inactivity-check-in">👋 Check-In Email</button>
      <button type="button" class="page-tab-btn" data-page="auto-unsub">📭 Auto-Unsub Email</button>
      <button type="button" class="page-tab-btn" data-page="invalid">⚠️ Invalid / Expired Token</button>
      <button type="button" class="page-tab-btn" data-page="privacy">🔒 Privacy Policy</button>
      <button type="button" class="page-tab-btn" data-page="updates">📢 Updates &amp; Patch Notes</button>
      <button type="button" class="page-tab-btn" data-page="questions">📚 Questions &amp; Surveys</button>
      <a href="/dev/dashboard" target="_blank" class="page-tab-btn" style="text-decoration: none; display: inline-flex; align-items: center; color: #38bdf8; font-weight: 700;">📊 Live Dashboard ↗</a>
      <button type="button" class="page-tab-btn" data-page="brand">🎨 Brand Assets</button>
    </div>
  </nav>

  <main class="workspace-container">
    <!-- Context bar for active page -->
    <div class="page-context-box">
      <div class="page-info">
        <div class="page-title">
          <span id="ctx-title">🎯 Percentimate Daily Game (AMP Email)</span>
          <span id="ctx-badge" class="badge-dev">Interactive</span>
        </div>
        <div id="ctx-desc" class="page-desc">3-step interactive AMP Email game: estimate 0–100%, answer a crowdsourced survey, and unlock results &amp; leaderboards.</div>
      </div>

      <div class="page-controls">
        <div id="game-meta-group" style="display: flex; align-items: center; gap: 10px; font-size: 12px; color: #475569;">
          <span>Puzzle: <strong>#${puzzle.id}</strong></span>
          <span>Date: <strong>${formatPrettyDate(puzzle.date)}</strong></span>
          <span class="source-pill">${escapeHtml(sourceBadge)}</span>
          <span>
            Answer:
            <span id="spoiler-word" class="spoiler-box" title="Click to reveal">${escapeHtml(safeAnswer)}</span>
          </span>
        </div>

        <div id="signup-variants-group" style="display: none; align-items: center; gap: 4px;">
          <span style="font-size: 11px; font-weight: 600; color: #64748b; margin-right: 4px;">State:</span>
          <button type="button" class="sub-switch-btn active" onclick="setSignupVariant('playable', this)">Playable (Default)</button>
          <button type="button" class="sub-switch-btn" onclick="setSignupVariant('default', this)">Form</button>
          <button type="button" class="sub-switch-btn" onclick="setSignupVariant('pending', this)">Check Email (Pending)</button>
          <button type="button" class="sub-switch-btn" onclick="setSignupVariant('subscribed', this)">Subscribed</button>
        </div>

        <div class="viewport-buttons" style="display: flex; gap: 4px;">
          <button type="button" class="sub-switch-btn" onclick="setFrameWidth('375px', this)" title="Mobile">📱 375px</button>
          <button type="button" class="sub-switch-btn" onclick="setFrameWidth('520px', this)" title="Tablet">💻 520px</button>
          <button type="button" class="sub-switch-btn active" onclick="setFrameWidth('640px', this)" title="Desktop">🖥️ 640px</button>
          <button type="button" class="sub-switch-btn" onclick="setFrameWidth('100%', this)" title="Full">↔️ 100%</button>
        </div>

        <button type="button" class="sub-switch-btn" onclick="reloadIframe()" title="Reload Frame">🔄 Reload</button>

        <div class="mode-toggle-group">
          <button type="button" id="btn-mode-preview" class="mode-btn active" onclick="setViewMode('preview')">👁️ Preview</button>
          <button type="button" id="btn-mode-source" class="mode-btn" onclick="setViewMode('source')">📄 HTML Source</button>
        </div>
      </div>
    </div>

    <div id="preview-panel" class="frame-wrapper">
      <iframe
        id="preview-iframe"
        class="game-iframe"
        src="/dev/render?puzzle=${encodedPuzzle}&date=${encodedDate}&email=${encodedEmail}"
        title="Page Live Preview"
      ></iframe>
    </div>

    <div id="source-panel" class="code-container">
      <div class="code-actions">
        <button type="button" id="copy-html-btn" class="btn-dev btn-primary">📋 Copy HTML</button>
        <button type="button" id="download-html-btn" class="btn-dev btn-secondary">💾 Download .html</button>
      </div>
      <pre class="code-pre"><code id="code-content" class="amp-source-code">${escapeHtml(ampHtml)}</code></pre>
    </div>
  </main>

  <!-- Survey Pool Inspector Modal -->
  <div id="survey-modal" class="survey-modal-backdrop" aria-hidden="true">
    <div class="survey-modal-card" role="dialog" aria-modal="true" aria-labelledby="survey-modal-title">
      <div class="survey-modal-head">
        <div>
          <strong id="survey-modal-title" style="font-size: 15px;">Crowdsourced Survey Pool (100-vote threshold)</strong>
          <div style="font-size: 12px; color: #64748b;">Surveys unlock for future puzzle days once at least 100 unique submissions arrive.</div>
        </div>
        <div style="display: flex; align-items: center; gap: 8px;">
          <a href="/dev/questions?tab=surveys" target="_blank" rel="noopener noreferrer" class="btn-dev btn-secondary">Open full page ↗</a>
          <button type="button" id="close-survey-modal" class="btn-dev btn-secondary">Close</button>
        </div>
      </div>
      <div id="survey-modal-body" class="survey-modal-body">Loading surveys...</div>
    </div>
  </div>

  <div id="toast" class="toast"></div>

  <script>
    var currentEmail = '${encodedEmail}';
    var currentDate = '${encodedDate}';
    var currentPuzzle = '${encodedPuzzle}';
    var currentPage = 'game';
    var currentViewMode = 'preview';
    var currentSignupVariant = 'playable';

    var PAGE_DEFS = {
      game: {
        title: '🎯 Percentimate Daily Game (AMP Email)',
        desc: '3-step interactive AMP Email game: estimate 0–100%, answer a crowdsourced survey, and unlock results & leaderboards.',
        badge: 'Interactive',
        url: '/dev/render?puzzle=' + currentPuzzle + '&date=' + currentDate + '&email=' + currentEmail,
        hasGameMeta: true
      },
      confirmed: {
        title: '🎉 Subscription Confirmed',
        desc: 'Confirmation success page with 9:00 AM PST schedule notice and instant puzzle delivery button.',
        badge: 'Page',
        url: '/dev/page/confirmed?email=' + currentEmail
      },
      signup: {
        title: '📝 Landing / Signup Page',
        desc: 'Email signup landing page with interactive Percentimate demo and newsletter features.',
        badge: 'Page',
        url: '/dev/page/signup?puzzle=' + currentPuzzle + '&date=' + currentDate + '&email=' + currentEmail,
        hasSignupVariants: true
      },
      account: {
        title: '⚙️ Account &amp; Preferences',
        desc: 'React Single Page App (SPA) for managing workplace leaderboard privacy and subscription.',
        badge: 'React SPA',
        url: '/dev/page/account?email=' + currentEmail
      },
      fallback: {
        title: '✉️ Fallback Email Card',
        desc: 'Non-AMP fallback email invitation card for Apple Mail, Outlook, and desktop clients.',
        badge: 'Email Card',
        url: '/dev/fallback?puzzle=' + currentPuzzle + '&date=' + currentDate + '&email=' + currentEmail
      },
      'confirm-email': {
        title: '✉️ Confirm Subscription Email',
        desc: 'Transactional double opt-in email sent to new subscribers with confirmation link.',
        badge: 'Email',
        url: '/dev/email/confirm?email=' + currentEmail
      },
      'inactivity-check-in': {
        title: '👋 Inactivity Check-In Email (14-Puzzle Re-engagement)',
        desc: 'Friendly check-in sent after 14 consecutive missed puzzles with 1-click Keep Getting Puzzles and Pause for 2 Weeks options.',
        badge: 'Email',
        url: '/dev/email/inactivity-check-in?email=' + currentEmail
      },
      'auto-unsub': {
        title: '📭 Auto-Unsubscribe Email (21-Puzzle Inactivity)',
        desc: 'Notification email sent when a subscriber misses 21 consecutive puzzles.',
        badge: 'Email',
        url: '/dev/email/auto-unsub?email=' + currentEmail
      },
      invalid: {
        title: '⚠️ Invalid / Expired Token',
        desc: 'Error screen displayed when a confirmation token is expired, tampered with, or malformed.',
        badge: 'Error Screen',
        url: '/dev/page/invalid'
      },
      privacy: {
        title: '🔒 Privacy Policy',
        desc: 'Official Inboxed privacy policy (GET /privacy).',
        badge: 'Document',
        url: '/dev/page/privacy'
      },
      updates: {
        title: '📢 Updates &amp; Patch Notes',
        desc: 'Official Inboxed updates and patch notes page (GET /updates).',
        badge: 'Changelog',
        url: '/dev/page/updates'
      },
      questions: {
        title: '📚 Known Questions &amp; Survey Pool',
        desc: 'Browse all 100 curated percentage estimation questions and 100 crowdsourced Yes/No survey prompts.',
        badge: 'Catalog',
        url: '/dev/page/questions'
      },
      brand: {
        title: '🎨 Brand Assets (Favicon & Social Share Cards)',
        desc: 'Master favicon and social share assets.',
        badge: 'Assets',
        url: '/brand-assets'
      }
    };

    function showToast(message) {
      var toast = document.getElementById('toast');
      toast.textContent = message;
      toast.style.display = 'block';
      setTimeout(function() {
        toast.style.display = 'none';
      }, 2800);
    }

    function switchPage(pageKey) {
      currentPage = pageKey;
      var def = PAGE_DEFS[pageKey];
      if (!def) return;

      document.querySelectorAll('.page-tab-btn').forEach(function(btn) {
        btn.classList.toggle('active', btn.getAttribute('data-page') === pageKey);
      });

      document.getElementById('ctx-title').innerHTML = def.title;
      document.getElementById('ctx-desc').innerHTML = def.desc;
      document.getElementById('ctx-badge').textContent = def.badge;

      document.getElementById('game-meta-group').style.display = def.hasGameMeta ? 'flex' : 'none';
      document.getElementById('signup-variants-group').style.display = def.hasSignupVariants ? 'flex' : 'none';

      var targetUrl = def.url;
      if (pageKey === 'signup') {
        if (currentSignupVariant === 'playable') {
          targetUrl = '/dev/page/signup?puzzle=' + currentPuzzle + '&date=' + currentDate;
        } else if (currentSignupVariant !== 'default') {
          targetUrl += '&' + currentSignupVariant + '=true';
        }
      }

      var iframe = document.getElementById('preview-iframe');
      if (iframe) iframe.src = targetUrl;
      var standalone = document.getElementById('standalone-link');
      if (standalone) standalone.href = targetUrl;

      if (currentViewMode === 'source') {
        loadPageSource(pageKey);
      }
    }

    function setSignupVariant(variant, btn) {
      currentSignupVariant = variant;
      document.querySelectorAll('#signup-variants-group .sub-switch-btn').forEach(function(b) {
        b.classList.remove('active');
      });
      if (btn) btn.classList.add('active');

      var targetUrl = '/dev/page/signup?puzzle=' + currentPuzzle + '&date=' + currentDate;
      if (variant !== 'playable') {
        targetUrl += '&email=' + currentEmail;
      }
      if (variant !== 'default' && variant !== 'playable') {
        targetUrl += '&' + variant + '=true';
      }

      var iframe = document.getElementById('preview-iframe');
      if (iframe) iframe.src = targetUrl;
      var standalone = document.getElementById('standalone-link');
      if (standalone) standalone.href = targetUrl;

      if (currentViewMode === 'source') {
        loadPageSource('signup');
      }
    }

    function setViewMode(mode) {
      currentViewMode = mode;
      document.getElementById('btn-mode-preview').classList.toggle('active', mode === 'preview');
      document.getElementById('btn-mode-source').classList.toggle('active', mode === 'source');

      document.getElementById('preview-panel').style.display = (mode === 'preview') ? 'flex' : 'none';
      document.getElementById('source-panel').style.display = (mode === 'source') ? 'block' : 'none';

      if (mode === 'source') {
        loadPageSource(currentPage);
      }
    }

    async function loadPageSource(pageKey) {
      var codeElem = document.getElementById('code-content');
      codeElem.textContent = 'Loading source code for ' + pageKey + '...';

      try {
        var url = '/dev/raw?page=' + pageKey + '&puzzle=' + currentPuzzle + '&email=' + currentEmail + '&date=' + currentDate;
        if (pageKey === 'signup') {
          url = '/dev/raw?page=signup&puzzle=' + currentPuzzle + '&date=' + currentDate;
          if (currentSignupVariant !== 'playable') {
            url += '&email=' + currentEmail;
          }
          if (currentSignupVariant !== 'default' && currentSignupVariant !== 'playable') {
            url += '&' + currentSignupVariant + '=true';
          }
        }
        var res = await fetch(url);
        var text = await res.text();
        codeElem.textContent = text;
      } catch (err) {
        codeElem.textContent = 'Failed to load HTML source.';
      }
    }

    function setFrameWidth(width, btn) {
      var frame = document.getElementById('preview-iframe');
      if (frame) frame.style.width = width;
      document.querySelectorAll('.viewport-buttons .sub-switch-btn').forEach(function(b) {
        b.classList.remove('active');
      });
      if (btn) btn.classList.add('active');
    }

    function reloadIframe() {
      var frame = document.getElementById('preview-iframe');
      if (frame) {
        var currentSrc = frame.src;
        frame.src = 'about:blank';
        setTimeout(function() { frame.src = currentSrc; }, 50);
      }
    }

    var spoiler = document.getElementById('spoiler-word');
    if (spoiler) {
      spoiler.addEventListener('click', function() {
        spoiler.classList.toggle('revealed');
      });
    }

    var copyBtn = document.getElementById('copy-html-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', function() {
        var code = document.getElementById('code-content').textContent;
        navigator.clipboard.writeText(code).then(function() {
          showToast('Copied HTML to clipboard!');
        }).catch(function() {
          showToast('Failed to copy.');
        });
      });
    }

    var downloadBtn = document.getElementById('download-html-btn');
    if (downloadBtn) {
      downloadBtn.addEventListener('click', function() {
        var code = document.getElementById('code-content').textContent;
        var blob = new Blob([code], { type: 'text/html;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'percentimate-' + currentPage + '.html';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('Downloaded HTML file!');
      });
    }

    var resetBtn = document.getElementById('reset-state-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', async function() {
        var email = document.getElementById('email-input').value.trim();
        var puzzle = document.getElementById('puzzle-input') ? document.getElementById('puzzle-input').value.trim() : '';
        var date = document.getElementById('date-input').value.trim();
        if (!email) {
          showToast('Please enter an email to reset');
          return;
        }
        resetBtn.disabled = true;
        resetBtn.textContent = 'Resetting...';
        try {
          var targetParam = puzzle ? '&puzzle=' + encodeURIComponent(puzzle) : '&date=' + encodeURIComponent(date);
          var res = await fetch('/api/admin/reset-user-day?email=' + encodeURIComponent(email) + targetParam, {
            method: 'POST'
          });
          var data = await res.json();
          if (data.success) {
            showToast('Game state reset! Reloading...');
            reloadIframe();
          } else {
            showToast('Reset failed: ' + (data.error || 'Unknown error'));
          }
        } catch (err) {
          showToast('Error connecting to reset endpoint');
        } finally {
          resetBtn.disabled = false;
          resetBtn.textContent = 'Reset Game';
        }
      });
    }

    var seedLbBtn = document.getElementById('seed-lb-btn');
    if (seedLbBtn) {
      seedLbBtn.addEventListener('click', async function() {
        var email = document.getElementById('email-input').value.trim() || 'you@acme.co';
        var puzzle = document.getElementById('puzzle-input').value.trim();
        var date = document.getElementById('date-input').value.trim();
        seedLbBtn.disabled = true;
        try {
          var res = await fetch('/dev/api/seed-leaderboard', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: email, puzzle: puzzle, date: date })
          });
          var data = await res.json();
          if (data.success) {
            showToast(data.message || 'Seeded demo leaderboard!');
            reloadIframe();
          } else {
            showToast('Seed failed: ' + (data.error || 'Unknown error'));
          }
        } catch (err) {
          showToast('Failed to seed leaderboard');
        } finally {
          seedLbBtn.disabled = false;
        }
      });
    }

    var surveyModal = document.getElementById('survey-modal');
    var surveyModalBody = document.getElementById('survey-modal-body');
    var surveyPoolBtn = document.getElementById('survey-pool-btn');
    var closeSurveyModal = document.getElementById('close-survey-modal');

    async function renderSurveysList() {
      surveyModalBody.textContent = 'Loading survey pool...';
      try {
        var res = await fetch('/dev/api/surveys');
        var data = await res.json();
        if (!data.success || !Array.isArray(data.surveys)) {
          surveyModalBody.textContent = 'Could not load surveys.';
          return;
        }
        surveyModalBody.replaceChildren();
        data.surveys.forEach(function(s) {
          var row = document.createElement('div');
          row.className = 'survey-item-row';

          var meta = document.createElement('div');
          meta.className = 'survey-item-meta';
          var title = document.createElement('strong');
          title.textContent = s.surveyQuestion;
          var sub = document.createElement('span');
          sub.style.color = '#64748b';
          var statusText = s.scheduledForPuzzleId
            ? ('Scheduled #' + s.scheduledForPuzzleId + ' (' + s.lockedActualPercent + '%)')
            : s.graduated
            ? ('Graduated (' + (s.livePercent !== null ? s.livePercent + '% yes' : '') + ')')
            : ('Needs ' + s.remaining + ' more');
          sub.textContent = s.surveyId + ' • ' + s.totalResponses + '/100 votes • ' + statusText;
          meta.append(title, sub);

          var actions = document.createElement('div');
          actions.className = 'survey-item-actions';

          var btn99 = document.createElement('button');
          btn99.type = 'button';
          btn99.className = 'sub-switch-btn';
          btn99.textContent = '+99';
          btn99.onclick = function() { boostSurvey(s.surveyId, 99); };

          var btn100 = document.createElement('button');
          btn100.type = 'button';
          btn100.className = 'sub-switch-btn';
          btn100.textContent = '+100 (Graduate)';
          btn100.onclick = function() { boostSurvey(s.surveyId, 100); };

          actions.append(btn99, btn100);
          row.append(meta, actions);
          surveyModalBody.append(row);
        });
      } catch (err) {
        surveyModalBody.textContent = 'Error loading survey pool.';
      }
    }

    async function boostSurvey(surveyId, count) {
      try {
        var res = await fetch('/dev/api/surveys/boost', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ surveyId: surveyId, count: count, yesRatio: 0.62 })
        });
        var data = await res.json();
        showToast(data.message || 'Boosted survey votes');
        renderSurveysList();
      } catch (err) {
        showToast('Failed to boost survey');
      }
    }

    if (surveyPoolBtn && surveyModal) {
      surveyPoolBtn.addEventListener('click', function() {
        surveyModal.classList.add('open');
        surveyModal.setAttribute('aria-hidden', 'false');
        renderSurveysList();
      });
    }
    if (closeSurveyModal && surveyModal) {
      closeSurveyModal.addEventListener('click', function() {
        surveyModal.classList.remove('open');
        surveyModal.setAttribute('aria-hidden', 'true');
      });
    }

    document.querySelectorAll('.page-tab-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var page = btn.getAttribute('data-page');
        switchPage(page);
      });
    });
  </script>
</body>
</html>`
}

export const EMAIL_HTML = `<!doctype html>
<html ⚡4email data-css-strict>

<head>
    <meta charset="utf-8">
    <script async src="https://cdn.ampproject.org/v0.js"></script>
    <script async custom-element="amp-form" src="https://cdn.ampproject.org/v0/amp-form-0.1.js"></script>
    <script async custom-element="amp-bind" src="https://cdn.ampproject.org/v0/amp-bind-0.1.js"></script>
    <script async custom-element="amp-list" src="https://cdn.ampproject.org/v0/amp-list-0.1.js"></script>
    <script async custom-template="amp-mustache" src="https://cdn.ampproject.org/v0/amp-mustache-0.2.js"></script>

    <style amp4email-boilerplate>
        body {
            visibility: hidden
        }
    </style>
    <style amp-custom>
/* Josh Comeau's Modern CSS Reset (AMP4EMAIL Adapted) */
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }

        body {
            line-height: 1.3;
            font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
            background-color: #ffffff;
            color: #18181b;
            padding: 0;
            min-height: 100vh;
        }

        img,
        picture,
        video,
        canvas,
        svg {
            display: block;
            max-width: 100%;
        }

        input,
        button,
        textarea,
        select {
            font: inherit;
        }

        p,
        h1,
        h2,
        h3,
        h4,
        h5,
        h6 {
            overflow-wrap: break-word;
        }

        .email-wrapper {
            position: relative;
            z-index: 1;
            margin: 0 auto;
            max-width: 480px;
            padding: 0;
            background-color: #ffffff;
        }

        /* Top Logo & Puzzle Navbar */
        .email-top {
            display: flex;
            flex-direction: row;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            margin-bottom: 16px;
            text-align: left;
        }

        .email-logo-link {
            display: inline-block;
            line-height: 0;
            flex-shrink: 0;
        }

        .puzzle-subhead {
            display: flex;
            flex-direction: column;
            align-items: flex-end;
            text-align: right;
            gap: 1px;
            flex-shrink: 0;
            line-height: 1.25;
        }

        .puzzle-number {
            font-size: 13px;
            font-weight: 800;
            color: #18181b;
            letter-spacing: -0.2px;
        }

        .puzzle-date {
            font-size: 11px;
            font-weight: 600;
            color: #71717a;
        }

        .game-section {
            position: relative;
            margin: 0 auto 14px auto;
            max-width: 480px;
        }

        .leaderboard-section {
            position: relative;
            margin: 16px auto 0 auto;
            max-width: 480px;
        }

        .section-divider {
            border: none;
            border-top: 1px solid #e4e4e7;
            margin: 0;
        }

        /* Top Logo Header */
        .game-header {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 8px;
            margin: 0 0 6px 0;
            padding-bottom: 8px;
            text-align: center;
            font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
        }

        .logo-tiles {
            display: inline-flex;
            align-items: center;
            padding: 2px 0;
        }

        .logo-tile {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 28px;
            height: 28px;
            background-color: #fef3c7;
            color: #000000;
            font-size: 15px;
            font-weight: 800;
            border-radius: 4px;
            border: none;
            text-align: center;
            box-sizing: border-box;
            margin-right: -4px;
            box-shadow: 0 1px 0 #fde68a, 0 2px 3px rgba(0, 0, 0, 0.25);
            position: relative;
        }

        .logo-tile:last-child {
            margin-right: 0;
        }

        .logo-tile:nth-child(odd),
        .logo-tile.tile-blue,
        .logo-tile.rotate-neg {
            background-color: #fef3c7;
            transform: rotate(-8deg);
        }

        .logo-tile:nth-child(even),
        .logo-tile.tile-red,
        .logo-tile.rotate-pos {
            background-color: #fef3c7;
            transform: rotate(8deg);
        }

        .logo-badge {
            display: inline-block;
            color: #000000;
            font-size: 18px;
            font-weight: 800;
            line-height: 28px;
            letter-spacing: -0.5px;
        }

        /* AMP List Layout Reset */
        amp-list {
            display: block;
            position: relative;
            margin: 0;
            padding: 0;
        }

        amp-list>[placeholder],
        amp-list>[role="list"],
        amp-list [role="listitem"] {
            display: block;
            position: relative;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            margin: 0;
            padding: 0;
            border: 0;
            box-sizing: border-box;
        }

        .domain-badge-compact {
            background: #78350f;
            color: #ffffff;
            padding: 2px 8px;
            border-radius: 6px;
            font-weight: 700;
            font-size: 11px;
            text-transform: lowercase;
        }

        .game-body {
            padding: 0;
            overflow: hidden;
        }

        /* Feedback Status Banner */
        .message-banner {
            font-size: 12.5px;
            font-weight: 500;
            text-align: center;
            color: #52525b;
            line-height: 1.4;
            min-height: 18px;
            font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
            margin-top: 0;
            margin-bottom: 10px;
            padding: 0;
        }

        /* Definition Clue Stepper & Active Card */
        .definitions-section {
            border: 3px double #d4d4d8;
            border-radius: 12px;
            margin-bottom: 22px;
            position: relative;
            box-sizing: border-box;
            background-color: #ffffff;
            padding-top: 12px;
        }

        .definitions-header,
        .letters-header {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 6px;
        }

        .section-label {
            font-size: 11px;
            font-weight: 700;
            color: #52525b;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 4px;
            text-align: left;
            height: 22px;
            line-height: 22px;
        }

        .definitions-header .section-label,
        .letters-header .section-label {
            margin-bottom: 0;
            display: inline-block;
        }

        .clue-tabs-bar {
            display: flex;
            width: max-content;
            max-width: 100%;
            margin: 0 auto;
            gap: 6px;
            align-items: center;
            justify-content: center;
            position: relative;
            top: 12px;
            background: #ffffff;
            padding: 0 10px;
            border-radius: 999px;
            z-index: 2;
        }

        .clue-tab-btn {
            width: 24px;
            height: 24px;
            min-width: 24px;
            border-radius: 50%;
            padding: 0;
            background: #f4f4f5;
            border: none;
            font-size: 11.5px;
            font-weight: 700;
            color: #71717a;
            cursor: pointer;
            text-align: center;
            line-height: 24px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-family: inherit;
        }

        .clue-tab-btn.unlocked {
            background: #f4f4f5;
            color: #18181b;
        }

        .clue-tab-btn.locked {
            color: #a1a1aa;
            background: #f4f4f5;
        }

        .clue-tab-btn.active {
            background: #fcd34d;
            color: #000000;
            opacity: 1;
        }

        .clue-tab-btn.locked.active {
            background: #d4d4d8;
            color: #18181b;
            opacity: 1;
        }

        .active-clue-card {
            padding: 8px 16px 6px 16px;
            min-height: 84px;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .clue-content {
            width: 100%;
            text-align: center;
        }

        .clue-text {
            font-size: 16.5px;
            font-weight: 500;
            color: #09090b;
            line-height: 1.42;
            font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
            text-align: center;
        }

        .clue-text.blurred {
            color: #a1a1aa;
            letter-spacing: 2px;
            font-family: ui-monospace, SFMono-Regular, monospace;
            font-size: 12px;
            font-weight: 500;
            text-align: center;
        }

        /* Status & Wordle Mask Tiles */
        .revealed-letters-section,
        .synonyms-section {
            margin-bottom: 0;
            position: relative;
        }

        .mask-grid {
            display: flex;
            gap: 5px;
            align-items: center;
            justify-content: center;
            cursor: pointer;
        }

        .mask-tile {
            flex: 0 1 42px;
            width: 42px;
            height: 42px;
            min-width: 32px;
            max-width: 42px;
            border-radius: 6px;
            padding: 0;
            background: #ffffff;
            border: 2px solid #d4d4d8;
            font-size: 20px;
            font-weight: 800;
            color: #18181b;
            text-transform: uppercase;
            line-height: 38px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            box-sizing: border-box;
            font-family: ui-monospace, SFMono-Regular, "Roboto Mono", Menlo, Monaco, Consolas, monospace;
        }

        .mask-tile.tile-revealed {
            background: #ffffff;
            border-color: #a1a1aa;
            color: #71717a;
        }

        .mask-tile.tile-typed {
            background-color: #ffffff;
            border: 2px solid #000000;
            color: #000000;
            font-weight: 800;
            box-shadow: none;
        }

        /* Input Form Section */
        .form-container {
            margin-bottom: 0;
            position: relative;
        }

        .wordle-input-wrapper {
            position: relative;
            margin-top: -88px;
            margin-bottom: 12px;
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 5;
        }

        .hidden-guess-input {
            width: 360px;
            max-width: 100%;
            height: 42px;
            margin: 0 auto;
            background: transparent;
            border: none;
            outline: none;
            opacity: 0.001;
            color: transparent;
            caret-color: transparent;
            cursor: pointer;
            font-size: 16px;
            display: block;
        }

        .action-buttons {
            position: relative;
            z-index: 5;
            display: flex;
            justify-content: center;
            gap: 8px;
            height: 34px;
            padding-bottom: 0;
        }

        .btn {
            border: none;
            border-radius: 8px;
            padding: 8px 18px;
            font-size: 12.5px;
            font-weight: 700;
            cursor: pointer;
            text-align: center;
            line-height: 18px;
            font-family: inherit;
            white-space: nowrap;
            height: 34px;
            box-sizing: border-box;
        }

        .btn-primary {
            background: #fcd34d;
            color: #000000;
        }

        .btn-primary:hover {
            background-color: #fbbf24;
        }

        .btn-primary:active {
            opacity: 0.9;
        }

        .btn-hint {
            background: #e4e4e7;
            color: #18181b;
        }

        .btn-hint:hover {
            background-color: #d4d4d8;
        }

        .btn-hint:active {
            opacity: 0.9;
        }

        .btn:disabled,
        .btn[disabled],
        .btn-disabled {
            opacity: 0.5;
        }

        .btn-text-submitting {
            display: none;
        }

        form.amp-form-submitting .btn-primary {
            opacity: 0.6;
        }

        form.amp-form-submitting .btn-hint {
            opacity: 0.5;
        }

        form.amp-form-submitting .btn-text-default {
            display: none;
        }

        form.amp-form-submitting .btn-text-submitting {
            display: inline;
        }

        .message-banner-retry {
            cursor: pointer;
            text-decoration: underline;
        }

        /* Stats Bar */
        .stats-bar {
            display: flex;
            justify-content: space-around;
            background: #f4f4f5;
            padding: 6px;
            border-radius: 6px;
            font-size: 11px;
            font-weight: 600;
            color: #52525b;
            margin-bottom: 10px;
            border: 1px solid transparent;
        }

        .stats-val {
            color: #52525b;
            font-weight: 800;
        }

        /* Play & Win State Containers */
        .state-container {
            position: relative;
            box-sizing: border-box;
        }

        .play-state-container {
            position: relative;
            z-index: 1;
            padding-bottom: 46px;
            box-sizing: border-box;
        }

        .win-state-container {
            position: relative;
            z-index: 20;
            min-height: 128px;
            background-color: #ffffff;
            display: flex;
            flex-direction: column;
            justify-content: center;
            gap: 10px;
            box-sizing: border-box;
        }

        .win-state-container[hidden],
        .play-state-container[hidden],
        .form-container[hidden],
        .how-to-play[hidden],
        .leaderboard-items[hidden],
        .leaderboard-lock-banner[hidden],
        .clue-text-static[hidden],
        .clue-text-live[hidden],
        .leaderboard-item[hidden],
        .leaderboard-empty[hidden],
        .solo-domain-nudge[hidden],
        .streak-text[hidden] {
            display: none;
        }

        .win-score-card {
            position: relative;
            overflow: hidden;
            border: none;
            border-radius: 0;
            background-color: transparent;
            padding: 8px 16px 10px 16px;
            text-align: center;
            box-sizing: border-box;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
        }

        .win-congrats-title {
            position: relative;
            z-index: 2;
            font-size: 24px;
            font-weight: 900;
            color: #09090b;
            line-height: 1.2;
            letter-spacing: -0.4px;
            margin-bottom: 10px;
        }

        .win-score-pill {
            position: relative;
            z-index: 2;
            display: inline-flex;
            align-items: baseline;
            justify-content: center;
            gap: 4px;
            background-color: #fcd34d;
            color: #000000;
            padding: 6px 18px;
            border-radius: 999px;
            margin-bottom: 10px;
        }

        .win-score-number {
            font-size: 28px;
            font-weight: 900;
            line-height: 1.1;
            letter-spacing: -0.5px;
        }

        .win-score-unit {
            font-size: 14px;
            font-weight: 800;
            text-transform: uppercase;
        }

        .win-score-sub {
            position: relative;
            z-index: 2;
            font-size: 13px;
            font-weight: 500;
            color: #52525b;
            line-height: 1.3;
        }

        /* Victory Card (Legacy) */
        .win-card {
            background: #18181b;
            border: 1px solid #27272a;
            border-radius: 10px;
            padding: 10px 12px;
            text-align: center;
            margin-bottom: 8px;
        }

        .win-title {
            font-size: 17px;
            font-weight: 900;
            color: #ffffff;
            margin-bottom: 2px;
        }

        .win-score {
            font-size: 13px;
            color: #d4d4d8;
            font-weight: 700;
            margin-bottom: 6px;
        }

        .share-box {
            background: #27272a;
            border: 1px dashed #71717a;
            border-radius: 6px;
            padding: 6px 8px;
            font-family: monospace;
            font-size: 11px;
            color: #f4f4f5;
            text-align: left;
            white-space: pre-wrap;
            word-break: break-all;
        }

        /* Subscribe Banner Box */
        .subscribe-banner {
            background: #78350f;
            border: 1px solid #92400e;
            border-radius: 8px;
            padding: 10px;
            margin-bottom: 10px;
        }

        .subscribe-header {
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .subscribe-icon {
            font-size: 18px;
            flex-shrink: 0;
        }

        .subscribe-title {
            font-size: 12px;
            font-weight: 800;
            color: #ffffff;
        }

        .subscribe-desc {
            font-size: 11px;
            color: #fef3c7;
            margin-top: 1px;
            line-height: 1.2;
        }

        .btn-subscribe {
            background: #fcd34d;
            color: #000000;
            width: 100%;
        }

        /* Card Title */
        .card-title {
            font-size: 13px;
            font-weight: 800;
            color: #18181b;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 12px;
            text-align: center;
        }

        .leaderboard-card-title {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
        }

        /* Leaderboard & How to Play */
        .leaderboard-section .leaderboard-container {
            position: relative;
            height: 222px;
            box-sizing: border-box;
        }

        .how-to-play,
        .leaderboard-items {
            height: 100%;
            padding: 0;
            box-sizing: border-box;
        }

        .leaderboard-items {
            display: flex;
            flex-direction: column;
        }

        .leaderboard-body {
            flex: 1;
            min-height: 0;
            overflow-y: auto;
            box-sizing: border-box;
        }

        .how-to-play-title,
        .leaderboard-title {
            font-size: 13px;
            font-weight: 800;
            color: #18181b;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 10px;
            text-align: left;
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
            color: #52525b;
            text-align: left;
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
            background-color: #fcd34d;
            color: #000000;
            font-size: 11px;
            font-weight: 800;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            line-height: 1;
            flex-shrink: 0;
        }

        .leaderboard-blur-content {
            opacity: 0.15;
            filter: blur(4px);
            max-height: 180px;
            overflow: hidden;
        }

        .leaderboard-lock-banner {
            position: absolute;
            top: 50%;
            left: 12px;
            right: 12px;
            transform: translateY(-50%);
            background: rgba(255, 255, 255, 0.95);
            border: 1px solid #71717a;
            border-radius: 8px;
            padding: 8px 12px;
            color: #18181b;
            text-align: center;
            z-index: 10;
        }

        .leaderboard-lock-title {
            font-size: 11.5px;
            font-weight: 700;
            color: #18181b;
            line-height: 1.35;
            margin-bottom: 6px;
        }

        .leaderboard-lock-sub {
            font-size: 10.5px;
            font-weight: 500;
            color: #71717a;
            line-height: 1.45;
        }

        .leaderboard-lock-sub strong {
            font-weight: 700;
            color: #18181b;
        }

        .leaderboard-domain-tag,
        .leaderboard-pill {
            display: inline;
            background: #ffffff;
            border: 1px solid #d4d4d8;
            border-radius: 3px;
            padding: 0 4px 1px 4px;
            font-size: inherit;
            font-weight: 700;
            color: #18181b;
            box-shadow: 0 1px 1px rgba(0, 0, 0, 0.05);
            white-space: nowrap;
        }

        .leaderboard-pill-primary {
            background-color: #bfdbfe;
            border-color: #93c5fd;
            color: #000000;
        }

        .leaderboard-lock-hint {
            font-size: 10px;
            font-weight: 500;
            color: #71717a;
            margin-top: 5px;
            line-height: 1.45;
        }

        .leaderboard-lock-link {
            color: #18181b;
            text-decoration: underline;
            font-weight: 600;
        }

        .leaderboard-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 4px 8px;
            font-size: 12px;
            border-radius: 6px;
        }

        .leaderboard-item.current-player {
            background-color: #bfdbfe;
        }

        .leaderboard-item.current-player .player-email {
            color: #000000;
        }

        .leaderboard-item.current-player .player-score {
            color: #3f3f46;
        }

        .leaderboard-item.current-player .rank-number {
            color: #3f3f46;
        }

        .leaderboard-item:last-child {
            border-bottom: none;
        }

        .rank-number {
            font-weight: 700;
            width: 24px;
            flex-shrink: 0;
            color: #71717a;
        }

        .player-email {
            flex: 1;
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            margin-right: 8px;
            font-weight: 600;
            color: #18181b;
        }

        .player-score {
            font-weight: 500;
            color: #71717a;
            font-size: 11px;
            flex-shrink: 0;
            white-space: nowrap;
        }

        .streak-text {
            background-color: #ffffff;
            color: #ea580c;
            padding: 1px 4px;
            margin-right: 2px;
            border-radius: 3px;
            font-weight: 600;
            line-height: 1;
        }

        .solo-domain-nudge {
            margin-top: 8px;
            padding: 6px 10px;
            background-color: #ffffff;
            border: 1px dashed #d4d4d8;
            border-radius: 6px;
            font-size: 11px;
            font-weight: 600;
            color: #52525b;
            text-align: center;
            line-height: 1.35;
        }

        .leaderboard-empty {
            text-align: center;
            color: #64748b;
            padding: 8px;
        }

        /* Ticket Stub Divider */
        .ticket-stub-divider {
            display: none;
        }

        .stub-notch {
            display: none;
        }

        .stub-dashed-line {
            display: none;
        }

        /* Mini Tutorial (Clean inline single-line layout under logo) */
        .mini-tutorial {
            max-height: 40px;
            box-sizing: border-box;
            margin: 0;
            padding: 4px 0;
            text-align: center;
            font-size: 10.5px;
            line-height: 1.3;
            color: #52525b;
            overflow: hidden;
        }

        .mini-tutorial strong {
            color: #18181b;
            font-weight: 700;
        }

        .footer {
            display: flex;
            flex-wrap: wrap;
            align-items: flex-start;
            justify-content: space-between;
            gap: 14px 16px;
            padding: 18px 0 4px 0;
            text-align: left;
            font-size: 11.5px;
            color: #71717a;
            font-weight: 500;
            line-height: 1.4;
        }

        .footer-col {
            flex: 1 1 110px;
            min-width: 0;
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            gap: 4px;
            text-align: left;
        }

        .footer-col-title {
            font-size: 10.5px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            color: #18181b;
            margin-bottom: 2px;
            text-align: left;
        }

        .account-link {
            color: #52525b;
            text-decoration: none;
            display: inline-block;
            font-size: 11.5px;
            font-weight: 500;
            line-height: 1.45;
            text-align: left;
        }

        .account-link:hover {
            color: #18181b;
            text-decoration: underline;
        }

        /* Updates & Patch Notes Strip */
        .news-ticker-container {
            width: 100%;
            margin: 12px 0 0 0;
            padding: 0;
            box-sizing: border-box;
            flex-shrink: 0;
        }

        .news-ticker-box {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            width: 100%;
            padding: 9px 0;
            background-color: transparent;
            border-top: 1px solid #e4e4e7;
            border-bottom: 1px solid #e4e4e7;
            border-left: none;
            border-right: none;
            border-radius: 0;
            text-align: left;
            box-sizing: border-box;
        }

        .news-ticker-content {
            display: flex;
            align-items: center;
            gap: 6px;
            min-width: 0;
            overflow: hidden;
            text-align: left;
        }

        .news-ticker-badge {
            display: inline-block;
            padding: 1px 6px;
            border-radius: 4px;
            background-color: #bfdbfe;
            color: #000000;
            font-size: 9.5px;
            font-weight: 800;
            letter-spacing: 0.4px;
            text-transform: uppercase;
            line-height: 1.4;
            flex-shrink: 0;
            white-space: nowrap;
        }

        .news-ticker-text {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            color: #18181b;
            font-weight: 600;
            font-size: 11px;
            line-height: 1.3;
        }

        .news-ticker-link {
            color: #2563eb;
            font-size: 11px;
            font-weight: 600;
            line-height: 1.3;
            text-decoration: underline;
            white-space: nowrap;
            flex-shrink: 0;
        }

        .news-ticker-link:hover {
            color: #1d4ed8;
        }
    </style>
</head>

<body>
    <div class="email-wrapper">
        <!-- Top Logo & Puzzle Navbar -->
        <div class="email-top">
            <a href="https://inboxed.fun" class="email-logo-link" target="_blank" aria-label="inboxed.fun">
                <amp-img src="https://inboxed.fun/logo-new.png" width="120" height="42" layout="fixed" alt="inboxed.fun" data-hero noloading></amp-img>
            </a>
            <div class="puzzle-subhead">
                <span class="puzzle-number">Puzzle #USER_PUZZLE_ID_PLACEHOLDER</span>
                <span class="puzzle-date">Aug 5, 2026</span>
            </div>
        </div>

        <!--
        <h4 class="game-header" aria-label="Inboxed">
            <span class="logo-tiles">
                <span class="logo-tile rotate-neg tile-blue">I</span>
                <span class="logo-tile rotate-pos tile-red">N</span>
                <span class="logo-tile rotate-neg tile-blue">B</span>
                <span class="logo-tile rotate-pos tile-red">O</span>
                <span class="logo-tile rotate-neg tile-blue">X</span>
                <span class="logo-tile rotate-pos tile-red">E</span>
                <span class="logo-tile rotate-neg tile-blue">D</span>
            </span>
        </h4>
        -->

        <!-- Dynamic State Store for interactive binding & hiding form on win -->
        <amp-state id="gameState">
            <script type="application/json">
                {
                    "hasWon": false,
                    "score": 0,
                    "winTitle": "",
                    "shareText": "",
                    "wordLength": 7,
                    "version": 0
                }
            </script>
        </amp-state>

        <!-- Form Submission State to prevent concurrent double-submits / hint clicks -->
        <amp-state id="uiState">
            <script type="application/json">
                {
                    "submitting": false
                }
            </script>
        </amp-state>

        <!-- Active Clue Selection State -->
        <amp-state id="clueView">
            <script type="application/json">
                {}
            </script>
        </amp-state>

        <!-- Live Typed Word State for Real-Time Wordle Tile Rendering -->
        <amp-state id="typed">
            <script type="application/json">
                {
                    "word": ""
                }
            </script>
        </amp-state>


        <!-- 1. Main Game (State 1: Active Game | State 2: Congrats + Score + Share Card) -->
        <div class="game-section">
            <div class="game-body">
                <!-- Dynamic State Section - fetched fresh on every email open -->
                <amp-list id="stateList" layout="container" diffable
                    src="https://inboxed.fun/api/state?email=USER_EMAIL_PLACEHOLDER&date=USER_DATE_PLACEHOLDER&puzzle=USER_PUZZLE_ID_PLACEHOLDER">
                    <template type="amp-mustache">
                        <div class="state-container">
                            {{#hasWon}}
                            <div class="win-state-container">
                                <div class="win-score-card">
                                    <div class="win-congrats-title" [text]="gameState.winTitle || '{{winTitle}}'">{{winTitle}}</div>
                                    <div class="win-score-pill">
                                        <span class="win-score-number">{{score}}</span>
                                        <span class="win-score-unit">pts</span>
                                    </div>
                                    <div class="win-score-sub">{{lastMessage}}</div>
                                </div>
                            </div>
                            {{/hasWon}}
                            {{^hasWon}}
                            <div class="win-state-container" hidden [hidden]="!gameState.hasWon">
                                <div class="win-score-card">
                                    <div class="win-congrats-title" [text]="gameState.winTitle || (gameState.guessCount > 4 ? 'Close one! 😅' : (gameState.guessCount > 2 ? 'Nicely done! 👏' : 'You killed it! 🎉'))">{{winTitle}}</div>
                                    <div class="win-score-pill">
                                        <span class="win-score-number" [text]="gameState.score || '{{score}}'">{{score}}</span>
                                        <span class="win-score-unit">pts</span>
                                    </div>
                                    <div class="win-score-sub" [text]="gameState.lastMessage || '{{lastMessage}}'">{{lastMessage}}</div>
                                </div>
                            </div>
                            <div class="play-state-container" [hidden]="gameState.hasWon">
                                <div class="definitions-section">
                                    <div class="active-clue-card">
                                        {{#definitions}}
                                        <div class="clue-content"
                                            [hidden]="(clueView.activeClue || {{revealedCount}}) != {{num}}">
                                            <div class="clue-text {{^isRevealed}}blurred{{/isRevealed}}"
                                                [class]="'clue-text' + ((gameState.revealedCount || {{revealedCount}}) >= {{num}} ? '' : ' blurred')">
                                                <span class="clue-text-static" [hidden]="gameState.definitions != null">{{text}}</span>
                                                <span class="clue-text-live" hidden [hidden]="gameState.definitions == null" [text]="(gameState.definitions && gameState.definitions[{{index}}]) ? gameState.definitions[{{index}}].text : ''"></span>
                                            </div>
                                        </div>
                                        {{/definitions}}
                                    </div>
                                    <div class="clue-tabs-bar">
                                        {{#definitions}}
                                        <button type="button"
                                            class="clue-tab-btn {{#isRevealed}}unlocked{{/isRevealed}}{{^isRevealed}}locked{{/isRevealed}} {{#isLatest}}active{{/isLatest}}"
                                            [class]="'clue-tab-btn ' + ((gameState.revealedCount || {{revealedCount}}) >= {{num}} ? 'unlocked' : 'locked') + ((clueView.activeClue || {{revealedCount}}) == {{num}} ? ' active' : '')"
                                            on="tap:AMP.setState({ clueView: { activeClue: {{num}} } })">
                                            {{num}}
                                        </button>
                                        {{/definitions}}
                                    </div>
                                </div>

                                <div class="message-banner {{#hasWon}}message-banner-win{{/hasWon}}"
                                    [class]="'message-banner' + (gameState.hasWon ? ' message-banner-win' : '')"
                                    [text]="gameState.lastMessage || '{{lastMessage}}'">{{lastMessage}}</div>

                                <div class="revealed-letters-section">
                                    <label for="guess-input" class="mask-grid" aria-label="Wordle Guess Tiles">
                                        {{#formattedLetterMask}}
                                        <span class="mask-tile {{#isRevealed}}tile-revealed{{/isRevealed}}"
                                            [class]="'mask-tile ' + ((typed.word || '').slice({{index}}, {{indexNext}}) ? 'tile-typed' : ((gameState.letterMask && gameState.letterMask[{{index}}] != '_') ? 'tile-revealed' : '{{#isRevealed}}tile-revealed{{/isRevealed}}'))"
                                            [text]="(typed.word || '').slice({{index}}, {{indexNext}}) || ((gameState.letterMask && gameState.letterMask[{{index}}] != '_') ? gameState.letterMask[{{index}}] : '{{char}}')">{{char}}</span>
                                        {{/formattedLetterMask}}
                                    </label>
                                </div>
                            </div>
                            {{/hasWon}}
                        </div>
                    </template>
                    <div placeholder>
                        <div class="state-container">
                            <div class="win-state-container" hidden [hidden]="!gameState.hasWon">
                                <div class="win-score-card">
                                    <div class="win-congrats-title" [text]="gameState.winTitle || (gameState.guessCount > 4 ? 'Close one! 😅' : (gameState.guessCount > 2 ? 'Nicely done! 👏' : 'You killed it! 🎉'))">You killed it! 🎉</div>
                                    <div class="win-score-pill">
                                        <span class="win-score-number" [text]="gameState.score || 0">0</span>
                                        <span class="win-score-unit">pts</span>
                                    </div>
                                    <div class="win-score-sub" [text]="gameState.lastMessage || 'Puzzle solved!'">Puzzle solved!</div>
                                </div>
                            </div>
                            <div class="play-state-container" [hidden]="gameState.hasWon">
                                <div class="definitions-section">
                                    __PLACEHOLDER_DEFS__
                                </div>
                                <div class="message-banner" [text]="gameState.lastMessage || 'Guess the word!'">Guess the word!</div>
                                <div class="revealed-letters-section">
                                    <label for="guess-input" class="mask-grid" aria-label="Wordle Guess Tiles">
                                        __PLACEHOLDER_MASK_TILES__
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div fallback>
                        <div class="state-container">
                            <div class="play-state-container" [hidden]="gameState.hasWon">
                                <div class="definitions-section">
                                    __PLACEHOLDER_DEFS__
                                </div>
                                <div class="message-banner message-banner-retry" role="button" tabindex="0" on="tap:stateList.refresh" [text]="gameState.lastMessage || 'Connection issue &bull; Tap to reconnect'">Connection issue &bull; Tap to reconnect</div>
                                <div class="revealed-letters-section">
                                    <label for="guess-input" class="mask-grid" aria-label="Wordle Guess Tiles">
                                        __PLACEHOLDER_MASK_TILES__
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>
                </amp-list>

                <!-- Input Form Section - Placed outside amp-list to prevent Gmail AMP Sanitizer DOM rejection -->
                <div class="form-container" [hidden]="gameState.hasWon">
                    <form id="guess-form" method="POST"
                        action-xhr="https://inboxed.fun/api/guess?email=USER_EMAIL_PLACEHOLDER&date=USER_DATE_PLACEHOLDER&domain=USER_DOMAIN_PLACEHOLDER&puzzle=USER_PUZZLE_ID_PLACEHOLDER"
                        on="submit:AMP.setState({ uiState: { submitting: true } });
                            submit-success:AMP.setState({ gameState: (!gameState.version || (event.response.version && event.response.version >= gameState.version)) ? event.response : gameState, clueView: { activeClue: event.response.hasWon ? (clueView.activeClue || 1) : event.response.revealedCount }, typed: { word: '' }, uiState: { submitting: false } }),guess-form.clear;
                            submit-error:AMP.setState({ gameState: { lastMessage: (event.response && (event.response.lastMessage || event.response.error)) ? (event.response.lastMessage || event.response.error) : 'Connection issue — tap Submit Guess to try again.' }, uiState: { submitting: false } })">

                        <input type="hidden" name="email" value="USER_EMAIL_PLACEHOLDER">
                        <input type="hidden" name="date" value="USER_DATE_PLACEHOLDER">
                        <input type="hidden" name="domain" value="USER_DOMAIN_PLACEHOLDER">
                        <input type="hidden" name="puzzle" value="USER_PUZZLE_ID_PLACEHOLDER">

                        <div class="wordle-input-wrapper">
                            <input type="text" id="guess-input" name="user-guess" class="hidden-guess-input"
                                placeholder=" " autocomplete="off" required aria-label="Enter word guess"
                                maxlength="7" [maxlength]="gameState.wordLength || 7"
                                on="input-throttled:AMP.setState({ typed: { word: event.value.toUpperCase().slice(0, gameState.wordLength || 7) } })">
                        </div>

                        <div class="action-buttons">
                            <button type="button" class="btn btn-hint"
                                [disabled]="uiState.submitting"
                                [class]="'btn btn-hint' + (uiState.submitting ? ' btn-disabled' : '')"
                                on="tap:AMP.setState({ uiState: { submitting: true } }),hint-form.submit">
                                Letter Hint
                            </button>
                            <button type="submit" class="btn btn-primary"
                                [disabled]="uiState.submitting"
                                [class]="'btn btn-primary' + (uiState.submitting ? ' btn-disabled' : '')">
                                <span class="btn-text-default">Submit Guess</span>
                                <span class="btn-text-submitting">Submitting...</span>
                            </button>
                        </div>
                    </form>

                    <!-- Hidden Form for Letter Hint Button -->
                    <form id="hint-form" method="POST"
                        action-xhr="https://inboxed.fun/api/hint?email=USER_EMAIL_PLACEHOLDER&date=USER_DATE_PLACEHOLDER&puzzle=USER_PUZZLE_ID_PLACEHOLDER"
                        hidden
                        on="submit-success:AMP.setState({ gameState: (!gameState.version || (event.response.version && event.response.version >= gameState.version)) ? event.response : gameState, uiState: { submitting: false } });
                            submit-error:AMP.setState({ gameState: { lastMessage: (event.response && (event.response.lastMessage || event.response.error)) ? (event.response.lastMessage || event.response.error) : 'Connection issue — tap Letter Hint to try again.' }, uiState: { submitting: false } })">
                        <input type="hidden" name="email" value="USER_EMAIL_PLACEHOLDER">
                        <input type="hidden" name="date" value="USER_DATE_PLACEHOLDER">
                        <input type="hidden" name="puzzle" value="USER_PUZZLE_ID_PLACEHOLDER">
                    </form>
                </div>
            </div>
        </div>

        <hr class="section-divider">

        <!-- 2. How to Play (State 1) / Organization Leaderboard (State 2) -->
        <div class="leaderboard-section">
            <amp-list id="leaderboardList" layout="container" diffable
                src="https://inboxed.fun/api/leaderboard?domain=USER_DOMAIN_PLACEHOLDER&email=USER_EMAIL_PLACEHOLDER&puzzleId=USER_PUZZLE_ID_PLACEHOLDER&date=USER_DATE_PLACEHOLDER">
                <template type="amp-mustache">
                    <div class="leaderboard-container">
                        {{#hasWon}}
                        <div class="leaderboard-items">
                            <div class="leaderboard-body">
                                <div class="leaderboard-title">{{leaderboardTitle}}</div>
                                {{#players}}
                                <div class="leaderboard-item {{#isCurrentPlayer}}current-player{{/isCurrentPlayer}}">
                                    <span class="rank-number">#{{rank}}</span>
                                    <span class="player-email">{{displayEmail}}</span>
                                    <span class="player-score">{{#hasStreak}}<span class="streak-text">{{streakBadge}}</span> {{/hasStreak}}{{score}}</span>
                                </div>
                                {{/players}}
                                {{^players}}
                                <div class="leaderboard-empty">No scores recorded for
                                    this domain yet today!</div>
                                {{/players}}
                                {{#isSoloDomainPlayer}}
                                <div class="solo-domain-nudge">{{soloNudgeText}}</div>
                                {{/isSoloDomainPlayer}}
                            </div>
                            <!-- Updates / Patch Notes Card -->
                            <div class="news-ticker-container">
                                <div class="news-ticker-box">
                                    <span class="news-ticker-content">
                                        <span class="news-ticker-badge">Update</span>
                                        <span class="news-ticker-text">Puzzles will now only send on weekdays + streak updates!</span>
                                    </span>
                                    <a href="https://inboxed.fun/updates" class="news-ticker-link" target="_blank" aria-label="Update: Puzzles will now only send on weekdays + streak updates!">Read more</a>
                                </div>
                            </div>
                        </div>
                        {{/hasWon}}
                        {{^hasWon}}
                        <div class="how-to-play" [hidden]="gameState.hasWon">
                            <div class="how-to-play-title">How to Play</div>
                            <div class="how-to-play-list">
                                <div class="how-to-play-item">
                                    <span class="how-to-play-bullet">1</span>
                                    <span class="how-to-play-text"><strong>Guess the word</strong> that matches the definition clue by typing in the tiles.</span>
                                </div>
                                <div class="how-to-play-item">
                                    <span class="how-to-play-bullet">2</span>
                                    <span class="how-to-play-text"><strong>Misses unlock clues:</strong> Wrong guesses reveal the next definition (-100 pts, or -25 pts for synonyms).</span>
                                </div>
                                <div class="how-to-play-item">
                                    <span class="how-to-play-bullet">3</span>
                                    <span class="how-to-play-text"><strong>Use Letter Hints</strong> anytime to reveal the next missing letter (-150 pts).</span>
                                </div>
                                <div class="how-to-play-item">
                                    <span class="how-to-play-bullet">4</span>
                                    <span class="how-to-play-text"><strong>Compete &amp; rank:</strong> Currently playing in the <strong>USER_DOMAIN_PLACEHOLDER</strong> leaderboard.</span>
                                </div>
                            </div>
                        </div>
                        <div class="leaderboard-items leaderboard-items-pending" hidden [hidden]="!gameState.hasWon">
                            <div class="leaderboard-body">
                                <div class="leaderboard-title" [text]="(gameState.leaderboard && gameState.leaderboard.leaderboardTitle) ? gameState.leaderboard.leaderboardTitle : '{{leaderboardTitle}}'">{{leaderboardTitle}}</div>
                                <div class="leaderboard-item" hidden
                                    [hidden]="!(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[0])"
                                    [class]="'leaderboard-item' + ((gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[0] && gameState.leaderboard.players[0].isCurrentPlayer) ? ' current-player' : '')">
                                    <span class="rank-number" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[0]) ? ('#' + gameState.leaderboard.players[0].rank) : ''"></span>
                                    <span class="player-email" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[0]) ? gameState.leaderboard.players[0].displayEmail : ''"></span>
                                    <span class="player-score"><span class="streak-text" hidden [hidden]="!(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[0] && gameState.leaderboard.players[0].hasStreak)" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[0] && gameState.leaderboard.players[0].streakBadge) ? gameState.leaderboard.players[0].streakBadge : ''"></span><span [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[0]) ? gameState.leaderboard.players[0].score : ''"></span></span>
                                </div>
                                <div class="leaderboard-item" hidden
                                    [hidden]="!(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[1])"
                                    [class]="'leaderboard-item' + ((gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[1] && gameState.leaderboard.players[1].isCurrentPlayer) ? ' current-player' : '')">
                                    <span class="rank-number" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[1]) ? ('#' + gameState.leaderboard.players[1].rank) : ''"></span>
                                    <span class="player-email" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[1]) ? gameState.leaderboard.players[1].displayEmail : ''"></span>
                                    <span class="player-score"><span class="streak-text" hidden [hidden]="!(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[1] && gameState.leaderboard.players[1].hasStreak)" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[1] && gameState.leaderboard.players[1].streakBadge) ? gameState.leaderboard.players[1].streakBadge : ''"></span><span [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[1]) ? gameState.leaderboard.players[1].score : ''"></span></span>
                                </div>
                                <div class="leaderboard-item" hidden
                                    [hidden]="!(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[2])"
                                    [class]="'leaderboard-item' + ((gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[2] && gameState.leaderboard.players[2].isCurrentPlayer) ? ' current-player' : '')">
                                    <span class="rank-number" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[2]) ? ('#' + gameState.leaderboard.players[2].rank) : ''"></span>
                                    <span class="player-email" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[2]) ? gameState.leaderboard.players[2].displayEmail : ''"></span>
                                    <span class="player-score"><span class="streak-text" hidden [hidden]="!(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[2] && gameState.leaderboard.players[2].hasStreak)" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[2] && gameState.leaderboard.players[2].streakBadge) ? gameState.leaderboard.players[2].streakBadge : ''"></span><span [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[2]) ? gameState.leaderboard.players[2].score : ''"></span></span>
                                </div>
                                <div class="leaderboard-item" hidden
                                    [hidden]="!(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[3])"
                                    [class]="'leaderboard-item' + ((gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[3] && gameState.leaderboard.players[3].isCurrentPlayer) ? ' current-player' : '')">
                                    <span class="rank-number" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[3]) ? ('#' + gameState.leaderboard.players[3].rank) : ''"></span>
                                    <span class="player-email" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[3]) ? gameState.leaderboard.players[3].displayEmail : ''"></span>
                                    <span class="player-score"><span class="streak-text" hidden [hidden]="!(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[3] && gameState.leaderboard.players[3].hasStreak)" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[3] && gameState.leaderboard.players[3].streakBadge) ? gameState.leaderboard.players[3].streakBadge : ''"></span><span [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[3]) ? gameState.leaderboard.players[3].score : ''"></span></span>
                                </div>
                                <div class="leaderboard-item" hidden
                                    [hidden]="!(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[4])"
                                    [class]="'leaderboard-item' + ((gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[4] && gameState.leaderboard.players[4].isCurrentPlayer) ? ' current-player' : '')">
                                    <span class="rank-number" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[4]) ? ('#' + gameState.leaderboard.players[4].rank) : ''"></span>
                                    <span class="player-email" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[4]) ? gameState.leaderboard.players[4].displayEmail : ''"></span>
                                    <span class="player-score"><span class="streak-text" hidden [hidden]="!(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[4] && gameState.leaderboard.players[4].hasStreak)" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[4] && gameState.leaderboard.players[4].streakBadge) ? gameState.leaderboard.players[4].streakBadge : ''"></span><span [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[4]) ? gameState.leaderboard.players[4].score : ''"></span></span>
                                </div>
                                <div class="leaderboard-item" hidden
                                    [hidden]="!(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[5])"
                                    [class]="'leaderboard-item' + ((gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[5] && gameState.leaderboard.players[5].isCurrentPlayer) ? ' current-player' : '')">
                                    <span class="rank-number" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[5]) ? ('#' + gameState.leaderboard.players[5].rank) : ''"></span>
                                    <span class="player-email" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[5]) ? gameState.leaderboard.players[5].displayEmail : ''"></span>
                                    <span class="player-score"><span class="streak-text" hidden [hidden]="!(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[5] && gameState.leaderboard.players[5].hasStreak)" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[5] && gameState.leaderboard.players[5].streakBadge) ? gameState.leaderboard.players[5].streakBadge : ''"></span><span [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[5]) ? gameState.leaderboard.players[5].score : ''"></span></span>
                                </div>
                                <div class="leaderboard-empty" hidden
                                    [hidden]="!(gameState.leaderboard && (!gameState.leaderboard.players || gameState.leaderboard.players.length == 0))">No scores recorded for
                                    this domain yet today!</div>
                                <div class="solo-domain-nudge" hidden
                                    [hidden]="!(gameState.leaderboard && gameState.leaderboard.isSoloDomainPlayer)"
                                    [text]="(gameState.leaderboard && gameState.leaderboard.soloNudgeText) ? gameState.leaderboard.soloNudgeText : ''"></div>
                            </div>
                            <!-- Updates / Patch Notes Card -->
                            <div class="news-ticker-container">
                                <div class="news-ticker-box">
                                    <span class="news-ticker-content">
                                        <span class="news-ticker-badge">Update</span>
                                        <span class="news-ticker-text">Puzzles will now only send on weekdays + streak updates!</span>
                                    </span>
                                    <a href="https://inboxed.fun/updates" class="news-ticker-link" target="_blank" aria-label="Update: Puzzles will now only send on weekdays + streak updates!">Read more</a>
                                </div>
                            </div>
                        </div>
                        {{/hasWon}}
                    </div>
                </template>
                <div placeholder>
                    <div class="leaderboard-container leaderboard-placeholder">
                        <div class="how-to-play" [hidden]="gameState.hasWon">
                            <div class="how-to-play-title">How to Play</div>
                            <div class="how-to-play-list">
                                <div class="how-to-play-item">
                                    <span class="how-to-play-bullet">1</span>
                                    <span class="how-to-play-text"><strong>Guess the word</strong> that matches the definition clue by typing in the tiles.</span>
                                </div>
                                <div class="how-to-play-item">
                                    <span class="how-to-play-bullet">2</span>
                                    <span class="how-to-play-text"><strong>Misses unlock clues:</strong> Wrong guesses reveal the next definition (-100 pts, or -25 pts for synonyms).</span>
                                </div>
                                <div class="how-to-play-item">
                                    <span class="how-to-play-bullet">3</span>
                                    <span class="how-to-play-text"><strong>Use Letter Hints</strong> anytime to reveal the next missing letter (-150 pts).</span>
                                </div>
                                <div class="how-to-play-item">
                                    <span class="how-to-play-bullet">4</span>
                                    <span class="how-to-play-text"><strong>Compete &amp; rank:</strong> Currently playing in the <strong>USER_DOMAIN_PLACEHOLDER</strong> leaderboard.</span>
                                </div>
                            </div>
                        </div>
                        <div class="leaderboard-items" hidden [hidden]="!gameState.hasWon">
                            <div class="leaderboard-body">
                                <div class="leaderboard-title" [text]="(gameState.leaderboard && gameState.leaderboard.leaderboardTitle) ? gameState.leaderboard.leaderboardTitle : 'Global Leaderboard'">Global Leaderboard</div>
                                <div class="leaderboard-item" hidden
                                    [hidden]="!(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[0])"
                                    [class]="'leaderboard-item' + ((gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[0] && gameState.leaderboard.players[0].isCurrentPlayer) ? ' current-player' : '')">
                                    <span class="rank-number" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[0]) ? ('#' + gameState.leaderboard.players[0].rank) : ''"></span>
                                    <span class="player-email" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[0]) ? gameState.leaderboard.players[0].displayEmail : ''"></span>
                                    <span class="player-score"><span class="streak-text" hidden [hidden]="!(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[0] && gameState.leaderboard.players[0].hasStreak)" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[0] && gameState.leaderboard.players[0].streakBadge) ? gameState.leaderboard.players[0].streakBadge : ''"></span><span [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[0]) ? gameState.leaderboard.players[0].score : ''"></span></span>
                                </div>
                                <div class="leaderboard-item" hidden
                                    [hidden]="!(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[1])"
                                    [class]="'leaderboard-item' + ((gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[1] && gameState.leaderboard.players[1].isCurrentPlayer) ? ' current-player' : '')">
                                    <span class="rank-number" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[1]) ? ('#' + gameState.leaderboard.players[1].rank) : ''"></span>
                                    <span class="player-email" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[1]) ? gameState.leaderboard.players[1].displayEmail : ''"></span>
                                    <span class="player-score"><span class="streak-text" hidden [hidden]="!(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[1] && gameState.leaderboard.players[1].hasStreak)" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[1] && gameState.leaderboard.players[1].streakBadge) ? gameState.leaderboard.players[1].streakBadge : ''"></span><span [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[1]) ? gameState.leaderboard.players[1].score : ''"></span></span>
                                </div>
                                <div class="leaderboard-item" hidden
                                    [hidden]="!(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[2])"
                                    [class]="'leaderboard-item' + ((gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[2] && gameState.leaderboard.players[2].isCurrentPlayer) ? ' current-player' : '')">
                                    <span class="rank-number" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[2]) ? ('#' + gameState.leaderboard.players[2].rank) : ''"></span>
                                    <span class="player-email" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[2]) ? gameState.leaderboard.players[2].displayEmail : ''"></span>
                                    <span class="player-score"><span class="streak-text" hidden [hidden]="!(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[2] && gameState.leaderboard.players[2].hasStreak)" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[2] && gameState.leaderboard.players[2].streakBadge) ? gameState.leaderboard.players[2].streakBadge : ''"></span><span [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[2]) ? gameState.leaderboard.players[2].score : ''"></span></span>
                                </div>
                                <div class="leaderboard-item" hidden
                                    [hidden]="!(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[3])"
                                    [class]="'leaderboard-item' + ((gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[3] && gameState.leaderboard.players[3].isCurrentPlayer) ? ' current-player' : '')">
                                    <span class="rank-number" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[3]) ? ('#' + gameState.leaderboard.players[3].rank) : ''"></span>
                                    <span class="player-email" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[3]) ? gameState.leaderboard.players[3].displayEmail : ''"></span>
                                    <span class="player-score"><span class="streak-text" hidden [hidden]="!(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[3] && gameState.leaderboard.players[3].hasStreak)" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[3] && gameState.leaderboard.players[3].streakBadge) ? gameState.leaderboard.players[3].streakBadge : ''"></span><span [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[3]) ? gameState.leaderboard.players[3].score : ''"></span></span>
                                </div>
                                <div class="leaderboard-item" hidden
                                    [hidden]="!(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[4])"
                                    [class]="'leaderboard-item' + ((gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[4] && gameState.leaderboard.players[4].isCurrentPlayer) ? ' current-player' : '')">
                                    <span class="rank-number" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[4]) ? ('#' + gameState.leaderboard.players[4].rank) : ''"></span>
                                    <span class="player-email" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[4]) ? gameState.leaderboard.players[4].displayEmail : ''"></span>
                                    <span class="player-score"><span class="streak-text" hidden [hidden]="!(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[4] && gameState.leaderboard.players[4].hasStreak)" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[4] && gameState.leaderboard.players[4].streakBadge) ? gameState.leaderboard.players[4].streakBadge : ''"></span><span [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[4]) ? gameState.leaderboard.players[4].score : ''"></span></span>
                                </div>
                                <div class="leaderboard-item" hidden
                                    [hidden]="!(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[5])"
                                    [class]="'leaderboard-item' + ((gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[5] && gameState.leaderboard.players[5].isCurrentPlayer) ? ' current-player' : '')">
                                    <span class="rank-number" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[5]) ? ('#' + gameState.leaderboard.players[5].rank) : ''"></span>
                                    <span class="player-email" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[5]) ? gameState.leaderboard.players[5].displayEmail : ''"></span>
                                    <span class="player-score"><span class="streak-text" hidden [hidden]="!(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[5] && gameState.leaderboard.players[5].hasStreak)" [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[5] && gameState.leaderboard.players[5].streakBadge) ? gameState.leaderboard.players[5].streakBadge : ''"></span><span [text]="(gameState.leaderboard && gameState.leaderboard.players && gameState.leaderboard.players[5]) ? gameState.leaderboard.players[5].score : ''"></span></span>
                                </div>
                                <div class="leaderboard-empty" [hidden]="gameState.leaderboard != null && gameState.leaderboard.players != null && gameState.leaderboard.players.length > 0">Loading leaderboard...</div>
                                <div class="solo-domain-nudge" hidden
                                    [hidden]="!(gameState.leaderboard && gameState.leaderboard.isSoloDomainPlayer)"
                                    [text]="(gameState.leaderboard && gameState.leaderboard.soloNudgeText) ? gameState.leaderboard.soloNudgeText : ''"></div>
                            </div>
                            <!-- Updates / Patch Notes Card -->
                            <div class="news-ticker-container">
                                <div class="news-ticker-box">
                                    <span class="news-ticker-content">
                                        <span class="news-ticker-badge">Update</span>
                                        <span class="news-ticker-text">Puzzles will now only send on weekdays + streak updates!</span>
                                    </span>
                                    <a href="https://inboxed.fun/updates" class="news-ticker-link" target="_blank" aria-label="Update: Puzzles will now only send on weekdays + streak updates!">Read more</a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div fallback>
                    <div class="leaderboard-container">
                        <div class="how-to-play" [hidden]="gameState.hasWon">
                            <div class="how-to-play-title">How to Play</div>
                            <div class="how-to-play-list">
                                <div class="how-to-play-item">
                                    <span class="how-to-play-bullet">1</span>
                                    <span class="how-to-play-text"><strong>Guess the word</strong> that matches the definition clue by typing in the tiles.</span>
                                </div>
                                <div class="how-to-play-item">
                                    <span class="how-to-play-bullet">2</span>
                                    <span class="how-to-play-text"><strong>Misses unlock clues:</strong> Wrong guesses reveal the next definition (-100 pts, or -25 pts for synonyms).</span>
                                </div>
                                <div class="how-to-play-item">
                                    <span class="how-to-play-bullet">3</span>
                                    <span class="how-to-play-text"><strong>Use Letter Hints</strong> anytime to reveal the next missing letter (-150 pts).</span>
                                </div>
                                <div class="how-to-play-item">
                                    <span class="how-to-play-bullet">4</span>
                                    <span class="how-to-play-text"><strong>Compete &amp; rank:</strong> Currently playing in the <strong>USER_DOMAIN_PLACEHOLDER</strong> leaderboard.</span>
                                </div>
                            </div>
                        </div>
                        <div class="leaderboard-lock-banner message-banner-retry" hidden [hidden]="!gameState.hasWon" role="button" tabindex="0" on="tap:leaderboardList.refresh">
                            Connection issue &bull; Tap to load leaderboard
                        </div>
                    </div>
                </div>
            </amp-list>

            <div class="ticket-stub-divider" aria-hidden="true">
                <span class="stub-notch stub-notch-left"></span>
                <span class="stub-dashed-line"></span>
                <span class="stub-notch stub-notch-right"></span>
            </div>
        </div>

        <!-- Footer -->
        <div class="footer">
            <div class="footer-col">
                <div class="footer-col-title">Account</div>
                <a class="account-link" href="https://inboxed.fun/account?token=default-dev-token" target="_blank">Account &amp; Preferences</a>
                <a class="account-link" href="https://inboxed.fun/privacy" target="_blank">Privacy Policy</a>
            </div>
            <div class="footer-col">
                <div class="footer-col-title">Feedback</div>
                <a class="account-link" href="https://forms.gle/o3rAMb56i7cL1T1n8" target="_blank">Give Feedback</a>
                <a class="account-link" href="https://forms.gle/YoPVkYgR7cHwFUAP9" target="_blank">Suggest a Game</a>
            </div>
        </div>
    </div>
</body>

</html>`;

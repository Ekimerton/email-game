export const EMAIL_CSS_TEMPLATE = `:root {
            --color-white: #ffffff;
            --color-surface: #f8fafc;
            --color-row-bg: #ffffff;
            --color-ghost-bg: #f9fafb;
            --color-skeleton: #e5e7eb;
            --color-border: #e2e8f0;
            --color-input-border: #cbd5e1;
            --color-ink: #111827;
            --color-ink-secondary: #64748b;
            --color-ink-muted: #94a3b8;
            --color-brand: #0b57d0;
            --color-brand-hover: #0842a0;
            --color-brand-tint: #eff6ff;
            --color-brand-border: #2563eb;
            --color-on-brand: #ffffff;
            --color-delta: #bfdbfe;
            --color-track: #e2e8f0;
            --color-real: #16a34a;
            --color-real-text: #15803d;
            --color-error: #dc2626;
            --color-streak-bg: #fff7ed;
            --color-streak-text: #ea580c;
            --color-on-accent: #000000;
            --color-update-badge-bg: #bfdbfe;
            --color-link: #2563eb;
            --color-link-hover: #1d4ed8;
        }

        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }

        body {
            line-height: 1.35;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Helvetica, Arial, sans-serif;
            background-color: var(--color-white);
            color: var(--color-ink);
            padding: 0;
            min-height: 100vh;
        }

        img {
            display: block;
            max-width: 100%;
        }

        input,
        button {
            font: inherit;
        }

        [hidden] {
            display: none;
        }

        .email-wrapper {
            margin: 0 auto;
            max-width: 460px;
            padding: 10px 8px 12px 8px;
            background-color: var(--color-white);
        }

        /* Header */
        .email-top {
            display: flex;
            flex-direction: row;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            margin-bottom: 20px;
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
            gap: 2px;
            flex-shrink: 0;
            line-height: 1.2;
        }

        .game-brand-name {
            font-size: 14px;
            font-weight: 800;
            color: var(--color-ink);
            letter-spacing: -0.3px;
        }

        .puzzle-meta {
            font-size: 11px;
            font-weight: 600;
            color: var(--color-ink-secondary);
            font-variant-numeric: tabular-nums;
        }

        /* Main Game Stage */
        .game-stage {
            position: relative;
            margin-bottom: 16px;
        }

        .step-panel {
            position: relative;
            z-index: 5;
            width: 100%;
        }

        #step1-panel {
            padding-bottom: 18px;
        }

        .question-heading {
            font-size: 21px;
            font-weight: 800;
            line-height: 1.26;
            letter-spacing: -0.35px;
            color: var(--color-ink);
            text-align: left;
            margin-bottom: 20px;
        }

        /* Step 1 Input */
        .percent-input-row {
            display: flex;
            align-items: baseline;
            justify-content: center;
            gap: 6px;
            margin: 10px 0 22px 0;
        }

        .percent-input {
            width: 88px;
            padding: 4px 4px 6px 4px;
            border: none;
            border-bottom: 1.5px solid var(--color-input-border);
            background-color: transparent;
            color: var(--color-brand);
            font-size: 26px;
            font-weight: 800;
            text-align: center;
            outline: none;
            font-variant-numeric: tabular-nums;
        }

        .percent-input:focus {
            border-bottom-color: var(--color-brand);
        }

        .percent-symbol {
            font-size: 22px;
            font-weight: 700;
            color: var(--color-ink);
            line-height: 1;
        }

        /* Step 2 Survey Options */
        .survey-options {
            display: flex;
            flex-direction: column;
            gap: 10px;
            margin-bottom: 18px;
        }

        .survey-option {
            display: flex;
            align-items: center;
            gap: 12px;
            width: 100%;
            padding: 13px 16px;
            border: 1.5px solid var(--color-border);
            border-radius: 10px;
            background-color: var(--color-surface);
            cursor: pointer;
            text-align: left;
        }

        .survey-option:hover {
            border-color: var(--color-input-border);
        }

        .survey-option.selected {
            border-color: var(--color-brand-border);
            background-color: var(--color-brand-tint);
        }

        .survey-radio {
            width: 16px;
            height: 16px;
            margin: 0;
            flex-shrink: 0;
            cursor: pointer;
        }

        .survey-option-label {
            font-size: 14px;
            font-weight: 600;
            color: var(--color-ink);
        }

        /* Error Banner */
        .error-banner {
            font-size: 12px;
            font-weight: 600;
            color: var(--color-error);
            text-align: center;
            margin-bottom: 10px;
        }

        /* Primary Pill CTA Button */
        .btn-pill {
            display: block;
            width: 100%;
            height: 44px;
            padding: 0 20px;
            border: none;
            border-radius: 999px;
            background-color: var(--color-brand);
            color: var(--color-on-brand);
            font-size: 14px;
            font-weight: 700;
            text-align: center;
            line-height: 44px;
            cursor: pointer;
        }

        .btn-pill:hover {
            background-color: var(--color-brand-hover);
        }

        .btn-pill:disabled,
        .btn-disabled {
            opacity: 0.65;
        }

        .btn-text-submitting {
            display: none;
        }

        form.amp-form-submitting .btn-pill {
            opacity: 0.65;
        }

        form.amp-form-submitting .btn-text-default {
            display: none;
        }

        form.amp-form-submitting .btn-text-submitting {
            display: inline;
        }

        /* Step 3 Result Spectrum Bar */
        .spectrum-wrap {
            margin: 8px 0 22px 0;
            padding: 0 2px;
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
            color: var(--color-brand);
        }

        .spectrum-label-real {
            color: var(--color-real-text);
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
            background-color: var(--color-track);
        }

        .spectrum-delta {
            position: absolute;
            top: 4px;
            height: 6px;
            border-radius: 999px;
            background-color: var(--color-delta);
            z-index: 1;
        }

        .spectrum-dot {
            position: absolute;
            top: 1px;
            width: 12px;
            height: 12px;
            border-radius: 50%;
            margin-left: -6px;
            border: 2px solid var(--color-white);
            z-index: 2;
        }

        .spectrum-dot-you {
            background-color: var(--color-brand);
        }

        .spectrum-dot-real {
            background-color: var(--color-real);
        }

        /* 3-Column Result Stats */
        .stats-grid {
            display: flex;
            flex-direction: row;
            align-items: flex-start;
            justify-content: space-between;
            gap: 12px;
            padding: 2px 0 4px 0;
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
            color: var(--color-ink-secondary);
        }

        .stat-value {
            font-size: 19px;
            font-weight: 800;
            color: var(--color-ink);
            letter-spacing: -0.3px;
            font-variant-numeric: tabular-nums;
        }

        /* Reopen Hydration Overlay for Gmail Cached Emails */
        /* Keep wrapper & amp-list at z-index: auto (no stacking context) so full-height placeholder & empty state stay BEHIND .step-panel (z-index: 5), while .hydrate-card (z-index: 20) paints cleanly ON TOP when Step 2 or Step 3 is hydrated. */
        .state-hydrate-wrap {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
        }

        .state-hydrate-list {
            display: block;
            width: 100%;
        }

        .state-placeholder {
            width: 100%;
        }

        .state-placeholder-q {
            visibility: hidden;
        }

        .state-placeholder-body {
            height: 150px;
        }

        .hydrate-empty {
            height: 0;
            overflow: hidden;
        }

        .hydrate-card {
            position: relative;
            z-index: 20;
            background-color: var(--color-white);
            padding-bottom: 6px;
        }

        .hydrate-survey-card {
            display: flex;
            flex-direction: column;
            justify-content: center;
            padding-top: 4px;
            padding-bottom: 42px;
        }

        .hydrate-survey-sub {
            font-size: 13.5px;
            color: var(--color-ink-secondary);
            margin-bottom: 18px;
        }

        .server-step-survey .hydrate-survey-card,
        .server-step-result .hydrate-survey-card,
        .server-step-result .hydrate-result-card {
            display: none;
        }

        /* AMP List Normalization */
        amp-list {
            display: block;
            margin: 0;
            padding: 0;
        }

        amp-list>[role="list"],
        amp-list [role="listitem"] {
            display: block;
            position: relative;
            width: 100%;
            margin: 0;
            padding: 0;
            border: 0;
        }

        /* Section Divider */
        .section-divider {
            border: none;
            border-top: 1px solid var(--color-border);
            margin: 0 0 18px 0;
        }

        /* Leaderboard Section */
        .leaderboard-section {
            margin-bottom: 10px;
        }

        .leaderboard-heading {
            font-size: 16px;
            font-weight: 800;
            color: var(--color-ink);
            letter-spacing: -0.25px;
            margin-bottom: 12px;
            text-align: left;
        }

        .leaderboard-placeholder {
            min-height: 300px;
        }

        /* Segmented Toggle Tabs */
        .lb-tabs {
            display: flex;
            align-items: center;
            background-color: var(--color-surface);
            border: 1px solid var(--color-border);
            border-radius: 999px;
            padding: 3px;
            margin-bottom: 10px;
        }

        .lb-tab {
            flex: 1 1 0;
            height: 30px;
            border: none;
            border-radius: 999px;
            background-color: transparent;
            color: var(--color-ink-secondary);
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
            text-align: center;
            line-height: 30px;
        }

        .lb-tab.active {
            background-color: var(--color-brand);
            color: var(--color-on-brand);
        }

        .lb-tabs-ghost {
            border-color: var(--color-border);
            background-color: var(--color-ghost-bg);
        }

        .lb-tab-ghost {
            flex: 1 1 0;
            height: 28px;
            border-radius: 999px;
            font-size: 12px;
            font-weight: 600;
            color: var(--color-ink-muted);
            text-align: center;
            line-height: 28px;
        }

        .lb-tab-ghost-active {
            background-color: var(--color-skeleton);
            color: var(--color-ink-secondary);
        }

        /* Leaderboard Rows */
        .lb-rows {
            display: flex;
            flex-direction: column;
            gap: 7px;
        }

        .lb-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            padding: 8px 14px;
            border: 1px solid var(--color-border);
            border-radius: 10px;
            background-color: var(--color-row-bg);
            font-size: 13px;
        }

        .lb-row.current-player {
            border-color: var(--color-brand-border);
            background-color: var(--color-brand-tint);
        }

        .lb-row-left {
            display: flex;
            align-items: center;
            gap: 12px;
            min-width: 0;
            flex: 1;
        }

        .lb-rank {
            min-width: 18px;
            font-weight: 700;
            color: var(--color-ink-secondary);
            font-variant-numeric: tabular-nums;
            text-align: left;
            flex-shrink: 0;
        }

        .lb-row.current-player .lb-rank,
        .lb-row.current-player .lb-name,
        .lb-row.current-player .lb-score {
            color: var(--color-brand);
            font-weight: 700;
        }

        .lb-name {
            font-weight: 600;
            color: var(--color-ink);
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .lb-right {
            display: flex;
            align-items: center;
            gap: 6px;
            flex-shrink: 0;
        }

        .streak-badge {
            display: inline-block;
            padding: 1px 6px;
            border-radius: 999px;
            background-color: var(--color-streak-bg);
            color: var(--color-streak-text);
            font-size: 11px;
            font-weight: 700;
            line-height: 1.4;
        }

        .lb-score {
            font-weight: 700;
            color: var(--color-ink);
            font-variant-numeric: tabular-nums;
            white-space: nowrap;
        }

        /* Ghost Leaderboard Skeleton Rows */
        .lb-row-ghost {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            padding: 8px 14px;
            border: 1px solid var(--color-border);
            border-radius: 10px;
            background-color: var(--color-ghost-bg);
        }

        .lb-rank-ghost {
            min-width: 18px;
            font-size: 12.5px;
            font-weight: 600;
            color: var(--color-ink-muted);
            font-variant-numeric: tabular-nums;
        }

        .lb-you-ghost {
            font-size: 12.5px;
            font-weight: 600;
            color: var(--color-ink-muted);
        }

        .skeleton-pill {
            display: inline-block;
            height: 10px;
            border-radius: 999px;
            background-color: var(--color-skeleton);
        }

        .sk-w-lg {
            width: 120px;
        }

        .sk-w-md {
            width: 96px;
        }

        .sk-w-sm {
            width: 72px;
        }

        .sk-w-xs {
            width: 56px;
        }

        .sk-score {
            width: 48px;
        }

        .lb-empty-box {
            padding: 16px 14px;
            border: 1px dashed var(--color-input-border);
            border-radius: 10px;
            background-color: var(--color-surface);
            color: var(--color-ink-secondary);
            font-size: 12.5px;
            line-height: 1.45;
            text-align: center;
        }

        .solo-domain-nudge {
            margin-top: 8px;
            padding: 8px 12px;
            border: 1px dashed var(--color-input-border);
            border-radius: 8px;
            background-color: var(--color-surface);
            color: var(--color-ink-secondary);
            font-size: 11.5px;
            font-weight: 600;
            text-align: center;
        }

        .retry-banner {
            padding: 16px 14px;
            border: 1px dashed var(--color-input-border);
            border-radius: 10px;
            background-color: var(--color-surface);
            color: var(--color-ink-secondary);
            font-size: 12.5px;
            font-weight: 600;
            text-align: center;
            cursor: pointer;
        }

        /* Updates & Patch Notes Strip */
        .news-ticker-container {
            width: 100%;
            margin: 14px 0 0 0;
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
            border-top: 1px solid var(--color-border);
            border-bottom: 1px solid var(--color-border);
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
            background-color: var(--color-update-badge-bg);
            color: var(--color-on-accent);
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
            color: var(--color-ink);
            font-weight: 600;
            font-size: 11px;
            line-height: 1.3;
        }

        .news-ticker-link {
            color: var(--color-link);
            font-size: 11px;
            font-weight: 600;
            line-height: 1.3;
            text-decoration: underline;
            white-space: nowrap;
            flex-shrink: 0;
        }

        .news-ticker-link:hover {
            color: var(--color-link-hover);
        }

        /* Footer & Source Attribution */
        .footer {
            display: flex;
            flex-wrap: wrap;
            align-items: flex-start;
            justify-content: space-between;
            gap: 16px;
            padding: 6px 0 12px 0;
            text-align: left;
        }

        .footer-col {
            flex: 1 1 130px;
            min-width: 0;
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            gap: 5px;
        }

        .footer-col-title {
            font-size: 11px;
            font-weight: 800;
            color: var(--color-ink);
            margin-bottom: 2px;
        }

        .account-link {
            color: var(--color-ink-secondary);
            text-decoration: none;
            font-size: 11.5px;
            font-weight: 500;
            line-height: 1.4;
        }

        .account-link:hover {
            color: var(--color-ink);
            text-decoration: underline;
        }

        .data-source-note {
            margin-top: 6px;
            text-align: center;
            font-size: 11px;
            font-weight: 500;
            color: var(--color-ink-muted);
            line-height: 1.4;
        }

        .p-0{left:0%}
.p-1{left:1%}
.p-2{left:2%}
.p-3{left:3%}
.p-4{left:4%}
.p-5{left:5%}
.p-6{left:6%}
.p-7{left:7%}
.p-8{left:8%}
.p-9{left:9%}
.p-10{left:10%}
.p-11{left:11%}
.p-12{left:12%}
.p-13{left:13%}
.p-14{left:14%}
.p-15{left:15%}
.p-16{left:16%}
.p-17{left:17%}
.p-18{left:18%}
.p-19{left:19%}
.p-20{left:20%}
.p-21{left:21%}
.p-22{left:22%}
.p-23{left:23%}
.p-24{left:24%}
.p-25{left:25%}
.p-26{left:26%}
.p-27{left:27%}
.p-28{left:28%}
.p-29{left:29%}
.p-30{left:30%}
.p-31{left:31%}
.p-32{left:32%}
.p-33{left:33%}
.p-34{left:34%}
.p-35{left:35%}
.p-36{left:36%}
.p-37{left:37%}
.p-38{left:38%}
.p-39{left:39%}
.p-40{left:40%}
.p-41{left:41%}
.p-42{left:42%}
.p-43{left:43%}
.p-44{left:44%}
.p-45{left:45%}
.p-46{left:46%}
.p-47{left:47%}
.p-48{left:48%}
.p-49{left:49%}
.p-50{left:50%}
.p-51{left:51%}
.p-52{left:52%}
.p-53{left:53%}
.p-54{left:54%}
.p-55{left:55%}
.p-56{left:56%}
.p-57{left:57%}
.p-58{left:58%}
.p-59{left:59%}
.p-60{left:60%}
.p-61{left:61%}
.p-62{left:62%}
.p-63{left:63%}
.p-64{left:64%}
.p-65{left:65%}
.p-66{left:66%}
.p-67{left:67%}
.p-68{left:68%}
.p-69{left:69%}
.p-70{left:70%}
.p-71{left:71%}
.p-72{left:72%}
.p-73{left:73%}
.p-74{left:74%}
.p-75{left:75%}
.p-76{left:76%}
.p-77{left:77%}
.p-78{left:78%}
.p-79{left:79%}
.p-80{left:80%}
.p-81{left:81%}
.p-82{left:82%}
.p-83{left:83%}
.p-84{left:84%}
.p-85{left:85%}
.p-86{left:86%}
.p-87{left:87%}
.p-88{left:88%}
.p-89{left:89%}
.p-90{left:90%}
.p-91{left:91%}
.p-92{left:92%}
.p-93{left:93%}
.p-94{left:94%}
.p-95{left:95%}
.p-96{left:96%}
.p-97{left:97%}
.p-98{left:98%}
.p-99{left:99%}
.p-100{left:100%}
.w-0{width:0%}
.w-1{width:1%}
.w-2{width:2%}
.w-3{width:3%}
.w-4{width:4%}
.w-5{width:5%}
.w-6{width:6%}
.w-7{width:7%}
.w-8{width:8%}
.w-9{width:9%}
.w-10{width:10%}
.w-11{width:11%}
.w-12{width:12%}
.w-13{width:13%}
.w-14{width:14%}
.w-15{width:15%}
.w-16{width:16%}
.w-17{width:17%}
.w-18{width:18%}
.w-19{width:19%}
.w-20{width:20%}
.w-21{width:21%}
.w-22{width:22%}
.w-23{width:23%}
.w-24{width:24%}
.w-25{width:25%}
.w-26{width:26%}
.w-27{width:27%}
.w-28{width:28%}
.w-29{width:29%}
.w-30{width:30%}
.w-31{width:31%}
.w-32{width:32%}
.w-33{width:33%}
.w-34{width:34%}
.w-35{width:35%}
.w-36{width:36%}
.w-37{width:37%}
.w-38{width:38%}
.w-39{width:39%}
.w-40{width:40%}
.w-41{width:41%}
.w-42{width:42%}
.w-43{width:43%}
.w-44{width:44%}
.w-45{width:45%}
.w-46{width:46%}
.w-47{width:47%}
.w-48{width:48%}
.w-49{width:49%}
.w-50{width:50%}
.w-51{width:51%}
.w-52{width:52%}
.w-53{width:53%}
.w-54{width:54%}
.w-55{width:55%}
.w-56{width:56%}
.w-57{width:57%}
.w-58{width:58%}
.w-59{width:59%}
.w-60{width:60%}
.w-61{width:61%}
.w-62{width:62%}
.w-63{width:63%}
.w-64{width:64%}
.w-65{width:65%}
.w-66{width:66%}
.w-67{width:67%}
.w-68{width:68%}
.w-69{width:69%}
.w-70{width:70%}
.w-71{width:71%}
.w-72{width:72%}
.w-73{width:73%}
.w-74{width:74%}
.w-75{width:75%}
.w-76{width:76%}
.w-77{width:77%}
.w-78{width:78%}
.w-79{width:79%}
.w-80{width:80%}
.w-81{width:81%}
.w-82{width:82%}
.w-83{width:83%}
.w-84{width:84%}
.w-85{width:85%}
.w-86{width:86%}
.w-87{width:87%}
.w-88{width:88%}
.w-89{width:89%}
.w-90{width:90%}
.w-91{width:91%}
.w-92{width:92%}
.w-93{width:93%}
.w-94{width:94%}
.w-95{width:95%}
.w-96{width:96%}
.w-97{width:97%}
.w-98{width:98%}
.w-99{width:99%}
.w-100{width:100%}`;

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
* {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }

        body {
            line-height: 1.35;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Helvetica, Arial, sans-serif;
            background-color: #ffffff;
            color: #111827;
            padding: 0;
            min-height: 100vh;
        }

        img {
            display: block;
            max-width: 100%;
        }

        input,
        button {
            font: inherit;
        }

        [hidden] {
            display: none;
        }

        .email-wrapper {
            margin: 0 auto;
            max-width: 460px;
            padding: 10px 8px 12px 8px;
            background-color: #ffffff;
        }

        /* Header */
        .email-top {
            display: flex;
            flex-direction: row;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            margin-bottom: 20px;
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
            font-size: 11px;
            font-weight: 600;
            color: #64748b;
            font-variant-numeric: tabular-nums;
        }

        /* Main Game Stage */
        .game-stage {
            position: relative;
            margin-bottom: 16px;
        }

        .step-panel {
            position: relative;
            z-index: 5;
            width: 100%;
        }

        #step1-panel {
            padding-bottom: 18px;
        }

        .question-heading {
            font-size: 21px;
            font-weight: 800;
            line-height: 1.26;
            letter-spacing: -0.35px;
            color: #111827;
            text-align: left;
            margin-bottom: 20px;
        }

        /* Step 1 Input */
        .percent-input-row {
            display: flex;
            align-items: baseline;
            justify-content: center;
            gap: 6px;
            margin: 10px 0 22px 0;
        }

        .percent-input {
            width: 88px;
            padding: 4px 4px 6px 4px;
            border: none;
            border-bottom: 1.5px solid #cbd5e1;
            background-color: transparent;
            color: #0b57d0;
            font-size: 26px;
            font-weight: 800;
            text-align: center;
            outline: none;
            font-variant-numeric: tabular-nums;
        }

        .percent-input:focus {
            border-bottom-color: #0b57d0;
        }

        .percent-symbol {
            font-size: 22px;
            font-weight: 700;
            color: #111827;
            line-height: 1;
        }

        /* Step 2 Survey Options */
        .survey-options {
            display: flex;
            flex-direction: column;
            gap: 10px;
            margin-bottom: 18px;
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
        }

        .survey-option:hover {
            border-color: #cbd5e1;
        }

        .survey-option.selected {
            border-color: #2563eb;
            background-color: #eff6ff;
        }

        .survey-radio {
            width: 16px;
            height: 16px;
            margin: 0;
            flex-shrink: 0;
            cursor: pointer;
        }

        .survey-option-label {
            font-size: 14px;
            font-weight: 600;
            color: #111827;
        }

        /* Error Banner */
        .error-banner {
            font-size: 12px;
            font-weight: 600;
            color: #dc2626;
            text-align: center;
            margin-bottom: 10px;
        }

        /* Primary Pill CTA Button */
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
        }

        .btn-pill:hover {
            background-color: #0842a0;
        }

        .btn-pill:disabled,
        .btn-disabled {
            opacity: 0.65;
        }

        .btn-text-submitting {
            display: none;
        }

        form.amp-form-submitting .btn-pill {
            opacity: 0.65;
        }

        form.amp-form-submitting .btn-text-default {
            display: none;
        }

        form.amp-form-submitting .btn-text-submitting {
            display: inline;
        }

        /* Step 3 Result Spectrum Bar */
        .spectrum-wrap {
            margin: 8px 0 22px 0;
            padding: 0 2px;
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

        /* 3-Column Result Stats */
        .stats-grid {
            display: flex;
            flex-direction: row;
            align-items: flex-start;
            justify-content: space-between;
            gap: 12px;
            padding: 2px 0 4px 0;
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

        /* Reopen Hydration Overlay for Gmail Cached Emails */
        /* Keep wrapper & amp-list at z-index: auto (no stacking context) so full-height placeholder & empty state stay BEHIND .step-panel (z-index: 5), while .hydrate-card (z-index: 20) paints cleanly ON TOP when Step 2 or Step 3 is hydrated. */
        .state-hydrate-wrap {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
        }

        .state-hydrate-list {
            display: block;
            width: 100%;
        }

        .state-placeholder {
            width: 100%;
        }

        .state-placeholder-q {
            visibility: hidden;
        }

        .state-placeholder-body {
            height: 150px;
        }

        .hydrate-empty {
            height: 0;
            overflow: hidden;
        }

        .hydrate-card {
            position: relative;
            z-index: 20;
            background-color: #ffffff;
            padding-bottom: 6px;
        }

        .hydrate-survey-card {
            display: flex;
            flex-direction: column;
            justify-content: center;
            padding-top: 4px;
            padding-bottom: 42px;
        }

        .hydrate-survey-sub {
            font-size: 13.5px;
            color: #64748b;
            margin-bottom: 18px;
        }

        .server-step-survey .hydrate-survey-card,
        .server-step-result .hydrate-survey-card,
        .server-step-result .hydrate-result-card {
            display: none;
        }

        /* AMP List Normalization */
        amp-list {
            display: block;
            margin: 0;
            padding: 0;
        }

        amp-list>[role="list"],
        amp-list [role="listitem"] {
            display: block;
            position: relative;
            width: 100%;
            margin: 0;
            padding: 0;
            border: 0;
        }

        /* Section Divider */
        .section-divider {
            border: none;
            border-top: 1px solid #e2e8f0;
            margin: 0 0 18px 0;
        }

        /* Leaderboard Section */
        .leaderboard-section {
            margin-bottom: 10px;
        }

        .leaderboard-heading {
            font-size: 16px;
            font-weight: 800;
            color: #111827;
            letter-spacing: -0.25px;
            margin-bottom: 12px;
            text-align: left;
        }

        .leaderboard-placeholder {
            min-height: 300px;
        }

        /* Segmented Toggle Tabs */
        .lb-tabs {
            display: flex;
            align-items: center;
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 999px;
            padding: 3px;
            margin-bottom: 10px;
        }

        .lb-tab {
            flex: 1 1 0;
            height: 30px;
            border: none;
            border-radius: 999px;
            background-color: transparent;
            color: #64748b;
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
            text-align: center;
            line-height: 30px;
        }

        .lb-tab.active {
            background-color: #0b57d0;
            color: #ffffff;
        }

        .lb-tabs-ghost {
            border-color: #e2e8f0;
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

        /* Leaderboard Rows */
        .lb-rows {
            display: flex;
            flex-direction: column;
            gap: 7px;
        }

        .lb-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            padding: 8px 14px;
            border: 1px solid #e2e8f0;
            border-radius: 10px;
            background-color: #ffffff;
            font-size: 13px;
        }

        .lb-row.current-player {
            border-color: #2563eb;
            background-color: #eff6ff;
        }

        .lb-row-left {
            display: flex;
            align-items: center;
            gap: 12px;
            min-width: 0;
            flex: 1;
        }

        .lb-rank {
            min-width: 18px;
            font-weight: 700;
            color: #64748b;
            font-variant-numeric: tabular-nums;
            text-align: left;
            flex-shrink: 0;
        }

        .lb-row.current-player .lb-rank,
        .lb-row.current-player .lb-name,
        .lb-row.current-player .lb-score {
            color: #0b57d0;
            font-weight: 700;
        }

        .lb-name {
            font-weight: 600;
            color: #111827;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .lb-right {
            display: flex;
            align-items: center;
            gap: 6px;
            flex-shrink: 0;
        }

        .streak-badge {
            display: inline-block;
            padding: 1px 6px;
            border-radius: 999px;
            background-color: #fff7ed;
            color: #ea580c;
            font-size: 11px;
            font-weight: 700;
            line-height: 1.4;
        }

        .lb-score {
            font-weight: 700;
            color: #111827;
            font-variant-numeric: tabular-nums;
            white-space: nowrap;
        }

        /* Ghost Leaderboard Skeleton Rows */
        .lb-row-ghost {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            padding: 8px 14px;
            border: 1px solid #e2e8f0;
            border-radius: 10px;
            background-color: #f9fafb;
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

        .sk-w-lg {
            width: 120px;
        }

        .sk-w-md {
            width: 96px;
        }

        .sk-w-sm {
            width: 72px;
        }

        .sk-w-xs {
            width: 56px;
        }

        .sk-score {
            width: 48px;
        }

        .lb-empty-box {
            padding: 16px 14px;
            border: 1px dashed #cbd5e1;
            border-radius: 10px;
            background-color: #f8fafc;
            color: #64748b;
            font-size: 12.5px;
            line-height: 1.45;
            text-align: center;
        }

        .solo-domain-nudge {
            margin-top: 8px;
            padding: 8px 12px;
            border: 1px dashed #cbd5e1;
            border-radius: 8px;
            background-color: #f8fafc;
            color: #64748b;
            font-size: 11.5px;
            font-weight: 600;
            text-align: center;
        }

        .retry-banner {
            padding: 16px 14px;
            border: 1px dashed #cbd5e1;
            border-radius: 10px;
            background-color: #f8fafc;
            color: #64748b;
            font-size: 12.5px;
            font-weight: 600;
            text-align: center;
            cursor: pointer;
        }

        /* Updates & Patch Notes Strip */
        .news-ticker-container {
            width: 100%;
            margin: 14px 0 0 0;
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
            border-top: 1px solid #e2e8f0;
            border-bottom: 1px solid #e2e8f0;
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
            color: #111827;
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

        /* Footer & Source Attribution */
        .footer {
            display: flex;
            flex-wrap: wrap;
            align-items: flex-start;
            justify-content: space-between;
            gap: 16px;
            padding: 6px 0 12px 0;
            text-align: left;
        }

        .footer-col {
            flex: 1 1 130px;
            min-width: 0;
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            gap: 5px;
        }

        .footer-col-title {
            font-size: 11px;
            font-weight: 800;
            color: #111827;
            margin-bottom: 2px;
        }

        .account-link {
            color: #64748b;
            text-decoration: none;
            font-size: 11.5px;
            font-weight: 500;
            line-height: 1.4;
        }

        .account-link:hover {
            color: #111827;
            text-decoration: underline;
        }

        .data-source-note {
            margin-top: 6px;
            text-align: center;
            font-size: 11px;
            font-weight: 500;
            color: #94a3b8;
            line-height: 1.4;
        }

        .p-0{left:0%}
.p-1{left:1%}
.p-2{left:2%}
.p-3{left:3%}
.p-4{left:4%}
.p-5{left:5%}
.p-6{left:6%}
.p-7{left:7%}
.p-8{left:8%}
.p-9{left:9%}
.p-10{left:10%}
.p-11{left:11%}
.p-12{left:12%}
.p-13{left:13%}
.p-14{left:14%}
.p-15{left:15%}
.p-16{left:16%}
.p-17{left:17%}
.p-18{left:18%}
.p-19{left:19%}
.p-20{left:20%}
.p-21{left:21%}
.p-22{left:22%}
.p-23{left:23%}
.p-24{left:24%}
.p-25{left:25%}
.p-26{left:26%}
.p-27{left:27%}
.p-28{left:28%}
.p-29{left:29%}
.p-30{left:30%}
.p-31{left:31%}
.p-32{left:32%}
.p-33{left:33%}
.p-34{left:34%}
.p-35{left:35%}
.p-36{left:36%}
.p-37{left:37%}
.p-38{left:38%}
.p-39{left:39%}
.p-40{left:40%}
.p-41{left:41%}
.p-42{left:42%}
.p-43{left:43%}
.p-44{left:44%}
.p-45{left:45%}
.p-46{left:46%}
.p-47{left:47%}
.p-48{left:48%}
.p-49{left:49%}
.p-50{left:50%}
.p-51{left:51%}
.p-52{left:52%}
.p-53{left:53%}
.p-54{left:54%}
.p-55{left:55%}
.p-56{left:56%}
.p-57{left:57%}
.p-58{left:58%}
.p-59{left:59%}
.p-60{left:60%}
.p-61{left:61%}
.p-62{left:62%}
.p-63{left:63%}
.p-64{left:64%}
.p-65{left:65%}
.p-66{left:66%}
.p-67{left:67%}
.p-68{left:68%}
.p-69{left:69%}
.p-70{left:70%}
.p-71{left:71%}
.p-72{left:72%}
.p-73{left:73%}
.p-74{left:74%}
.p-75{left:75%}
.p-76{left:76%}
.p-77{left:77%}
.p-78{left:78%}
.p-79{left:79%}
.p-80{left:80%}
.p-81{left:81%}
.p-82{left:82%}
.p-83{left:83%}
.p-84{left:84%}
.p-85{left:85%}
.p-86{left:86%}
.p-87{left:87%}
.p-88{left:88%}
.p-89{left:89%}
.p-90{left:90%}
.p-91{left:91%}
.p-92{left:92%}
.p-93{left:93%}
.p-94{left:94%}
.p-95{left:95%}
.p-96{left:96%}
.p-97{left:97%}
.p-98{left:98%}
.p-99{left:99%}
.p-100{left:100%}
.w-0{width:0%}
.w-1{width:1%}
.w-2{width:2%}
.w-3{width:3%}
.w-4{width:4%}
.w-5{width:5%}
.w-6{width:6%}
.w-7{width:7%}
.w-8{width:8%}
.w-9{width:9%}
.w-10{width:10%}
.w-11{width:11%}
.w-12{width:12%}
.w-13{width:13%}
.w-14{width:14%}
.w-15{width:15%}
.w-16{width:16%}
.w-17{width:17%}
.w-18{width:18%}
.w-19{width:19%}
.w-20{width:20%}
.w-21{width:21%}
.w-22{width:22%}
.w-23{width:23%}
.w-24{width:24%}
.w-25{width:25%}
.w-26{width:26%}
.w-27{width:27%}
.w-28{width:28%}
.w-29{width:29%}
.w-30{width:30%}
.w-31{width:31%}
.w-32{width:32%}
.w-33{width:33%}
.w-34{width:34%}
.w-35{width:35%}
.w-36{width:36%}
.w-37{width:37%}
.w-38{width:38%}
.w-39{width:39%}
.w-40{width:40%}
.w-41{width:41%}
.w-42{width:42%}
.w-43{width:43%}
.w-44{width:44%}
.w-45{width:45%}
.w-46{width:46%}
.w-47{width:47%}
.w-48{width:48%}
.w-49{width:49%}
.w-50{width:50%}
.w-51{width:51%}
.w-52{width:52%}
.w-53{width:53%}
.w-54{width:54%}
.w-55{width:55%}
.w-56{width:56%}
.w-57{width:57%}
.w-58{width:58%}
.w-59{width:59%}
.w-60{width:60%}
.w-61{width:61%}
.w-62{width:62%}
.w-63{width:63%}
.w-64{width:64%}
.w-65{width:65%}
.w-66{width:66%}
.w-67{width:67%}
.w-68{width:68%}
.w-69{width:69%}
.w-70{width:70%}
.w-71{width:71%}
.w-72{width:72%}
.w-73{width:73%}
.w-74{width:74%}
.w-75{width:75%}
.w-76{width:76%}
.w-77{width:77%}
.w-78{width:78%}
.w-79{width:79%}
.w-80{width:80%}
.w-81{width:81%}
.w-82{width:82%}
.w-83{width:83%}
.w-84{width:84%}
.w-85{width:85%}
.w-86{width:86%}
.w-87{width:87%}
.w-88{width:88%}
.w-89{width:89%}
.w-90{width:90%}
.w-91{width:91%}
.w-92{width:92%}
.w-93{width:93%}
.w-94{width:94%}
.w-95{width:95%}
.w-96{width:96%}
.w-97{width:97%}
.w-98{width:98%}
.w-99{width:99%}
.w-100{width:100%}
    </style>
</head>

<body class="SERVER_STEP_CLASS_PLACEHOLDER">
    <div class="email-wrapper">
        <!-- Top Header -->
        <div class="email-top">
            <a href="https://inboxed.fun" class="email-logo-link" target="_blank" aria-label="inboxed.fun">
                <amp-img src="https://inboxed.fun/logo-new.png" width="108" height="38" layout="fixed" alt="inboxed.fun" data-hero noloading></amp-img>
            </a>
            <div class="puzzle-subhead">
                <span class="game-brand-name">Percentimate</span>
                <span class="puzzle-meta">#USER_PUZZLE_ID_PLACEHOLDER &middot; SHORT_DATE_PLACEHOLDER</span>
            </div>
        </div>

        <!-- AMP Reactive States -->
        <amp-state id="gameState">
            <script type="application/json">
                {
                    "puzzleId": "USER_PUZZLE_ID_PLACEHOLDER",
                    "date": "USER_DATE_PLACEHOLDER",
                    "step": "estimate",
                    "guess": null,
                    "actualPercent": null,
                    "offBy": null,
                    "score": 0,
                    "hasWon": false,
                    "streak": 0,
                    "streakLabel": "1 day",
                    "guessLabelPos": 50,
                    "actualLabelPos": 50,
                    "deltaStart": 0,
                    "deltaWidth": 0,
                    "surveyId": "SURVEY_ID_PLACEHOLDER",
                    "surveyQuestion": "SURVEY_QUESTION_PLACEHOLDER",
                    "sourceLabel": "DATA_SOURCE_PLACEHOLDER",
                    "errorMessage": "",
                    "version": 0
                }
            </script>
        </amp-state>

        <amp-state id="guessInput">
            <script type="application/json">
                { "value": "" }
            </script>
        </amp-state>

        <amp-state id="surveyInput">
            <script type="application/json">
                { "answer": "" }
            </script>
        </amp-state>

        <amp-state id="uiState">
            <script type="application/json">
                { "submitting": false, "interacted": false, "liveCompleted": false }
            </script>
        </amp-state>

        <amp-state id="lbTab">
            <script type="application/json">
                { "active": "global" }
            </script>
        </amp-state>

        <!-- Main Game Stage (Forms kept strictly outside amp-list for Gmail sanitizer compliance) -->
        <div class="game-stage">
            <!-- Step 1: Daily Percentage Estimate -->
            <div id="step1-panel" class="step-panel" [hidden]="gameState.step != 'estimate'">
                <h1 class="question-heading">QUESTION_PLACEHOLDER</h1>

                <form id="guess-form" method="POST"
                    action-xhr="https://inboxed.fun/api/guess?email=USER_EMAIL_PLACEHOLDER&date=USER_DATE_PLACEHOLDER&puzzle=USER_PUZZLE_ID_PLACEHOLDER&domain=USER_DOMAIN_PLACEHOLDER"
                    on="submit:AMP.setState({ uiState: { submitting: true }, gameState: { errorMessage: '' } });
                        submit-success:AMP.setState({ gameState: event.response, uiState: { submitting: false, interacted: true } });
                        submit-error:AMP.setState({ gameState: { errorMessage: (event.response && (event.response.errorMessage || event.response.error)) ? (event.response.errorMessage || event.response.error) : 'Enter a whole number between 0 and 100.' }, uiState: { submitting: false } })">

                    <input type="hidden" name="email" value="USER_EMAIL_PLACEHOLDER">
                    <input type="hidden" name="date" value="USER_DATE_PLACEHOLDER">
                    <input type="hidden" name="puzzle" value="USER_PUZZLE_ID_PLACEHOLDER">
                    <input type="hidden" name="domain" value="USER_DOMAIN_PLACEHOLDER">

                    <div class="percent-input-row">
                        <input type="text" id="guess-input" name="guess" class="percent-input"
                            maxlength="3" required autocomplete="off"
                            aria-label="Your percentage estimate from 0 to 100"
                            on="input-throttled:AMP.setState({ guessInput: { value: event.value } })">
                        <span class="percent-symbol" aria-hidden="true">%</span>
                    </div>

                    <div class="error-banner" hidden [hidden]="!gameState.errorMessage" [text]="gameState.errorMessage || ''"></div>

                    <button type="submit" class="btn-pill"
                        [disabled]="uiState.submitting"
                        [class]="'btn-pill' + (uiState.submitting ? ' btn-disabled' : '')">
                        <span class="btn-text-default"
                            [text]="(guessInput.value != '' && guessInput.value != null) ? ('Lock in ' + guessInput.value + '%') : 'Lock in guess'">Lock in guess</span>
                        <span class="btn-text-submitting">Locking in...</span>
                    </button>
                </form>
            </div>

            <!-- Step 2: Survey Question for Later -->
            <div id="step2-panel" class="step-panel" hidden [hidden]="gameState.step != 'survey'">
                <h1 class="question-heading" [text]="gameState.surveyQuestion || 'SURVEY_QUESTION_PLACEHOLDER'">SURVEY_QUESTION_PLACEHOLDER</h1>

                <form id="survey-form" method="POST"
                    action-xhr="https://inboxed.fun/api/survey?email=USER_EMAIL_PLACEHOLDER&date=USER_DATE_PLACEHOLDER&puzzle=USER_PUZZLE_ID_PLACEHOLDER&domain=USER_DOMAIN_PLACEHOLDER"
                    on="submit:AMP.setState({ uiState: { submitting: true }, gameState: { errorMessage: '' } });
                        submit-success:AMP.setState({ gameState: event.response, uiState: { submitting: false, interacted: true, liveCompleted: true } });
                        submit-error:AMP.setState({ gameState: { errorMessage: (event.response && (event.response.errorMessage || event.response.error)) ? (event.response.errorMessage || event.response.error) : 'Please choose Yes or No to see your results.' }, uiState: { submitting: false } })">

                    <input type="hidden" name="email" value="USER_EMAIL_PLACEHOLDER">
                    <input type="hidden" name="date" value="USER_DATE_PLACEHOLDER">
                    <input type="hidden" name="puzzle" value="USER_PUZZLE_ID_PLACEHOLDER">
                    <input type="hidden" name="domain" value="USER_DOMAIN_PLACEHOLDER">
                    <input type="hidden" name="surveyId" value="SURVEY_ID_PLACEHOLDER" [value]="gameState.surveyId || 'SURVEY_ID_PLACEHOLDER'">

                    <div class="survey-options" role="radiogroup" aria-label="Survey answer">
                        <label class="survey-option" [class]="'survey-option' + (surveyInput.answer == 'yes' ? ' selected' : '')">
                            <input type="radio" name="survey-answer" value="yes" class="survey-radio" required
                                on="change:AMP.setState({ surveyInput: { answer: 'yes' } })">
                            <span class="survey-option-label">Yes</span>
                        </label>
                        <label class="survey-option" [class]="'survey-option' + (surveyInput.answer == 'no' ? ' selected' : '')">
                            <input type="radio" name="survey-answer" value="no" class="survey-radio" required
                                on="change:AMP.setState({ surveyInput: { answer: 'no' } })">
                            <span class="survey-option-label">No</span>
                        </label>
                    </div>

                    <div class="error-banner" hidden [hidden]="!gameState.errorMessage" [text]="gameState.errorMessage || ''"></div>

                    <button type="submit" class="btn-pill"
                        [disabled]="uiState.submitting"
                        [class]="'btn-pill' + (uiState.submitting ? ' btn-disabled' : '')">
                        <span class="btn-text-default">Submit &amp; See Results</span>
                        <span class="btn-text-submitting">Submitting...</span>
                    </button>
                </form>
            </div>

            <!-- Step 3: Live Results & Spectrum Bar -->
            <div id="step3-live-panel" class="step-panel" hidden [hidden]="gameState.step != 'result'">
                <h1 class="question-heading">QUESTION_PLACEHOLDER</h1>

                <div class="spectrum-wrap">
                    <div class="spectrum-labels-top">
                        <span class="spectrum-label-you STEP3_GUESS_LABEL_CLASS"
                            [class]="'spectrum-label-you p-' + (gameState.guessLabelPos != null ? gameState.guessLabelPos : 50)"
                            [text]="'You ' + (gameState.guess != null ? gameState.guess : 0) + '%'">STEP3_YOU_LABEL</span>
                    </div>
                    <div class="spectrum-track-wrap">
                        <div class="spectrum-track"></div>
                        <div class="spectrum-delta STEP3_DELTA_CLASS"
                            [class]="'spectrum-delta p-' + (gameState.deltaStart != null ? gameState.deltaStart : 0) + ' w-' + (gameState.deltaWidth != null ? gameState.deltaWidth : 0)"></div>
                        <div class="spectrum-dot spectrum-dot-you STEP3_GUESS_DOT_CLASS"
                            [class]="'spectrum-dot spectrum-dot-you p-' + (gameState.guess != null ? gameState.guess : 50)"></div>
                        <div class="spectrum-dot spectrum-dot-real STEP3_REAL_DOT_CLASS"
                            [class]="'spectrum-dot spectrum-dot-real p-' + (gameState.actualPercent != null ? gameState.actualPercent : 50)"></div>
                    </div>
                    <div class="spectrum-labels-bottom">
                        <span class="spectrum-label-real STEP3_REAL_LABEL_CLASS"
                            [class]="'spectrum-label-real p-' + (gameState.actualLabelPos != null ? gameState.actualLabelPos : 50)"
                            [text]="'Real ' + (gameState.actualPercent != null ? gameState.actualPercent : 0) + '%'">STEP3_REAL_LABEL</span>
                    </div>
                </div>

                <div class="stats-grid">
                    <div class="stat-col">
                        <span class="stat-label">Points</span>
                        <span class="stat-value" [text]="(gameState.score != null ? gameState.score : 0) + ' pts'">STEP3_POINTS</span>
                    </div>
                    <div class="stat-col">
                        <span class="stat-label">Off by</span>
                        <span class="stat-value" [text]="(gameState.offBy != null ? gameState.offBy : 0) + '%'">STEP3_OFFBY</span>
                    </div>
                    <div class="stat-col">
                        <span class="stat-label">Streak</span>
                        <span class="stat-value" [text]="gameState.streakLabel || '1 day'">STEP3_STREAK</span>
                    </div>
                </div>
            </div>

            <!-- Reopen Hydration List (reflects Step 2 or Step 3 when a previously sent email is reopened) -->
            <div class="state-hydrate-wrap" [hidden]="uiState.interacted">
                <amp-list id="stateList" class="state-hydrate-list" layout="container" binding="refresh" diffable
                    src="https://inboxed.fun/api/state?email=USER_EMAIL_PLACEHOLDER&date=USER_DATE_PLACEHOLDER&puzzle=USER_PUZZLE_ID_PLACEHOLDER">
                    <template type="amp-mustache">
                        <div>
                            {{#isEstimate}}
                            <div class="hydrate-empty"></div>
                            {{/isEstimate}}
                            {{#isSurvey}}
                            <div class="hydrate-card hydrate-survey-card">
                                <h1 class="question-heading">{{question}}</h1>
                                <p class="hydrate-survey-sub">You locked in <strong>{{guess}}%</strong>! Answer one quick survey question to reveal your results.</p>
                                <button type="button" class="btn-pill"
                                    on="tap:AMP.setState({ gameState: { step: 'survey', errorMessage: '' }, uiState: { interacted: true } })">
                                    Continue to Survey
                                </button>
                            </div>
                            {{/isSurvey}}
                            {{#isResult}}
                            <div class="hydrate-card hydrate-result-card">
                                <h1 class="question-heading">{{question}}</h1>
                                <div class="spectrum-wrap">
                                    <div class="spectrum-labels-top">
                                        <span class="spectrum-label-you p-{{guessLabelPos}}">You {{guess}}%</span>
                                    </div>
                                    <div class="spectrum-track-wrap">
                                        <div class="spectrum-track"></div>
                                        <div class="spectrum-delta p-{{deltaStart}} w-{{deltaWidth}}"></div>
                                        <div class="spectrum-dot spectrum-dot-you p-{{guess}}"></div>
                                        <div class="spectrum-dot spectrum-dot-real p-{{actualPercent}}"></div>
                                    </div>
                                    <div class="spectrum-labels-bottom">
                                        <span class="spectrum-label-real p-{{actualLabelPos}}">Real {{actualPercent}}%</span>
                                    </div>
                                </div>
                                <div class="stats-grid">
                                    <div class="stat-col">
                                        <span class="stat-label">Points</span>
                                        <span class="stat-value">{{score}} pts</span>
                                    </div>
                                    <div class="stat-col">
                                        <span class="stat-label">Off by</span>
                                        <span class="stat-value">{{offBy}}%</span>
                                    </div>
                                    <div class="stat-col">
                                        <span class="stat-label">Streak</span>
                                        <span class="stat-value">{{streakLabel}}</span>
                                    </div>
                                </div>
                            </div>
                            {{/isResult}}
                        </div>
                    </template>
                    <div placeholder>
                        <div class="state-placeholder" aria-hidden="true">
                            <div class="question-heading state-placeholder-q">QUESTION_PLACEHOLDER</div>
                            <div class="state-placeholder-body"></div>
                        </div>
                    </div>
                    <div fallback>
                        <div class="hydrate-empty"></div>
                    </div>
                </amp-list>
            </div>
        </div>

        <hr class="section-divider">

        <!-- Today's Leaderboard (Ghost before completion, Unlocked Global | Domain after Step 2) -->
        <div class="leaderboard-section">
            <h2 class="leaderboard-heading">Today's Leaderboard</h2>

            <div id="leaderboard-live-panel" class="unlocked-leaderboard" hidden [hidden]="!uiState.liveCompleted">
                <div class="lb-tabs">
                    <button type="button" class="lb-tab active"
                        [class]="lbTab.active == 'domain' ? 'lb-tab' : 'lb-tab active'"
                        on="tap:AMP.setState({ lbTab: { active: 'global' } })">Global</button>
                    <button type="button" class="lb-tab"
                        [class]="lbTab.active == 'domain' ? 'lb-tab active' : 'lb-tab'"
                        on="tap:AMP.setState({ lbTab: { active: 'domain' } })">Domain</button>
                </div>

                <!-- Bound Global Tab Rows -->
                <div class="lb-rows" [hidden]="lbTab.active == 'domain'">
                    <div class="lb-row" hidden
                        [hidden]="!(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[0])"
                        [class]="'lb-row' + ((gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[0] && gameState.globalLeaderboard.players[0].isCurrentPlayer) ? ' current-player' : '')">
                        <div class="lb-row-left">
                            <span class="lb-rank" [text]="(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[0]) ? gameState.globalLeaderboard.players[0].rank : ''"></span>
                            <span class="lb-name" [text]="(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[0]) ? gameState.globalLeaderboard.players[0].displayName : ''"></span>
                        </div>
                        <div class="lb-right">
                            <span class="streak-badge" hidden [hidden]="!(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[0] && gameState.globalLeaderboard.players[0].hasStreak)" [text]="(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[0] && gameState.globalLeaderboard.players[0].streakBadge) ? gameState.globalLeaderboard.players[0].streakBadge : ''"></span>
                            <span class="lb-score" [text]="(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[0]) ? gameState.globalLeaderboard.players[0].score : ''"></span>
                        </div>
                    </div>
                    <div class="lb-row" hidden
                        [hidden]="!(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[1])"
                        [class]="'lb-row' + ((gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[1] && gameState.globalLeaderboard.players[1].isCurrentPlayer) ? ' current-player' : '')">
                        <div class="lb-row-left">
                            <span class="lb-rank" [text]="(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[1]) ? gameState.globalLeaderboard.players[1].rank : ''"></span>
                            <span class="lb-name" [text]="(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[1]) ? gameState.globalLeaderboard.players[1].displayName : ''"></span>
                        </div>
                        <div class="lb-right">
                            <span class="streak-badge" hidden [hidden]="!(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[1] && gameState.globalLeaderboard.players[1].hasStreak)" [text]="(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[1] && gameState.globalLeaderboard.players[1].streakBadge) ? gameState.globalLeaderboard.players[1].streakBadge : ''"></span>
                            <span class="lb-score" [text]="(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[1]) ? gameState.globalLeaderboard.players[1].score : ''"></span>
                        </div>
                    </div>
                    <div class="lb-row" hidden
                        [hidden]="!(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[2])"
                        [class]="'lb-row' + ((gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[2] && gameState.globalLeaderboard.players[2].isCurrentPlayer) ? ' current-player' : '')">
                        <div class="lb-row-left">
                            <span class="lb-rank" [text]="(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[2]) ? gameState.globalLeaderboard.players[2].rank : ''"></span>
                            <span class="lb-name" [text]="(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[2]) ? gameState.globalLeaderboard.players[2].displayName : ''"></span>
                        </div>
                        <div class="lb-right">
                            <span class="streak-badge" hidden [hidden]="!(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[2] && gameState.globalLeaderboard.players[2].hasStreak)" [text]="(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[2] && gameState.globalLeaderboard.players[2].streakBadge) ? gameState.globalLeaderboard.players[2].streakBadge : ''"></span>
                            <span class="lb-score" [text]="(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[2]) ? gameState.globalLeaderboard.players[2].score : ''"></span>
                        </div>
                    </div>
                    <div class="lb-row" hidden
                        [hidden]="!(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[3])"
                        [class]="'lb-row' + ((gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[3] && gameState.globalLeaderboard.players[3].isCurrentPlayer) ? ' current-player' : '')">
                        <div class="lb-row-left">
                            <span class="lb-rank" [text]="(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[3]) ? gameState.globalLeaderboard.players[3].rank : ''"></span>
                            <span class="lb-name" [text]="(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[3]) ? gameState.globalLeaderboard.players[3].displayName : ''"></span>
                        </div>
                        <div class="lb-right">
                            <span class="streak-badge" hidden [hidden]="!(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[3] && gameState.globalLeaderboard.players[3].hasStreak)" [text]="(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[3] && gameState.globalLeaderboard.players[3].streakBadge) ? gameState.globalLeaderboard.players[3].streakBadge : ''"></span>
                            <span class="lb-score" [text]="(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[3]) ? gameState.globalLeaderboard.players[3].score : ''"></span>
                        </div>
                    </div>
                    <div class="lb-row" hidden
                        [hidden]="!(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[4])"
                        [class]="'lb-row' + ((gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[4] && gameState.globalLeaderboard.players[4].isCurrentPlayer) ? ' current-player' : '')">
                        <div class="lb-row-left">
                            <span class="lb-rank" [text]="(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[4]) ? gameState.globalLeaderboard.players[4].rank : ''"></span>
                            <span class="lb-name" [text]="(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[4]) ? gameState.globalLeaderboard.players[4].displayName : ''"></span>
                        </div>
                        <div class="lb-right">
                            <span class="streak-badge" hidden [hidden]="!(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[4] && gameState.globalLeaderboard.players[4].hasStreak)" [text]="(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[4] && gameState.globalLeaderboard.players[4].streakBadge) ? gameState.globalLeaderboard.players[4].streakBadge : ''"></span>
                            <span class="lb-score" [text]="(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[4]) ? gameState.globalLeaderboard.players[4].score : ''"></span>
                        </div>
                    </div>
                    <div class="lb-row" hidden
                        [hidden]="!(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[5])"
                        [class]="'lb-row' + ((gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[5] && gameState.globalLeaderboard.players[5].isCurrentPlayer) ? ' current-player' : '')">
                        <div class="lb-row-left">
                            <span class="lb-rank" [text]="(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[5]) ? gameState.globalLeaderboard.players[5].rank : ''"></span>
                            <span class="lb-name" [text]="(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[5]) ? gameState.globalLeaderboard.players[5].displayName : ''"></span>
                        </div>
                        <div class="lb-right">
                            <span class="streak-badge" hidden [hidden]="!(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[5] && gameState.globalLeaderboard.players[5].hasStreak)" [text]="(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[5] && gameState.globalLeaderboard.players[5].streakBadge) ? gameState.globalLeaderboard.players[5].streakBadge : ''"></span>
                            <span class="lb-score" [text]="(gameState.globalLeaderboard && gameState.globalLeaderboard.players && gameState.globalLeaderboard.players[5]) ? gameState.globalLeaderboard.players[5].score : ''"></span>
                        </div>
                    </div>
                    <div class="lb-empty-box" hidden
                        [hidden]="!(gameState.globalLeaderboard && (!gameState.globalLeaderboard.players || gameState.globalLeaderboard.players.length == 0))"
                        [text]="(gameState.globalLeaderboard && gameState.globalLeaderboard.emptyMessage) ? gameState.globalLeaderboard.emptyMessage : 'No scores recorded yet today.'"></div>
                </div>

                <!-- Bound Domain Tab Rows -->
                <div class="lb-rows" hidden [hidden]="lbTab.active != 'domain'">
                    <div class="lb-row" hidden
                        [hidden]="!(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[0])"
                        [class]="'lb-row' + ((gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[0] && gameState.domainLeaderboard.players[0].isCurrentPlayer) ? ' current-player' : '')">
                        <div class="lb-row-left">
                            <span class="lb-rank" [text]="(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[0]) ? gameState.domainLeaderboard.players[0].rank : ''"></span>
                            <span class="lb-name" [text]="(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[0]) ? gameState.domainLeaderboard.players[0].displayName : ''"></span>
                        </div>
                        <div class="lb-right">
                            <span class="streak-badge" hidden [hidden]="!(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[0] && gameState.domainLeaderboard.players[0].hasStreak)" [text]="(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[0] && gameState.domainLeaderboard.players[0].streakBadge) ? gameState.domainLeaderboard.players[0].streakBadge : ''"></span>
                            <span class="lb-score" [text]="(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[0]) ? gameState.domainLeaderboard.players[0].score : ''"></span>
                        </div>
                    </div>
                    <div class="lb-row" hidden
                        [hidden]="!(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[1])"
                        [class]="'lb-row' + ((gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[1] && gameState.domainLeaderboard.players[1].isCurrentPlayer) ? ' current-player' : '')">
                        <div class="lb-row-left">
                            <span class="lb-rank" [text]="(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[1]) ? gameState.domainLeaderboard.players[1].rank : ''"></span>
                            <span class="lb-name" [text]="(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[1]) ? gameState.domainLeaderboard.players[1].displayName : ''"></span>
                        </div>
                        <div class="lb-right">
                            <span class="streak-badge" hidden [hidden]="!(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[1] && gameState.domainLeaderboard.players[1].hasStreak)" [text]="(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[1] && gameState.domainLeaderboard.players[1].streakBadge) ? gameState.domainLeaderboard.players[1].streakBadge : ''"></span>
                            <span class="lb-score" [text]="(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[1]) ? gameState.domainLeaderboard.players[1].score : ''"></span>
                        </div>
                    </div>
                    <div class="lb-row" hidden
                        [hidden]="!(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[2])"
                        [class]="'lb-row' + ((gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[2] && gameState.domainLeaderboard.players[2].isCurrentPlayer) ? ' current-player' : '')">
                        <div class="lb-row-left">
                            <span class="lb-rank" [text]="(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[2]) ? gameState.domainLeaderboard.players[2].rank : ''"></span>
                            <span class="lb-name" [text]="(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[2]) ? gameState.domainLeaderboard.players[2].displayName : ''"></span>
                        </div>
                        <div class="lb-right">
                            <span class="streak-badge" hidden [hidden]="!(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[2] && gameState.domainLeaderboard.players[2].hasStreak)" [text]="(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[2] && gameState.domainLeaderboard.players[2].streakBadge) ? gameState.domainLeaderboard.players[2].streakBadge : ''"></span>
                            <span class="lb-score" [text]="(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[2]) ? gameState.domainLeaderboard.players[2].score : ''"></span>
                        </div>
                    </div>
                    <div class="lb-row" hidden
                        [hidden]="!(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[3])"
                        [class]="'lb-row' + ((gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[3] && gameState.domainLeaderboard.players[3].isCurrentPlayer) ? ' current-player' : '')">
                        <div class="lb-row-left">
                            <span class="lb-rank" [text]="(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[3]) ? gameState.domainLeaderboard.players[3].rank : ''"></span>
                            <span class="lb-name" [text]="(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[3]) ? gameState.domainLeaderboard.players[3].displayName : ''"></span>
                        </div>
                        <div class="lb-right">
                            <span class="streak-badge" hidden [hidden]="!(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[3] && gameState.domainLeaderboard.players[3].hasStreak)" [text]="(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[3] && gameState.domainLeaderboard.players[3].streakBadge) ? gameState.domainLeaderboard.players[3].streakBadge : ''"></span>
                            <span class="lb-score" [text]="(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[3]) ? gameState.domainLeaderboard.players[3].score : ''"></span>
                        </div>
                    </div>
                    <div class="lb-row" hidden
                        [hidden]="!(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[4])"
                        [class]="'lb-row' + ((gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[4] && gameState.domainLeaderboard.players[4].isCurrentPlayer) ? ' current-player' : '')">
                        <div class="lb-row-left">
                            <span class="lb-rank" [text]="(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[4]) ? gameState.domainLeaderboard.players[4].rank : ''"></span>
                            <span class="lb-name" [text]="(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[4]) ? gameState.domainLeaderboard.players[4].displayName : ''"></span>
                        </div>
                        <div class="lb-right">
                            <span class="streak-badge" hidden [hidden]="!(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[4] && gameState.domainLeaderboard.players[4].hasStreak)" [text]="(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[4] && gameState.domainLeaderboard.players[4].streakBadge) ? gameState.domainLeaderboard.players[4].streakBadge : ''"></span>
                            <span class="lb-score" [text]="(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[4]) ? gameState.domainLeaderboard.players[4].score : ''"></span>
                        </div>
                    </div>
                    <div class="lb-row" hidden
                        [hidden]="!(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[5])"
                        [class]="'lb-row' + ((gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[5] && gameState.domainLeaderboard.players[5].isCurrentPlayer) ? ' current-player' : '')">
                        <div class="lb-row-left">
                            <span class="lb-rank" [text]="(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[5]) ? gameState.domainLeaderboard.players[5].rank : ''"></span>
                            <span class="lb-name" [text]="(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[5]) ? gameState.domainLeaderboard.players[5].displayName : ''"></span>
                        </div>
                        <div class="lb-right">
                            <span class="streak-badge" hidden [hidden]="!(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[5] && gameState.domainLeaderboard.players[5].hasStreak)" [text]="(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[5] && gameState.domainLeaderboard.players[5].streakBadge) ? gameState.domainLeaderboard.players[5].streakBadge : ''"></span>
                            <span class="lb-score" [text]="(gameState.domainLeaderboard && gameState.domainLeaderboard.players && gameState.domainLeaderboard.players[5]) ? gameState.domainLeaderboard.players[5].score : ''"></span>
                        </div>
                    </div>
                    <div class="lb-empty-box" hidden
                        [hidden]="!(gameState.domainLeaderboard && (!gameState.domainLeaderboard.players || gameState.domainLeaderboard.players.length == 0))"
                        [text]="(gameState.domainLeaderboard && gameState.domainLeaderboard.emptyMessage) ? gameState.domainLeaderboard.emptyMessage : 'Use a work or school email to compete on a Domain leaderboard.'"></div>
                    <div class="solo-domain-nudge" hidden
                        [hidden]="!(gameState.domainLeaderboard && gameState.domainLeaderboard.soloNudgeText)"
                        [text]="(gameState.domainLeaderboard && gameState.domainLeaderboard.soloNudgeText) ? gameState.domainLeaderboard.soloNudgeText : ''"></div>
                </div>
            </div>

            <div class="leaderboard-hydrate-wrap" [hidden]="uiState.liveCompleted">
                <amp-list id="leaderboardList" layout="container" binding="refresh" diffable
                    src="https://inboxed.fun/api/leaderboard?domain=USER_DOMAIN_PLACEHOLDER&email=USER_EMAIL_PLACEHOLDER&puzzleId=USER_PUZZLE_ID_PLACEHOLDER&date=USER_DATE_PLACEHOLDER">
                    <template type="amp-mustache">
                        <div>
                            {{#isResult}}
                            <div class="lb-tabs">
                                <button type="button" class="lb-tab active"
                                    [class]="lbTab.active == 'domain' ? 'lb-tab' : 'lb-tab active'"
                                    on="tap:AMP.setState({ lbTab: { active: 'global' } })">Global</button>
                                <button type="button" class="lb-tab"
                                    [class]="lbTab.active == 'domain' ? 'lb-tab active' : 'lb-tab'"
                                    on="tap:AMP.setState({ lbTab: { active: 'domain' } })">Domain</button>
                            </div>

                            <div class="lb-rows" [hidden]="lbTab.active == 'domain'">
                                {{#globalPlayers}}
                                <div class="lb-row {{#isCurrentPlayer}}current-player{{/isCurrentPlayer}}">
                                    <div class="lb-row-left">
                                        <span class="lb-rank">{{rank}}</span>
                                        <span class="lb-name">{{displayName}}</span>
                                    </div>
                                    <div class="lb-right">
                                        {{#hasStreak}}<span class="streak-badge">{{streakBadge}}</span>{{/hasStreak}}
                                        <span class="lb-score">{{score}}</span>
                                    </div>
                                </div>
                                {{/globalPlayers}}
                                {{^globalPlayers}}
                                <div class="lb-empty-box">{{globalEmptyMessage}}</div>
                                {{/globalPlayers}}
                            </div>

                            <div class="lb-rows" hidden [hidden]="lbTab.active != 'domain'">
                                {{#domainPlayers}}
                                <div class="lb-row {{#isCurrentPlayer}}current-player{{/isCurrentPlayer}}">
                                    <div class="lb-row-left">
                                        <span class="lb-rank">{{rank}}</span>
                                        <span class="lb-name">{{displayName}}</span>
                                    </div>
                                    <div class="lb-right">
                                        {{#hasStreak}}<span class="streak-badge">{{streakBadge}}</span>{{/hasStreak}}
                                        <span class="lb-score">{{score}}</span>
                                    </div>
                                </div>
                                {{/domainPlayers}}
                                {{^domainPlayers}}
                                <div class="lb-empty-box">{{domainEmptyMessage}}</div>
                                {{/domainPlayers}}
                                {{#hasDomainSoloNudge}}
                                <div class="solo-domain-nudge">{{domainSoloNudgeText}}</div>
                                {{/hasDomainSoloNudge}}
                            </div>
                            {{/isResult}}

                            {{^isResult}}
                            <div class="ghost-leaderboard">
                                <div class="lb-tabs lb-tabs-ghost" aria-hidden="true">
                                    <span class="lb-tab-ghost lb-tab-ghost-active">Global</span>
                                    <span class="lb-tab-ghost">Domain</span>
                                </div>
                                <div class="lb-rows" aria-hidden="true">
                                    <div class="lb-row-ghost">
                                        <div class="lb-row-left"><span class="lb-rank-ghost">1</span><span class="skeleton-pill sk-w-lg"></span></div>
                                        <span class="skeleton-pill sk-score"></span>
                                    </div>
                                    <div class="lb-row-ghost">
                                        <div class="lb-row-left"><span class="lb-rank-ghost">2</span><span class="skeleton-pill sk-w-lg"></span></div>
                                        <span class="skeleton-pill sk-score"></span>
                                    </div>
                                    <div class="lb-row-ghost">
                                        <div class="lb-row-left"><span class="lb-rank-ghost">3</span><span class="skeleton-pill sk-w-md"></span></div>
                                        <span class="skeleton-pill sk-score"></span>
                                    </div>
                                    <div class="lb-row-ghost">
                                        <div class="lb-row-left"><span class="lb-rank-ghost">4</span><span class="skeleton-pill sk-w-sm"></span></div>
                                        <span class="skeleton-pill sk-score"></span>
                                    </div>
                                    <div class="lb-row-ghost">
                                        <div class="lb-row-left"><span class="lb-rank-ghost">5</span><span class="skeleton-pill sk-w-xs"></span></div>
                                        <span class="skeleton-pill sk-score"></span>
                                    </div>
                                    <div class="lb-row-ghost">
                                        <div class="lb-row-left"><span class="lb-rank-ghost">&ndash;</span><span class="lb-you-ghost">You</span></div>
                                        <span class="skeleton-pill sk-score"></span>
                                    </div>
                                </div>
                            </div>
                            {{/isResult}}
                        </div>
                    </template>
                    <div placeholder>
                        <div class="leaderboard-placeholder">
                            <div class="ghost-leaderboard">
                                <div class="lb-tabs lb-tabs-ghost" aria-hidden="true">
                                    <span class="lb-tab-ghost lb-tab-ghost-active">Global</span>
                                    <span class="lb-tab-ghost">Domain</span>
                                </div>
                                <div class="lb-rows" aria-hidden="true">
                                    <div class="lb-row-ghost">
                                        <div class="lb-row-left"><span class="lb-rank-ghost">1</span><span class="skeleton-pill sk-w-lg"></span></div>
                                        <span class="skeleton-pill sk-score"></span>
                                    </div>
                                    <div class="lb-row-ghost">
                                        <div class="lb-row-left"><span class="lb-rank-ghost">2</span><span class="skeleton-pill sk-w-lg"></span></div>
                                        <span class="skeleton-pill sk-score"></span>
                                    </div>
                                    <div class="lb-row-ghost">
                                        <div class="lb-row-left"><span class="lb-rank-ghost">3</span><span class="skeleton-pill sk-w-md"></span></div>
                                        <span class="skeleton-pill sk-score"></span>
                                    </div>
                                    <div class="lb-row-ghost">
                                        <div class="lb-row-left"><span class="lb-rank-ghost">4</span><span class="skeleton-pill sk-w-sm"></span></div>
                                        <span class="skeleton-pill sk-score"></span>
                                    </div>
                                    <div class="lb-row-ghost">
                                        <div class="lb-row-left"><span class="lb-rank-ghost">5</span><span class="skeleton-pill sk-w-xs"></span></div>
                                        <span class="skeleton-pill sk-score"></span>
                                    </div>
                                    <div class="lb-row-ghost">
                                        <div class="lb-row-left"><span class="lb-rank-ghost">&ndash;</span><span class="lb-you-ghost">You</span></div>
                                        <span class="skeleton-pill sk-score"></span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div fallback>
                        <div class="retry-banner" role="button" tabindex="0" on="tap:leaderboardList.refresh">
                            Unable to load leaderboard &bull; Tap to retry
                        </div>
                    </div>
                </amp-list>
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

        <div class="data-source-note" [text]="gameState.step == 'survey' ? 'Data collected from previous survey submissions' : (gameState.sourceLabel || 'DATA_SOURCE_PLACEHOLDER')">INITIAL_ATTRIBUTION_PLACEHOLDER</div>
    </div>
</body>

</html>`;

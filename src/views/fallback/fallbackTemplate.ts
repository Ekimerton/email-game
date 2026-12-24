export const FALLBACK_CSS = `/* Fallback email uses inline styles in fallback.html for universal email-client compatibility. */
body {
  margin: 0;
  padding: 0;
  background-color: #ffffff;
  color: #111827;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
}
`;

export const FALLBACK_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Percentimate #{{PUZZLE_ID}} - Daily Percentage Estimation Game</title>
</head>
<body style="margin: 0; padding: 0; background-color: #ffffff; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #111827;">
  <div style="max-width: 480px; margin: 0 auto; padding: 20px 16px; box-sizing: border-box;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; border-collapse: collapse;">
      <tr>
        <td align="left" valign="middle" style="padding: 0;">
          <a href="{{PLAY_URL}}" style="text-decoration: none; display: inline-block;">
            <img src="{{LOGO_URL}}" alt="inboxed.fun" width="120" height="42" style="display: block; width: 120px; height: 42px; border: 0; outline: none; text-decoration: none;">
          </a>
        </td>
        <td align="right" valign="middle" style="padding: 0; text-align: right; line-height: 1.25;">
          <div style="font-size: 14px; font-weight: 800; color: #111827; letter-spacing: -0.3px;">Percentimate</div>
          <div style="font-size: 11.5px; font-weight: 600; color: #64748b;">#{{PUZZLE_ID}} &middot; {{SHORT_DATE}}</div>
        </td>
      </tr>
    </table>

    <div style="border-top: 1px solid #e2e8f0; margin: 16px 0 20px; font-size: 0; line-height: 0;">&nbsp;</div>

    <div style="text-align: left;">
      <h1 style="font-size: 19px; font-weight: 800; line-height: 1.3; letter-spacing: -0.3px; color: #111827; margin: 0 0 10px;">Play today’s Percentimate</h1>
      <p style="font-size: 14.5px; font-weight: 400; line-height: 1.55; color: #334155; margin: 0 0 16px;">
        {{INVITE_MESSAGE}}
      </p>
      <p style="margin: 0;">
        <a href="{{PLAY_URL}}" style="color: #0b57d0; font-size: 15px; font-weight: 700; text-decoration: underline;">Play now &rarr;</a>
      </p>
    </div>

    <div style="border-top: 1px solid #e2e8f0; margin: 20px 0 16px; font-size: 0; line-height: 0;">&nbsp;</div>

    <div style="text-align: left; font-size: 12px; line-height: 1.55; color: #64748b;">
      <p style="margin: 0 0 6px; font-weight: 700; color: #334155;">Seeing this instead of the interactive game?</p>
      <p style="margin: 0 0 10px;">Your email client may not support interactive AMP emails (supported by Gmail, Yahoo Mail, AOL Mail, FairEmail, and Mail.ru), or this email was forwarded. You can always play on the web using the link above.</p>
      <p style="margin: 0;">
        <a href="{{ACCOUNT_URL}}" style="color: #0b57d0; font-weight: 600; text-decoration: underline;">Account &amp; Preferences</a>
        &nbsp;&middot;&nbsp;
        <a href="https://forms.gle/o3rAMb56i7cL1T1n8" target="_blank" rel="noopener noreferrer" style="color: #0b57d0; font-weight: 600; text-decoration: underline;">Give Feedback</a>
      </p>
    </div>
  </div>
</body>
</html>
`;

/// <reference path="../pb_data/types.d.ts" />

function resolveLogoUrl(rawAppUrl) {
  const appUrl = String(rawAppUrl || "https://advent.egelbier.nl").replace(/\/+$/, "");
  if (appUrl.startsWith("http://localhost") || appUrl.startsWith("http://127.0.0.1")) {
    return "https://advent.egelbier.nl/hedgehog-logo.png";
  }
  return `${appUrl}/hedgehog-logo.png`;
}

function renderEmailLayout(opts) {
  const subject = opts.subject || "Egel Bier Adventbox";
  const preheader = opts.preheader || "";
  const logoUrl = opts.logoUrl || "https://advent.egelbier.nl/hedgehog-logo.png";
  const contentHtml = opts.contentHtml || "";

  return `<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light dark">
  <meta name="supported-color-schemes" content="light dark">
  <title>${subject}</title>
  <style>
    :root {
      color-scheme: light dark;
      supported-color-schemes: light dark;
    }
    body {
      margin: 0;
      padding: 0;
      background-color: #0d0a08 !important;
      color: #e5e0d8 !important;
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #0d0a08; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #e5e0d8;">
  <span style="display: none !important; visibility: hidden; mso-hide: all; font-size: 1px; line-height: 1px; max-height: 0; max-width: 0; opacity: 0; overflow: hidden;">
    ${preheader}
  </span>
  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #0d0a08; padding: 36px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 540px; background-color: #1a1511; border-radius: 20px; border: 1px solid #3d2d1e; overflow: hidden; box-shadow: 0 16px 40px rgba(0,0,0,0.5);">
          <tr>
            <td style="background: linear-gradient(135deg, #241c14 0%, #1a1511 100%); padding: 28px 24px 24px; text-align: center; border-bottom: 1px solid #2e2218;">
              <table role="presentation" border="0" cellspacing="0" cellpadding="0" align="center">
                <tr>
                  <td align="center" valign="middle" style="vertical-align: middle; padding-right: 16px;">
                    <table role="presentation" border="0" cellspacing="0" cellpadding="0" style="width: 56px; height: 56px; border-collapse: separate; border-radius: 16px; background: linear-gradient(135deg, #f59e0b 0%, #b45309 100%); background-color: #d97706; box-shadow: 0 4px 14px rgba(245, 158, 11, 0.35);">
                      <tr>
                        <td align="center" valign="middle" style="width: 56px; height: 56px; text-align: center; vertical-align: middle; padding: 0; line-height: 0;">
                          <img src="${logoUrl}" alt="🦔" width="36" height="27" style="display: block; width: 36px; height: auto; max-width: 100%; border: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; margin: 0 auto;" />
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td style="vertical-align: middle; text-align: left;">
                    <div style="font-size: 22px; font-weight: 900; color: #fbbf24; letter-spacing: 0.5px; text-transform: uppercase; line-height: 1.2;">
                      Egel Bier
                    </div>
                    <div style="font-size: 11px; font-weight: 700; color: #fed7aa; letter-spacing: 1.5px; text-transform: uppercase; margin-top: 3px;">
                      ADVENTBOX
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding: 36px 32px 32px; background-color: #1a1511;">
              ${contentHtml}
            </td>
          </tr>
          <tr>
            <td style="background-color: #130f0c; padding: 20px 24px; text-align: center; border-top: 1px solid #281d14; font-size: 12px; color: #7c7267; line-height: 1.6;">
              <p style="margin: 0 0 4px 0; font-weight: 700; color: #a89f91;">Egel Bier Adventbox &bull; Exclusieve bier-adventskalender</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

module.exports = {
  resolveLogoUrl,
  renderEmailLayout,
};

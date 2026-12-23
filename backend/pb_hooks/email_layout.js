/// <reference path="../pb_data/types.d.ts" />

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function resolveLogoUrl(rawAppUrl) {
  const appUrl = String(rawAppUrl || "https://example.com").replace(/\/+$/, "");
  if (appUrl.startsWith("http://localhost") || appUrl.startsWith("http://127.0.0.1")) {
    return "https://example.com/logo.png";
  }
  return `${appUrl}/logo.png`;
}

function renderEmailLayout(opts) {
  const brand = opts.brand || {};
  const theme = brand.theme || {};
  const locale = brand.locale === "en" ? "en" : "nl";
  const defaultTagline =
    locale === "en" ? "Exclusive craft beer advent calendar" : "Exclusieve bier-adventskalender";
  const brandName = escapeHtml(brand.name || "Bier Adventbox");
  const brandShort = escapeHtml(brand.shortName || "Bier");
  const brandTagline = escapeHtml(brand.tagline || defaultTagline);
  const brandBadge = "ADVENTBOX";
  const primary = theme.primary || "#f59e0b";
  const secondary = theme.secondary || "#d97706";
  const base100 = theme.base100 || "#1a1511";
  const base200 = theme.base200 || "#130f0c";
  const base300 = theme.base300 || "#0a0806";
  const baseContent = theme.baseContent || "#fdfbf7";

  const subject = escapeHtml(opts.subject || brand.name || "Bier Adventbox");
  const preheader = escapeHtml(opts.preheader || "");
  const logoUrl = escapeHtml(opts.logoUrl || "https://example.com/logo.png");
  const contentHtml = opts.contentHtml || "";

  return `<!DOCTYPE html>
<html lang="${locale}">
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
      background-color: ${base300} !important;
      color: ${baseContent} !important;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: ${base300}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: ${baseContent};">
  <span style="display: none !important; visibility: hidden; mso-hide: all; font-size: 1px; line-height: 1px; max-height: 0; max-width: 0; opacity: 0; overflow: hidden;">
    ${preheader}
  </span>
  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: ${base300}; padding: 36px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 540px; background-color: ${base100}; border-radius: 20px; border: 1px solid #3d2d1e; overflow: hidden; box-shadow: 0 16px 40px rgba(0,0,0,0.5);">
          <tr>
            <td style="background: linear-gradient(135deg, #241c14 0%, ${base100} 100%); padding: 28px 24px 24px; text-align: center; border-bottom: 1px solid #2e2218;">
              <table role="presentation" border="0" cellspacing="0" cellpadding="0" align="center">
                <tr>
                  <td align="center" valign="middle" style="vertical-align: middle; padding-right: 16px;">
                    <table role="presentation" border="0" cellspacing="0" cellpadding="0" style="width: 56px; height: 56px; border-collapse: separate; border-radius: 16px; background: linear-gradient(135deg, ${primary} 0%, ${secondary} 100%); background-color: ${secondary}; box-shadow: 0 4px 14px rgba(245, 158, 11, 0.35);">
                      <tr>
                        <td align="center" valign="middle" style="width: 56px; height: 56px; text-align: center; vertical-align: middle; padding: 0; line-height: 0;">
                          <img src="${logoUrl}" alt="🍺" width="36" height="27" style="display: block; width: 36px; height: auto; max-width: 100%; border: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; margin: 0 auto;" />
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td style="vertical-align: middle; text-align: left;">
                    <div style="font-size: 22px; font-weight: 900; color: ${primary}; letter-spacing: 0.5px; text-transform: uppercase; line-height: 1.2;">
                      ${brandShort}
                    </div>
                    <div style="font-size: 11px; font-weight: 700; color: #fed7aa; letter-spacing: 1.5px; text-transform: uppercase; margin-top: 3px;">
                      ${brandBadge}
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding: 36px 32px 32px; background-color: ${base100};">
              ${contentHtml}
            </td>
          </tr>
          <tr>
            <td style="background-color: ${base200}; padding: 20px 24px; text-align: center; border-top: 1px solid #281d14; font-size: 12px; color: #7c7267; line-height: 1.6;">
              <p style="margin: 0 0 4px 0; font-weight: 700; color: #a89f91;">${brandName} &bull; ${brandTagline}</p>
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
  escapeHtml,
  resolveLogoUrl,
  renderEmailLayout,
};

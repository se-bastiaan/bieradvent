/// <reference path="../pb_data/types.d.ts" />

onRecordCreateRequest((e) => {
  // Validate and persist the user record first so failed requests never send welcome emails
  const err = e.next();
  if (err) return err;
  if (!e.record) return null;

  const email = e.record.email();
  if (!email) return null;

  const { getBrandConfig } = require(`${__hooks}/brand_config.js`);
  const { escapeHtml, resolveLogoUrl, renderEmailLayout } = require(`${__hooks}/email_layout.js`);
  const brand = getBrandConfig();
  const year = new Date().getFullYear();
  const fullName = String(e.record.getString("name") || "").trim();
  const rawName = fullName ? fullName.split(/\s+/)[0] : "proever";
  const escapedName = escapeHtml(rawName);
  const escapedBrandName = escapeHtml(brand.name);

  const rawAppUrl = e.app.settings().meta.appURL || "https://example.com";
  const appUrl = rawAppUrl.replace(/\/+$/, "");
  const loginUrl = `${appUrl}/inloggen`;
  const logoUrl = resolveLogoUrl(rawAppUrl);
  const primary = brand.theme.primary;
  const secondary = brand.theme.secondary;
  const subject = `Welkom bij ${brand.name} ${year}`;
  const preheader = `Je bent uitgenodigd voor ${brand.name}`;

  const contentHtml = `
    <h1 style="margin: 0 0 14px 0; font-size: 22px; font-weight: 800; color: #ffffff; text-align: center;">
      Welkom bij ${escapedBrandName}!
    </h1>
    <p style="margin: 0 0 20px 0; font-size: 15px; line-height: 1.6; color: #d1cbc3; text-align: center;">
      Beste ${escapedName},<br>
      Je bent uitgenodigd om deel te nemen aan <strong style="color: #fed7aa;">${escapedBrandName}</strong>.
    </p>
    <table role="presentation" border="0" cellspacing="0" cellpadding="0" align="center" style="margin: 28px auto;">
      <tr>
        <td align="center" style="border-radius: 12px; background: linear-gradient(135deg, ${primary} 0%, ${secondary} 100%); box-shadow: 0 4px 16px rgba(245, 158, 11, 0.3);">
          <a href="${loginUrl}" target="_blank" style="display: inline-block; padding: 14px 32px; font-size: 15px; font-weight: 800; color: #120e08; text-decoration: none; border-radius: 12px; letter-spacing: 0.3px;">
            Naar de Adventbox &rarr;
          </a>
        </td>
      </tr>
    </table>
    <p style="margin: 28px 0 0 0; font-size: 13px; line-height: 1.5; color: #a89f91; text-align: center;">
      Direct inloggen: <a href="${loginUrl}" style="color: ${primary}; text-decoration: underline;">${loginUrl}</a>
    </p>
  `;

  const html = renderEmailLayout({ subject, preheader, logoUrl, contentHtml, brand });
  const text = `Welkom bij ${brand.name} ${year}!\n\nBeste ${rawName},\nJe bent uitgenodigd om deel te nemen aan ${brand.name}.\n\nInloggen doe je eenvoudig zonder wachtwoord op:\n${loginUrl}\n\nVul je e-mailadres (${email}) in en je ontvangt direct een verificatiecode.`;

  const message = new MailerMessage({
    from: {
      address: e.app.settings().meta.senderAddress,
      name: e.app.settings().meta.senderName,
    },
    to: [{ address: email }],
    subject: subject,
    html: html,
    text: text,
  });

  try {
    e.app.newMailClient().send(message);
  } catch (mailErr) {
    e.app.logger().error("Failed to send welcome email", "email", email, "error", mailErr);
  }

  return null;
}, "users");

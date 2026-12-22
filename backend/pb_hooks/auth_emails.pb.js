/// <reference path="../pb_data/types.d.ts" />

onMailerRecordOTPSend((e) => {
  if (!e.message || !e.meta) return e.next();
  const otpCode = e.meta.password;
  if (!otpCode) return e.next();

  const { getBrandConfig } = require(`${__hooks}/brand_config.js`);
  const { getEmailMessages } = require(`${__hooks}/email_i18n.js`);
  const { escapeHtml, resolveLogoUrl, renderEmailLayout } = require(`${__hooks}/email_layout.js`);
  const brand = getBrandConfig();
  const msg = getEmailMessages(brand.locale).otp;
  const rawAppUrl = e.app.settings().meta.appURL || "https://example.com";
  const otpDurationSecs =
    (e.record && e.record.collection && e.record.collection().otp && e.record.collection().otp.duration) ||
    600;
  const otpMinutes = Math.max(1, Math.round(otpDurationSecs / 60));
  const logoUrl = resolveLogoUrl(rawAppUrl);
  const primary = brand.theme.primary;

  const subject = msg.subject(brand.name);
  const preheader = msg.preheader(otpCode);
  const contentHtml = `
    <h1 style="margin: 0 0 14px 0; font-size: 22px; font-weight: 800; color: #ffffff; text-align: center;">
      ${msg.heading(escapeHtml(brand.name))}
    </h1>
    <p style="margin: 0 0 28px 0; font-size: 15px; line-height: 1.6; color: #d1cbc3; text-align: center;">
      ${msg.body}
    </p>
    <div style="text-align: center; margin: 28px 0;">
      <span style="display: inline-block; font-family: 'Courier New', Courier, monospace; font-size: 34px; font-weight: 800; letter-spacing: 8px; padding: 14px 28px; background-color: #251c14; border: 2px dashed ${primary}; border-radius: 12px; color: ${primary};">
        ${otpCode}
      </span>
    </div>
    <p style="margin: 28px 0 0 0; font-size: 13px; line-height: 1.6; color: #a89f91; text-align: center;">
      ${msg.validityHtml(otpMinutes)}<br>
      ${msg.ignoreNotice}
    </p>
  `;

  e.message.subject = subject;
  e.message.html = renderEmailLayout({ subject, preheader, logoUrl, contentHtml, brand });
  e.message.text = msg.textBody({ brandName: brand.name, otpCode, otpMinutes });
  return e.next();
}, "users");

/// <reference path="../pb_data/types.d.ts" />

onMailerRecordOTPSend((e) => {
  if (!e.message || !e.meta) return e.next();
  const otpCode = e.meta.password;
  if (!otpCode) return e.next();

  const { resolveLogoUrl, renderEmailLayout } = require(`${__hooks}/email_layout.js`);
  const rawAppUrl = e.app.settings().meta.appURL || "https://advent.egelbier.nl";
  const otpDurationSecs =
    (e.record && e.record.collection && e.record.collection().otp && e.record.collection().otp.duration) ||
    600;
  const otpMinutes = Math.max(1, Math.round(otpDurationSecs / 60));
  const logoUrl = resolveLogoUrl(rawAppUrl);

  const subject = `Je inlogcode voor de Egel Bier Adventbox`;
  const preheader = `Gebruik verificatiecode ${otpCode} om in te loggen`;
  const contentHtml = `
    <h1 style="margin: 0 0 14px 0; font-size: 22px; font-weight: 800; color: #ffffff; text-align: center;">
      Inloggen bij Egelbier Advent
    </h1>
    <p style="margin: 0 0 28px 0; font-size: 15px; line-height: 1.6; color: #d1cbc3; text-align: center;">
      Gebruik onderstaande verificatiecode om in te loggen op je account:
    </p>
    <div style="text-align: center; margin: 28px 0;">
      <span style="display: inline-block; font-family: 'Courier New', Courier, monospace, monospace; font-size: 34px; font-weight: 800; letter-spacing: 8px; padding: 14px 28px; background-color: #251c14; border: 2px dashed #f59e0b; border-radius: 12px; color: #fbbf24;">
        ${otpCode}
      </span>
    </div>
    <p style="margin: 28px 0 0 0; font-size: 13px; line-height: 1.6; color: #a89f91; text-align: center;">
      Deze code is <strong style="color: #fed7aa;">${otpMinutes} minuten geldig</strong>.<br>
      Heb je deze code niet zelf aangevraagd? Dan kun je dit bericht veilig negeren.
    </p>
  `;

  e.message.subject = subject;
  e.message.html = renderEmailLayout({ subject, preheader, logoUrl, contentHtml });
  e.message.text = `Inloggen bij de Egel Bier Adventbox\n\nJe inlogcode is: ${otpCode}\n\nDeze code is ${otpMinutes} minuten geldig.`;
  return e.next();
}, "users");

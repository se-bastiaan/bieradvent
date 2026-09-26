/// <reference path="../pb_data/types.d.ts" />

onRecordCreateRequest((e) => {
    const year = new Date().getFullYear();
    const body = e.requestInfo().body;
    const email = body ? body.email : null;
    const name = body && body.name ? body.name.split(' ')[0] : 'deelnemer';

    if (email) {
        const appUrl = $app.settings().meta.appURL || "https://advent.egelbier.nl";
        const loginUrl = `${appUrl}/inloggen`;
        const logoUrl = (appUrl.startsWith("http://localhost") || appUrl.startsWith("http://127.0.0.1"))
            ? "https://advent.egelbier.nl/hedgehog-logo.png"
            : `${appUrl}/hedgehog-logo.png`;
        const subject = `Welkom bij de Egel Bier Adventbox ${year}`;
        const preheader = "Je bent uitgenodigd voor de Egel Bier Adventbox";

        const contentHtml = `
          <h1 style="margin: 0 0 14px 0; font-size: 22px; font-weight: 800; color: #ffffff; text-align: center;">
            Welkom bij de Adventbox!
          </h1>
          <p style="margin: 0 0 20px 0; font-size: 15px; line-height: 1.6; color: #d1cbc3; text-align: center;">
            Beste ${name},<br>
            Je bent uitgenodigd om deel te nemen aan de <strong style="color: #fed7aa;">Egel Bier Adventbox ${year}</strong>.
          </p>
          <p style="margin: 0 0 28px 0; font-size: 15px; line-height: 1.6; color: #d1cbc3; text-align: center;">
            Inloggen is veilig en eenvoudig zonder wachtwoord. Ga naar de website, vul je e-mailadres (<strong style="color: #fbbf24;">${email}</strong>) in, en je ontvangt direct een eenmalige inlogcode in je inbox.
          </p>
          <table role="presentation" border="0" cellspacing="0" cellpadding="0" align="center" style="margin: 28px auto;">
            <tr>
              <td align="center" style="border-radius: 12px; background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); box-shadow: 0 4px 16px rgba(245, 158, 11, 0.3);">
                <a href="${loginUrl}" target="_blank" style="display: inline-block; padding: 14px 32px; font-size: 15px; font-weight: 800; color: #120e08; text-decoration: none; border-radius: 12px; letter-spacing: 0.3px;">
                  Naar de Adventbox &rarr;
                </a>
              </td>
            </tr>
          </table>
          <p style="margin: 28px 0 0 0; font-size: 13px; line-height: 1.5; color: #a89f91; text-align: center;">
            Direct inloggen: <a href="${loginUrl}" style="color: #f59e0b; text-decoration: underline;">${loginUrl}</a>
          </p>
        `;

        const html = `<!DOCTYPE html>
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
        <!-- Main Card Container -->
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 540px; background-color: #1a1511; border-radius: 20px; border: 1px solid #3d2d1e; overflow: hidden; box-shadow: 0 16px 40px rgba(0,0,0,0.5);">
          <!-- Header Banner with Official Mascot -->
          <tr>
            <td style="background: linear-gradient(135deg, #241c14 0%, #1a1511 100%); padding: 28px 24px 24px; text-align: center; border-bottom: 1px solid #2e2218;">
              <table role="presentation" border="0" cellspacing="0" cellpadding="0" align="center">
                <tr>
                  <td align="center" style="vertical-align: middle; padding-right: 14px;">
                    <!-- Mascot Badge -->
                    <div style="width: 48px; height: 48px; border-radius: 14px; background: linear-gradient(135deg, #f59e0b 0%, #b45309 100%); padding: 6px; box-sizing: border-box; text-align: center; line-height: 0; box-shadow: 0 4px 12px rgba(245, 158, 11, 0.25);">
                      <img src="${logoUrl}" alt="🦔" width="36" height="36" style="display: block; width: 36px; height: 36px; border: 0; outline: none; margin: 0 auto;" />
                    </div>
                  </td>
                  <td style="vertical-align: middle; text-align: left;">
                    <div style="font-size: 20px; font-weight: 900; color: #fbbf24; letter-spacing: 0.5px; text-transform: uppercase;">
                      Egel Bier
                    </div>
                    <div style="font-size: 11px; font-weight: 700; color: #fed7aa; letter-spacing: 1.5px; text-transform: uppercase;">
                      ADVENTBOX ${year}
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Body Content -->
          <tr>
            <td style="padding: 36px 32px 32px; background-color: #1a1511;">
              ${contentHtml}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background-color: #130f0c; padding: 20px 24px; text-align: center; border-top: 1px solid #281d14; font-size: 12px; color: #7c7267; line-height: 1.6;">
              <p style="margin: 0 0 4px 0; font-weight: 700; color: #a89f91;">Egel Bier Adventbox &bull; Exclusieve bier-adventskalender</p>
              <p style="margin: 0; font-size: 11px;"><a href="${appUrl}" style="color: #f59e0b; text-decoration: none;">${appUrl}</a></p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

        const text = `Welkom bij de Egel Bier Adventbox ${year}!\n\nBeste ${name},\nJe bent uitgenodigd om deel te nemen aan de Egel Bier Adventbox.\n\nInloggen doe je eenvoudig zonder wachtwoord op:\n${loginUrl}\n\nVul je e-mailadres (${email}) in en je ontvangt direct een verificatiecode.`;

        const message = new MailerMessage({
            from: {
                address: $app.settings().meta.senderAddress,
                name: $app.settings().meta.senderName,
            },
            to: [{ address: email }],
            subject: subject,
            html: html,
            text: text,
        });

        $app.newMailClient().send(message);
    }

    return e.next();
}, "users");
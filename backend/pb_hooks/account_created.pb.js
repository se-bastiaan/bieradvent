onRecordCreateRequest((e) => {
    // 1. Get body payload from the request event
    const body = e.requestInfo().body;
    const password = body ? body.password : null;
    const email = body? body.email : null;
    const name = body? body.name.split(' ')[0] : 'deelnemer';

    // 2. Ensure a password was provided in the request
    if (password && email) {
        const message = new MailerMessage({
            from: {
                address: $app.settings().meta.senderAddress,
                name: $app.settings().meta.senderName,
            },
            to: [{ address: email }],
            subject: "Welkom bij de Bier Egel Adventbox",
            html: `<p>Beste ${name},</p>
                   <p>Hierbij ontvang je je exclusieve inloggegevens voor de Bier Egel Adventbox.</p>
                   <p>Inloggen doe je op <a href="${$app.settings().meta.appURL}">${$app.settings().meta.appURL}</a> met de volgende inloggegevens:</p>
                   <p><strong>E-mail:</strong> ${email}<br>
                   <strong>Wachtwoord:</strong> ${password}</p>`,
        });

        // 3. Send the email via PocketBase's mailer
        $app.newMailClient().send(message);
    }

    return e.next();
}, "users");
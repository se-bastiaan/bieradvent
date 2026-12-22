/// <reference path="../pb_data/types.d.ts" />

const EMAIL_MESSAGES = {
  nl: {
    defaultTagline: "Exclusieve bier-adventskalender",
    welcome: {
      defaultName: "proever",
      subject: (brandName, year) => `Welkom bij ${brandName} ${year}`,
      preheader: (brandName) => `Je bent uitgenodigd voor ${brandName}`,
      heading: (escapedBrandName) => `Welkom bij ${escapedBrandName}!`,
      greeting: (escapedName) => `Beste ${escapedName},`,
      invitedHtml: (escapedBrandName) =>
        `Je bent uitgenodigd om deel te nemen aan <strong style="color: #fed7aa;">${escapedBrandName}</strong>.`,
      cta: "Naar de Adventbox &rarr;",
      directLogin: "Direct inloggen:",
      textBody: ({ brandName, year, rawName, loginUrl, email }) =>
        `Welkom bij ${brandName} ${year}!\n\nBeste ${rawName},\nJe bent uitgenodigd om deel te nemen aan ${brandName}.\n\nInloggen doe je eenvoudig zonder wachtwoord op:\n${loginUrl}\n\nVul je e-mailadres (${email}) in en je ontvangt direct een verificatiecode.`,
    },
    otp: {
      subject: (brandName) => `Je inlogcode voor ${brandName}`,
      preheader: (otpCode) => `Gebruik verificatiecode ${otpCode} om in te loggen`,
      heading: (escapedBrandName) => `Inloggen bij ${escapedBrandName}`,
      body: "Gebruik onderstaande verificatiecode om in te loggen op je account:",
      validityHtml: (otpMinutes) =>
        `Deze code is <strong style="color: #fed7aa;">${otpMinutes} minuten geldig</strong>.`,
      ignoreNotice: "Heb je deze code niet zelf aangevraagd? Dan kun je dit bericht veilig negeren.",
      textBody: ({ brandName, otpCode, otpMinutes }) =>
        `Inloggen bij ${brandName}\n\nJe inlogcode is: ${otpCode}\n\nDeze code is ${otpMinutes} minuten geldig.`,
    },
  },
  en: {
    defaultTagline: "Exclusive craft beer advent calendar",
    welcome: {
      defaultName: "taster",
      subject: (brandName, year) => `Welcome to ${brandName} ${year}`,
      preheader: (brandName) => `You've been invited to ${brandName}`,
      heading: (escapedBrandName) => `Welcome to ${escapedBrandName}!`,
      greeting: (escapedName) => `Hi ${escapedName},`,
      invitedHtml: (escapedBrandName) =>
        `You've been invited to join <strong style="color: #fed7aa;">${escapedBrandName}</strong>.`,
      cta: "Open the Adventbox &rarr;",
      directLogin: "Sign in directly:",
      textBody: ({ brandName, year, rawName, loginUrl, email }) =>
        `Welcome to ${brandName} ${year}!\n\nHi ${rawName},\nYou've been invited to join ${brandName}.\n\nSign in effortlessly without a password at:\n${loginUrl}\n\nEnter your email address (${email}) to receive a verification code right away.`,
    },
    otp: {
      subject: (brandName) => `Your login code for ${brandName}`,
      preheader: (otpCode) => `Use verification code ${otpCode} to sign in`,
      heading: (escapedBrandName) => `Sign in to ${escapedBrandName}`,
      body: "Use the verification code below to sign in to your account:",
      validityHtml: (otpMinutes) =>
        `This code is <strong style="color: #fed7aa;">valid for ${otpMinutes} minutes</strong>.`,
      ignoreNotice: "Didn't request this code? You can safely ignore this message.",
      textBody: ({ brandName, otpCode, otpMinutes }) =>
        `Sign in to ${brandName}\n\nYour login code is: ${otpCode}\n\nThis code is valid for ${otpMinutes} minutes.`,
    },
  },
};

function getEmailMessages(locale) {
  return EMAIL_MESSAGES[locale] || EMAIL_MESSAGES.nl;
}

module.exports = {
  getEmailMessages,
};

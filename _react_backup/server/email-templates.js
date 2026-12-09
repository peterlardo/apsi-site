const DEFAULT_FROM = "APSI-CG <onboarding@resend.dev>";

const COLORS = {
  ink: "#0c2a17",
  brand: "#0c692b",
  brandDark: "#0a5424",
  lime: "#f5c908",
  body: "#4a5a4c",
  muted: "#7c8f7e",
  line: "#e4eae5",
  paper: "#f4f7f4",
  white: "#ffffff",
};

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function signature(env) {
  const site = env.SITE_URL || "https://apsi-cg.pages.dev";
  const year = new Date().getFullYear();
  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${COLORS.line};margin-top:28px;padding-top:24px;">
      <tr>
        <td style="font-family:'Segoe UI',Arial,sans-serif;">
          <p style="margin:0 0 2px 0;font-size:15px;font-weight:700;color:${COLORS.ink};letter-spacing:-0.2px;">L'Équipe Système d'information APSI</p>
          <p style="margin:0;font-size:12.5px;line-height:1.6;color:${COLORS.muted};">
            Association des Professionnels de la Sécurité de l'Information du Congo<br>
            <a href="mailto:contact@apsi.cg" style="color:${COLORS.brand};text-decoration:none;">contact@apsi.cg</a>
            &nbsp;·&nbsp;
            <a href="${escapeHtml(site)}" style="color:${COLORS.brand};text-decoration:none;">apsi.cg</a>
          </p>
        </td>
        <td align="right" valign="top" style="width:76px;">
          <div style="display:inline-block;background:${COLORS.brand};color:${COLORS.white};font-family:'Segoe UI',Arial,sans-serif;font-size:13px;font-weight:700;letter-spacing:0.5px;padding:10px 12px;border-radius:10px;">APSI</div>
        </td>
      </tr>
    </table>
    <p style="margin:22px 0 0 0;font-size:11.5px;line-height:1.6;color:#9aa8a0;font-family:'Segoe UI',Arial,sans-serif;">
      Ce message vous a été adressé dans le cadre de votre demande d'adhésion à l'APSI-CG.
      Si vous n'êtes pas à l'origine de cette demande, ignorez simplement cet email.
    </p>
    <p style="margin:8px 0 0 0;font-size:11.5px;color:#9aa8a0;font-family:'Segoe UI',Arial,sans-serif;">
      © ${year} APSI-CG. Tous droits réservés.
    </p>
  `;
}

function chip(label, value, tone) {
  const palette = {
    green: { bg: "#eaf6ee", fg: COLORS.brand },
    lime: { bg: "#fdf6d8", fg: "#8a6d00" },
    gray: { bg: COLORS.paper, fg: COLORS.body },
    red: { bg: "#fdeeee", fg: "#b02a2a" },
  };
  const c = palette[tone] || palette.gray;
  return `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="display:inline-block;margin:0 6px 6px 0;">
      <tr>
        <td style="background:${c.bg};color:${c.fg};font-family:'Segoe UI',Arial,sans-serif;font-size:12.5px;font-weight:600;padding:7px 12px;border-radius:999px;">
          ${escapeHtml(label)}${value ? `&nbsp;:&nbsp;<strong>${escapeHtml(value)}</strong>` : ""}
        </td>
      </tr>
    </table>
  `;
}

export function renderEmail(env, { preheader = "", eyebrow = "", title, intro = "", body = "", meta = "", cta = null, footnote = "" }) {
  return `<!DOCTYPE html>
<html lang="fr" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="x-apple-disable-message-reformatting">
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background:#eef2f0;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#eef2f0;">
    <tr>
      <td align="center" style="padding:36px 16px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:${COLORS.white};border:1px solid ${COLORS.line};border-radius:18px;overflow:hidden;">
          <tr><td style="height:6px;background:${COLORS.brand};font-size:0;line-height:0;">&nbsp;</td></tr>
          <tr><td style="height:3px;background:${COLORS.lime};font-size:0;line-height:0;">&nbsp;</td></tr>
          <tr>
            <td style="padding:26px 34px 22px 34px;border-bottom:1px solid ${COLORS.line};">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="font-family:'Segoe UI',Arial,sans-serif;">
                    <span style="font-size:19px;font-weight:800;letter-spacing:-0.3px;color:${COLORS.ink};">APSI</span><span style="font-size:19px;font-weight:800;color:${COLORS.brand};">-CG</span>
                    <div style="font-size:11.5px;color:${COLORS.muted};margin-top:2px;letter-spacing:0.2px;">Sécurité de l'information · Congo</div>
                  </td>
                  <td align="right" style="font-family:'Segoe UI',Arial,sans-serif;">
                    <div style="display:inline-block;border:1px solid ${COLORS.line};border-radius:999px;padding:6px 12px;font-size:11.5px;font-weight:600;color:${COLORS.muted};">Espace adhésion</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:32px 34px 8px 34px;font-family:'Segoe UI',Arial,sans-serif;">
              ${eyebrow ? `<p style="margin:0 0 10px 0;font-size:11.5px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:${COLORS.brand};">${escapeHtml(eyebrow)}</p>` : ""}
              <h1 style="margin:0 0 14px 0;font-size:23px;line-height:1.3;color:${COLORS.ink};font-weight:700;letter-spacing:-0.3px;">${escapeHtml(title)}</h1>
              ${intro ? `<p style="margin:0 0 16px 0;font-size:15px;line-height:1.7;color:${COLORS.body};">${intro}</p>` : ""}
              ${meta}
              ${body}
              ${cta ? `
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 6px 0;">
                <tr>
                  <td style="background:${COLORS.brand};border-radius:11px;">
                    <a href="${escapeHtml(cta.url)}" style="display:inline-block;padding:14px 30px;font-size:15px;font-weight:700;color:${COLORS.white};text-decoration:none;font-family:'Segoe UI',Arial,sans-serif;">${escapeHtml(cta.label)}</a>
                  </td>
                </tr>
              </table>
              <p style="margin:14px 0 0 0;font-size:11.5px;line-height:1.6;color:${COLORS.muted};">Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :<br><span style="color:${COLORS.brand};word-break:break-all;">${escapeHtml(cta.url)}</span></p>
              ` : ""}
              ${footnote ? `<p style="margin:22px 0 0 0;font-size:13px;line-height:1.7;color:${COLORS.muted};">${footnote}</p>` : ""}
            </td>
          </tr>
          <tr>
            <td style="padding:6px 34px 30px 34px;font-family:'Segoe UI',Arial,sans-serif;">
              ${signature(env)}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function sendEmail(env, { to, subject, html, replyTo }) {
  const apiKey = env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("RESEND_API_KEY not set - email skipped");
    return null;
  }
  const from = env.EMAIL_FROM || DEFAULT_FROM;
  const payload = { from, to: [to], subject, html };
  if (replyTo) payload.reply_to = replyTo;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error("Resend error:", res.status, JSON.stringify(data));
    throw new Error(`Resend ${res.status}: ${data.error || JSON.stringify(data)}`);
  }
  return data;
}

export async function sendMembershipConfirmEmail(env, { name, email, confirmUrl, reference }) {
  const html = renderEmail(env, {
    preheader: "Confirmez votre adresse email pour activer votre demande d'adhésion APSI-CG.",
    eyebrow: "Confirmation d'adresse email",
    title: `Bienvenue${name ? `, ${name}` : ""} !`,
    intro: "Nous avons bien reçu votre demande d'adhésion à l'APSI-CG. Pour la poursuivre, merci de confirmer votre adresse email en cliquant sur le bouton ci-dessous.",
    meta: `<p style="margin:0 0 18px 0;">${chip("Référence du dossier", reference, "gray")}${chip("Validité du lien", "48 heures", "lime")}</p>`,
    body: `<p style="margin:0 0 4px 0;font-size:14px;line-height:1.7;color:${COLORS.body};">Après confirmation, votre dossier sera transmis à l'administration pour validation. Vous recevrez un nouvel email dès que votre compte sera activé.</p>`,
    cta: { label: "Confirmer mon adresse email", url: confirmUrl },
    footnote: "Ce lien est personnel et à usage unique. Il expirera automatiquement au bout de 48 heures.",
  });
  return sendEmail(env, {
    to: email,
    subject: "Confirmez votre adresse email — Demande d'adhésion APSI-CG",
    html,
  });
}

export async function sendMembershipReceivedEmail(env, { name, email, reference }) {
  const html = renderEmail(env, {
    preheader: `Votre demande d'adhésion ${reference} est enregistrée.`,
    eyebrow: "Demande enregistrée",
    title: "Votre demande est bien enregistrée",
    intro: `Bonjour${name ? ` ${name}` : ""}, votre demande d'adhésion a été enregistrée avec succès. Voici le récapitulatif de votre dossier.`,
    meta: `<p style="margin:0 0 18px 0;">${chip("Référence", reference, "gray")}${chip("Statut", "En attente de confirmation email", "lime")}</p>`,
    body: `<p style="margin:0;font-size:14px;line-height:1.7;color:${COLORS.body};">Prochaine étape : confirmez votre adresse email via le lien qui vous a été envoyé, puis attendez la validation de votre dossier par l'administration.</p>`,
    footnote: "Conservez votre référence de dossier pour tout échange avec notre équipe.",
  });
  return sendEmail(env, {
    to: email,
    subject: `Demande d'adhésion enregistrée — ${reference}`,
    html,
  });
}

export async function sendMembershipStatusEmail(env, { name, email, reference, status, categoryLabel, confidentialityLabel, loginUrl, notes }) {
  const validated = status === "validee";
  const html = renderEmail(env, {
    preheader: validated ? "Votre compte membre APSI-CG est activé." : "Mise à jour de votre demande d'adhésion.",
    eyebrow: validated ? "Compte activé" : "Mise à jour de votre dossier",
    title: validated ? "Votre compte membre est activé" : "Votre demande a été mise à jour",
    intro: `Bonjour${name ? ` ${name}` : ""}, ${validated
      ? "nous avons le plaisir de vous informer que votre adhésion à l'APSI-CG a été validée. Votre espace membre est désormais accessible."
      : "le statut de votre demande d'adhésion a évolué. Vous trouverez ci-dessous les informations à jour."}`,
    meta: `<p style="margin:0 0 18px 0;">${chip("Référence", reference, "gray")}${chip("Statut", validated ? "Validée" : (status === "rejetee" ? "Rejetée" : "En cours d'examen"), validated ? "green" : (status === "rejetee" ? "red" : "lime"))}${validated && categoryLabel ? chip("Statut membre", categoryLabel, "green") : ""}${validated && confidentialityLabel ? chip("Niveau d'accès", confidentialityLabel, "gray") : ""}</p>`,
    body: validated
      ? `<p style="margin:0;font-size:14px;line-height:1.7;color:${COLORS.body};">Connectez-vous à votre espace membre pour consulter vos droits, vos avantages et les ressources auxquelles vous avez accès.</p>`
      : `<p style="margin:0;font-size:14px;line-height:1.7;color:${COLORS.body};">${notes ? escapeHtml(notes) : "Vous pouvez suivre l'état de votre dossier à tout moment depuis votre espace membre."}</p>`,
    cta: validated ? { label: "Accéder à mon espace membre", url: loginUrl } : null,
    footnote: validated ? "Pour votre sécurité, ne partagez jamais vos identifiants de connexion." : "",
  });
  return sendEmail(env, {
    to: email,
    subject: validated ? "Votre compte membre APSI-CG est activé" : `Mise à jour de votre demande d'adhésion — ${reference}`,
    html,
  });
}

export async function sendAdminNewApplicationEmail(env, { reference, name, email, phone, categoryLabel }) {
  const adminUrl = (env.SITE_URL || "https://apsi-cg.pages.dev") + "/admin/adhesions";
  const html = renderEmail(env, {
    preheader: `Nouvelle demande d'adhésion ${reference}.`,
    eyebrow: "Administration",
    title: "Nouvelle demande d'adhésion",
    intro: "Une nouvelle demande d'adhésion vient d'être soumise sur le site.",
    meta: `<p style="margin:0 0 18px 0;">${chip("Référence", reference, "gray")}${chip("Statut demandé", categoryLabel, "green")}</p>`,
    body: `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-family:'Segoe UI',Arial,sans-serif;font-size:14px;color:${COLORS.body};">
      <tr><td style="padding:6px 0;font-weight:600;color:${COLORS.ink};width:120px;">Candidat</td><td style="padding:6px 0;">${escapeHtml(name)}</td></tr>
      <tr><td style="padding:6px 0;font-weight:600;color:${COLORS.ink};">Email</td><td style="padding:6px 0;">${escapeHtml(email)}</td></tr>
      <tr><td style="padding:6px 0;font-weight:600;color:${COLORS.ink};">Téléphone</td><td style="padding:6px 0;">${escapeHtml(phone || "-")}</td></tr>
    </table>`,
    cta: { label: "Traiter la demande", url: adminUrl },
    footnote: "La validation du dossier n'est possible qu'après confirmation de l'adresse email du candidat.",
  });
  return sendEmail(env, {
    to: env.ADMIN_EMAIL || "contact@apsi.cg",
    subject: `Nouvelle demande d'adhésion — ${reference}`,
    html,
  });
}

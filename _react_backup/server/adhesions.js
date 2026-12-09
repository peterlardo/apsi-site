import { Hono } from "hono";
import bcrypt from "bcryptjs";
import { requireAuth } from "./middleware.js";
import {
  sendMembershipConfirmEmail,
  sendMembershipReceivedEmail,
  sendAdminNewApplicationEmail,
  sendMembershipStatusEmail,
} from "./email-templates.js";
import {
  CATEGORY_DEFAULTS,
  CONFIDENTIALITY,
  FEATURES,
  APPLICATION_STATUS,
  APPLICANT_CATEGORIES,
  categoryLabel,
  confidentialityLabel,
  defaultAccessLevel,
  defaultConfidentiality,
  clampAccessLevel,
  sanitizeConfidentiality,
  sanitizeSiteBase,
  makeReference,
  makeToken,
  makeMemberCode,
  buildVerifyUrl,
} from "./member-access.js";

const adhesions = new Hono();

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_TOTAL_BYTES = 15 * 1024 * 1024;
const MAX_FILES = 5;
const ALLOWED_MIME = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp"]);
const VERIFY_TTL_MS = 48 * 3600 * 1000;

function isAdmin(user) {
  return Boolean(user && user.role === "admin");
}

function requireAdmin(c) {
  if (!isAdmin(c.get("user"))) {
    return c.json({ error: "Accès réservé à l'administration." }, 403);
  }
  return null;
}

function truthy(value) {
  return ["1", "true", "on", "oui", "yes"].includes(String(value ?? "").trim().toLowerCase());
}

function clean(value, max = 500) {
  return String(value ?? "").trim().slice(0, max);
}

function toBase64(buffer) {
  return Buffer.from(buffer).toString("base64");
}

async function readUpload(entry) {
  if (!entry || typeof entry === "string") return null;
  const mime = entry.type || "application/octet-stream";
  if (!ALLOWED_MIME.has(mime)) {
    return { error: `Format non accepté pour « ${entry.name} » (PDF, JPG, PNG ou WEBP uniquement).` };
  }
  const buffer = await entry.arrayBuffer();
  if (buffer.byteLength === 0) return null;
  if (buffer.byteLength > MAX_FILE_BYTES) {
    return { error: `« ${entry.name} » dépasse la taille maximale de 5 Mo.` };
  }
  return {
    file_name: entry.name || "document",
    mime_type: mime,
    file_size: buffer.byteLength,
    file_data: toBase64(buffer),
  };
}

function pickCategory(value) {
  return APPLICANT_CATEGORIES.includes(value) ? value : "nouveau";
}

adhesions.get("/features", requireAuth, async (c) => {
  const denied = requireAdmin(c);
  if (denied) return denied;
  return c.json({
    categories: Object.entries(CATEGORY_DEFAULTS).map(([key, value]) => ({ key, ...value })),
    confidentiality: Object.entries(CONFIDENTIALITY).map(([key, value]) => ({ key, ...value })),
    statuses: Object.entries(APPLICATION_STATUS).map(([key, value]) => ({ key, ...value })),
    applicantCategories: APPLICANT_CATEGORIES,
    features: FEATURES,
  });
});

adhesions.get("/stats", requireAuth, async (c) => {
  const denied = requireAdmin(c);
  if (denied) return denied;
  const rows = await c.env.DB.prepare(
    "SELECT status, COUNT(*) AS total FROM member_applications GROUP BY status"
  ).all();
  const counts = { soumise: 0, en_examen: 0, validee: 0, rejetee: 0 };
  for (const row of rows.results || []) counts[row.status] = row.total;
  counts.total = Object.values(counts).reduce((sum, n) => sum + n, 0);
  return c.json({ counts });
});

adhesions.post("/", async (c) => {
  const contentType = c.req.header("content-type") || "";
  if (!contentType.includes("multipart/form-data")) {
    return c.json({ error: "Formulaire invalide : envoi multipart attendu." }, 400);
  }

  let form;
  try {
    form = await c.req.formData();
  } catch {
    return c.json({ error: "Impossible de lire le formulaire envoyé." }, 400);
  }

  const firstName = clean(form.get("first_name"), 80);
  const lastName = clean(form.get("last_name"), 80);
  const email = clean(form.get("email"), 160).toLowerCase();
  const phone = clean(form.get("phone"), 40);
  const profession = clean(form.get("profession"), 120);
  const company = clean(form.get("company"), 160);
  const city = clean(form.get("city"), 80);
  const motivation = clean(form.get("motivation"), 2000);
  const requestedCategory = pickCategory(clean(form.get("requested_category"), 40));
  const requestedCommission = clean(form.get("requested_commission"), 120);
  const password = String(form.get("password") ?? "");
  const consent = truthy(form.get("consent"));

  const errors = [];
  if (!firstName) errors.push("Le prénom est requis.");
  if (!lastName) errors.push("Le nom est requis.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Adresse email invalide.");
  if (!phone) errors.push("Le numéro de téléphone est requis.");
  if (!profession) errors.push("La profession est requise.");
  if (password.length < 8) errors.push("Le mot de passe doit contenir au moins 8 caractères.");
  if (password.length > 200) errors.push("Le mot de passe est trop long.");
  if (!consent) errors.push("Vous devez accepter la politique de confidentialité.");
  if (requestedCategory === "commission" && !requestedCommission) {
    errors.push("Précisez la commission souhaitée.");
  }

  const uploads = [];
  const files = form.getAll("documents").filter((entry) => typeof entry !== "string" && entry && entry.size > 0);
  if (files.length > MAX_FILES) {
    errors.push(`Vous pouvez joindre au maximum ${MAX_FILES} pièces.`);
  }
  let totalBytes = 0;
  for (const file of files.slice(0, MAX_FILES)) {
    const parsed = await readUpload(file);
    if (parsed?.error) {
      errors.push(parsed.error);
      continue;
    }
    if (parsed) {
      totalBytes += parsed.file_size;
      uploads.push({ ...parsed, kind: clean(form.get(`document_kind_${file.name}`), 40) || "justificatif" });
    }
  }
  if (totalBytes > MAX_TOTAL_BYTES) {
    errors.push("Le total des pièces jointes ne doit pas dépasser 15 Mo.");
  }
  if (errors.length) return c.json({ error: errors[0], errors }, 400);

  const existingUser = await c.env.DB.prepare(
    "SELECT id, role, active, email_verified FROM users WHERE email = ?"
  ).bind(email).first();
  if (existingUser) {
    if (existingUser.role !== "membre") {
      return c.json({ error: "Cette adresse email est déjà associée à un compte." }, 409);
    }
    if (existingUser.active) {
      return c.json({ error: "Un compte membre actif existe déjà avec cette adresse email." }, 409);
    }
  }

  const pending = await c.env.DB.prepare(
    "SELECT id, reference FROM member_applications WHERE email = ? AND status IN ('soumise','en_examen') ORDER BY id DESC LIMIT 1"
  ).bind(email).first();
  if (pending) {
    return c.json(
      {
        error: "Une demande est déjà en cours pour cette adresse email.",
        reference: pending.reference,
        code: "demande_en_cours",
      },
      409
    );
  }

  let reference = makeReference();
  let applicationId = null;
  for (let attempt = 0; attempt < 4 && !applicationId; attempt += 1) {
    try {
      const inserted = await c.env.DB.prepare(
        `INSERT INTO member_applications
          (reference, first_name, last_name, email, phone, profession, company, city, motivation, requested_category, requested_commission, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'soumise')`
      ).bind(
        reference, firstName, lastName, email, phone || null, profession, company || null,
        city || null, motivation || null, requestedCategory, requestedCommission || null
      ).run();
      applicationId = inserted.meta.last_row_id;
    } catch (err) {
      if (!String(err.message || "").includes("UNIQUE")) throw err;
      reference = makeReference();
    }
  }
  if (!applicationId) {
    return c.json({ error: "Impossible d'enregistrer la demande. Réessayez." }, 500);
  }

  try {
    for (const doc of uploads) {
      await c.env.DB.prepare(
        `INSERT INTO member_application_documents
          (application_id, kind, file_name, mime_type, file_size, file_data)
         VALUES (?, ?, ?, ?, ?, ?)`
      ).bind(applicationId, doc.kind, doc.file_name, doc.mime_type, doc.file_size, doc.file_data).run();
    }
  } catch (err) {
    await c.env.DB.prepare("DELETE FROM member_applications WHERE id = ?").bind(applicationId).run();
    throw err;
  }

  const hash = await bcrypt.hash(password, 12);
  const verifyToken = makeToken();
  const verifyExpiresAt = new Date(Date.now() + VERIFY_TTL_MS).toISOString();
  const displayName = `${firstName} ${lastName}`;
  let userId = null;

  try {
    if (existingUser) {
      await c.env.DB.prepare(
        `UPDATE users
           SET password_hash = ?, name = ?, active = 0, email_verified = 0,
               verify_token = ?, verify_expires_at = ?, verify_sent_at = datetime('now'),
               updated_at = datetime('now')
         WHERE id = ?`
      ).bind(hash, displayName, verifyToken, verifyExpiresAt, existingUser.id).run();
      userId = existingUser.id;
    } else {
      const created = await c.env.DB.prepare(
        `INSERT INTO users (email, password_hash, name, role, active, email_verified, verify_token, verify_expires_at, verify_sent_at)
         VALUES (?, ?, ?, 'membre', 0, 0, ?, ?, datetime('now'))`
      ).bind(email, hash, displayName, verifyToken, verifyExpiresAt).run();
      userId = created.meta.last_row_id;
    }
    await c.env.DB.prepare(
      "UPDATE member_applications SET user_id = ?, updated_at = datetime('now') WHERE id = ?"
    ).bind(userId, applicationId).run();
  } catch (err) {
    await c.env.DB.prepare("DELETE FROM member_application_documents WHERE application_id = ?").bind(applicationId).run();
    await c.env.DB.prepare("DELETE FROM member_applications WHERE id = ?").bind(applicationId).run();
    throw err;
  }

  const siteBase = sanitizeSiteBase(form.get("site_url") || c.env.SITE_URL || c.env.CORS_ORIGIN);
  const confirmUrl = buildVerifyUrl(siteBase, verifyToken);
  let emailSent = false;
  try {
    const result = await sendMembershipConfirmEmail(c.env, {
      name: firstName,
      email,
      confirmUrl,
      reference,
    });
    emailSent = Boolean(result);
  } catch (err) {
    console.error("Membership confirmation email failed:", err.message);
  }
  try {
    await sendMembershipReceivedEmail(c.env, { name: firstName, email, reference });
  } catch (err) {
    console.error("Membership received email failed:", err.message);
  }
  try {
    await sendAdminNewApplicationEmail(c.env, {
      reference,
      name: displayName,
      email,
      phone,
      categoryLabel: categoryLabel(requestedCategory),
    });
  } catch (err) {
    console.error("Admin notification email failed:", err.message);
  }

  return c.json(
    {
      ok: true,
      reference,
      email,
      emailSent,
      message: emailSent
        ? "Votre demande a été enregistrée. Consultez votre boîte email pour confirmer votre adresse."
        : "Votre demande a été enregistrée. L'email de confirmation n'a pas pu être envoyé : utilisez « Renvoyer le lien » ou contactez l'administration.",
    },
    201
  );
});

function buildListQuery({ status, q }) {
  const clauses = [];
  const params = [];
  if (status) {
    clauses.push("a.status = ?");
    params.push(status);
  }
  if (q) {
    clauses.push("(a.reference LIKE ? OR a.email LIKE ? OR a.first_name LIKE ? OR a.last_name LIKE ?)");
    const like = `%${q}%`;
    params.push(like, like, like, like);
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  return { where, params };
}

adhesions.get("/", requireAuth, async (c) => {
  const denied = requireAdmin(c);
  if (denied) return denied;
  const status = clean(c.req.query("status"), 20);
  const q = clean(c.req.query("q"), 120);
  const { where, params } = buildListQuery({ status, q });
  const rows = await c.env.DB.prepare(
    `SELECT a.*, u.active AS user_active, u.email_verified,
            (SELECT COUNT(*) FROM member_application_documents d WHERE d.application_id = a.id) AS documents_count
       FROM member_applications a
       LEFT JOIN users u ON u.id = a.user_id
       ${where}
       ORDER BY a.created_at DESC
       LIMIT 300`
  ).bind(...params).all();
  return c.json({
    applications: rows.results || [],
    labels: {
      categories: Object.fromEntries(Object.entries(CATEGORY_DEFAULTS).map(([k, v]) => [k, v.label])),
      statuses: Object.fromEntries(Object.entries(APPLICATION_STATUS).map(([k, v]) => [k, v.label])),
    },
  });
});

adhesions.get("/:id", requireAuth, async (c) => {
  const denied = requireAdmin(c);
  if (denied) return denied;
  const id = Number.parseInt(c.req.param("id"), 10);
  const application = await c.env.DB.prepare("SELECT * FROM member_applications WHERE id = ?").bind(id).first();
  if (!application) return c.json({ error: "Demande introuvable." }, 404);
  const documents = await c.env.DB.prepare(
    "SELECT id, kind, file_name, mime_type, file_size, created_at FROM member_application_documents WHERE application_id = ? ORDER BY id"
  ).bind(id).all();
  let user = null;
  if (application.user_id) {
    user = await c.env.DB.prepare(
      "SELECT id, email, name, role, active, email_verified, created_at, updated_at FROM users WHERE id = ?"
    ).bind(application.user_id).first();
  }
  let member = null;
  if (application.member_id) {
    member = await c.env.DB.prepare("SELECT * FROM members WHERE id = ?").bind(application.member_id).first();
  }
  return c.json({
    application,
    documents: documents.results || [],
    user,
    member,
    categories: CATEGORY_DEFAULTS,
    confidentiality: CONFIDENTIALITY,
    features: FEATURES,
  });
});

adhesions.get("/:id/documents/:docId", requireAuth, async (c) => {
  const denied = requireAdmin(c);
  if (denied) return denied;
  const id = Number.parseInt(c.req.param("id"), 10);
  const docId = Number.parseInt(c.req.param("docId"), 10);
  const doc = await c.env.DB.prepare(
    "SELECT * FROM member_application_documents WHERE id = ? AND application_id = ?"
  ).bind(docId, id).first();
  if (!doc) return c.json({ error: "Pièce introuvable." }, 404);
  const bytes = Uint8Array.from(atob(doc.file_data), (ch) => ch.charCodeAt(0));
  return new Response(bytes, {
    headers: {
      "Content-Type": doc.mime_type || "application/octet-stream",
      "Content-Disposition": `attachment; filename="${encodeURIComponent(doc.file_name)}"`,
      "Cache-Control": "private, no-store",
    },
  });
});

async function ensureMember({ env, application, category, commission, confidentiality, accessLevel }) {
  const email = String(application.email || "").toLowerCase();
  let member = application.member_id
    ? await env.DB.prepare("SELECT * FROM members WHERE id = ?").bind(application.member_id).first()
    : null;
  if (!member && application.user_id) {
    member = await env.DB.prepare("SELECT * FROM members WHERE user_id = ?").bind(application.user_id).first();
  }
  if (!member && email) {
    member = await env.DB.prepare("SELECT * FROM members WHERE lower(email) = ?").bind(email).first();
  }

  if (member) {
    await env.DB.prepare(
      `UPDATE members
         SET user_id = ?, category = ?, commission = ?, confidentiality = ?, access_level = ?,
             status = 'actif', application_id = ?, email = COALESCE(email, ?),
             validated_at = datetime('now'), updated_at = datetime('now')
       WHERE id = ?`
    ).bind(
      application.user_id, category, commission, confidentiality, accessLevel,
      application.id, application.email, member.id
    ).run();
    return member.id;
  }

  const created = await env.DB.prepare(
    `INSERT INTO members
       (first_name, last_name, email, phone, profession, company, member_since, status, notes,
        user_id, category, commission, confidentiality, access_level, application_id, validated_at)
     VALUES (?, ?, ?, ?, ?, ?, date('now'), 'actif', NULL, ?, ?, ?, ?, ?, ?, datetime('now'))`
  ).bind(
    application.first_name, application.last_name, application.email, application.phone,
    application.profession, application.company, application.user_id, category, commission,
    confidentiality, accessLevel, application.id
  ).run();
  const memberId = created.meta.last_row_id;
  await env.DB.prepare("UPDATE members SET member_code = ? WHERE id = ?")
    .bind(makeMemberCode(memberId), memberId).run();
  return memberId;
}

adhesions.patch("/:id", requireAuth, async (c) => {
  const denied = requireAdmin(c);
  if (denied) return denied;
  const id = Number.parseInt(c.req.param("id"), 10);
  const body = await c.req.json().catch(() => ({}));
  const application = await c.env.DB.prepare("SELECT * FROM member_applications WHERE id = ?").bind(id).first();
  if (!application) return c.json({ error: "Demande introuvable." }, 404);
  const action = clean(body.action, 30);
  const admin = c.get("user");

  if (action === "review") {
    await c.env.DB.prepare(
      "UPDATE member_applications SET status = 'en_examen', updated_at = datetime('now') WHERE id = ?"
    ).bind(id).run();
    return c.json({ ok: true, status: "en_examen" });
  }

  if (action === "resend") {
    if (!application.user_id) return c.json({ error: "Aucun compte associé à cette demande." }, 400);
    const user = await c.env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(application.user_id).first();
    if (!user) return c.json({ error: "Compte introuvable." }, 404);
    if (user.email_verified) return c.json({ error: "L'adresse email est déjà confirmée." }, 409);
    if (user.verify_sent_at && Date.now() - new Date(user.verify_sent_at).getTime() < 60_000) {
      return c.json({ error: "Un email vient d'être envoyé. Patientez une minute avant de réessayer." }, 429);
    }
    const token = makeToken();
    const expiresAt = new Date(Date.now() + VERIFY_TTL_MS).toISOString();
    await c.env.DB.prepare(
      "UPDATE users SET verify_token = ?, verify_expires_at = ?, verify_sent_at = datetime('now') WHERE id = ?"
    ).bind(token, expiresAt, user.id).run();
    const siteBase = sanitizeSiteBase(body.site_url || c.env.SITE_URL || c.env.CORS_ORIGIN);
    let emailSent = false;
    try {
      const result = await sendMembershipConfirmEmail(c.env, {
        name: application.first_name,
        email: application.email,
        confirmUrl: buildVerifyUrl(siteBase, token),
        reference: application.reference,
      });
      emailSent = Boolean(result);
    } catch (err) {
      console.error("Resend verification failed:", err.message);
    }
    return c.json({ ok: true, emailSent });
  }

  if (action === "confirm-email") {
    if (!application.user_id) return c.json({ error: "Aucun compte associé à cette demande." }, 400);
    await c.env.DB.prepare(
      "UPDATE users SET email_verified = 1, verify_token = NULL, verify_expires_at = NULL, updated_at = datetime('now') WHERE id = ?"
    ).bind(application.user_id).run();
    return c.json({ ok: true, email_verified: true });
  }

  if (action === "validate") {
    if (!application.user_id) return c.json({ error: "Aucun compte associé : impossible de valider." }, 400);
    const user = await c.env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(application.user_id).first();
    if (!user) return c.json({ error: "Compte introuvable." }, 404);
    if (!user.email_verified) {
      return c.json(
        { error: "Le candidat doit d'abord confirmer son adresse email avant la validation." },
        409
      );
    }
    const category = CATEGORY_DEFAULTS[body.category] ? body.category : application.requested_category;
    const commission = clean(body.commission, 120) || application.requested_commission || (category === "commission" ? "Générale" : null);
    const confidentiality = sanitizeConfidentiality(body.confidentiality, defaultConfidentiality(category));
    const accessLevel = clampAccessLevel(body.access_level, defaultAccessLevel(category));

    const memberId = await ensureMember({
      env: c.env,
      application,
      category,
      commission,
      confidentiality,
      accessLevel,
    });

    const privileges = body.privileges && typeof body.privileges === "object" ? body.privileges : null;
    if (privileges) {
      for (const feature of FEATURES) {
        if (!Object.prototype.hasOwnProperty.call(privileges, feature.key)) continue;
        const granted = privileges[feature.key] ? 1 : 0;
        await c.env.DB.prepare(
          `INSERT INTO member_privileges (member_id, feature_key, granted, granted_by)
           VALUES (?, ?, ?, ?)
           ON CONFLICT(member_id, feature_key)
           DO UPDATE SET granted = excluded.granted, granted_by = excluded.granted_by, granted_at = datetime('now')`
        ).bind(memberId, feature.key, granted, admin.id).run();
      }
    }

    await c.env.DB.prepare(
      `UPDATE users SET active = 1, updated_at = datetime('now') WHERE id = ?`
    ).bind(user.id).run();
    await c.env.DB.prepare(
      `UPDATE member_applications
         SET status = 'validee', member_id = ?, reviewed_by = ?, reviewed_at = datetime('now'),
             review_notes = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).bind(memberId, admin.id, clean(body.notes, 1000) || null, id).run();

    const siteBase = sanitizeSiteBase(body.site_url || c.env.SITE_URL || c.env.CORS_ORIGIN);
    try {
      await sendMembershipStatusEmail(c.env, {
        name: application.first_name,
        email: application.email,
        reference: application.reference,
        status: "validee",
        categoryLabel: categoryLabel(category),
        confidentialityLabel: confidentialityLabel(confidentiality),
        loginUrl: `${siteBase.replace(/\/$/, "")}/connexion`,
      });
    } catch (err) {
      console.error("Validation email failed:", err.message);
    }

    return c.json({ ok: true, status: "validee", memberId, category, confidentiality, access_level: accessLevel });
  }

  if (action === "reject") {
    const notes = clean(body.notes, 1000);
    if (!notes) return c.json({ error: "Un motif est requis pour rejeter une demande." }, 400);
    await c.env.DB.prepare(
      `UPDATE member_applications
         SET status = 'rejetee', reviewed_by = ?, reviewed_at = datetime('now'),
             review_notes = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).bind(admin.id, notes, id).run();
    if (application.user_id) {
      await c.env.DB.prepare(
        "UPDATE refresh_tokens SET revoked_at = datetime('now') WHERE user_id = ? AND revoked_at IS NULL"
      ).bind(application.user_id).run();
    }
    try {
      await sendMembershipStatusEmail(c.env, {
        name: application.first_name,
        email: application.email,
        reference: application.reference,
        status: "rejetee",
        notes,
        loginUrl: null,
      });
    } catch (err) {
      console.error("Rejection email failed:", err.message);
    }
    return c.json({ ok: true, status: "rejetee" });
  }

  return c.json({ error: "Action inconnue." }, 400);
});

adhesions.delete("/:id", requireAuth, async (c) => {
  const denied = requireAdmin(c);
  if (denied) return denied;
  const id = Number.parseInt(c.req.param("id"), 10);
  const application = await c.env.DB.prepare("SELECT * FROM member_applications WHERE id = ?").bind(id).first();
  if (!application) return c.json({ error: "Demande introuvable." }, 404);
  if (application.status === "validee") {
    return c.json({ error: "Une demande validée ne peut pas être supprimée." }, 409);
  }
  await c.env.DB.prepare("DELETE FROM member_application_documents WHERE application_id = ?").bind(id).run();
  if (application.member_id) {
    await c.env.DB.prepare("DELETE FROM member_privileges WHERE member_id = ?").bind(application.member_id).run();
    await c.env.DB.prepare("DELETE FROM members WHERE id = ? AND (validated_at IS NULL OR status <> 'actif')").bind(application.member_id).run();
  }
  await c.env.DB.prepare("DELETE FROM member_applications WHERE id = ?").bind(id).run();
  if (application.user_id) {
    const user = await c.env.DB.prepare("SELECT id, role, active FROM users WHERE id = ?").bind(application.user_id).first();
    if (user && user.role === "membre" && !user.active) {
      await c.env.DB.prepare("DELETE FROM refresh_tokens WHERE user_id = ?").bind(user.id).run();
      await c.env.DB.prepare("DELETE FROM users WHERE id = ?").bind(user.id).run();
    }
  }
  return c.json({ ok: true });
});

export default adhesions;

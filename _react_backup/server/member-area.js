import { Hono } from "hono";
import { requireAuth } from "./middleware.js";
import {
  CATEGORY_DEFAULTS,
  CONFIDENTIALITY,
  FEATURES,
  APPLICATION_STATUS,
  categoryLabel,
  confidentialityLabel,
  effectivePrivileges,
} from "./member-access.js";

const memberArea = new Hono();

memberArea.use("*", requireAuth);

async function loadMember(c) {
  const user = c.get("user");
  const member = await c.env.DB.prepare("SELECT * FROM members WHERE user_id = ?").bind(user.id).first();
  return { user, member };
}

memberArea.get("/me", async (c) => {
  const { user, member } = await loadMember(c);
  if (!member) {
    const application = await c.env.DB.prepare(
      "SELECT reference, status, created_at, review_notes FROM member_applications WHERE user_id = ? ORDER BY id DESC LIMIT 1"
    ).bind(user.id).first();
    return c.json({
      member: null,
      user,
      application: application
        ? { ...application, statusLabel: APPLICATION_STATUS[application.status]?.label || application.status }
        : null,
      message: application
        ? "Votre demande d'adhésion est en cours de traitement."
        : "Aucun profil membre n'est associé à ce compte.",
    });
  }

  const overrides = await c.env.DB.prepare(
    "SELECT feature_key, granted FROM member_privileges WHERE member_id = ?"
  ).bind(member.id).all();
  const privileges = effectivePrivileges(member.access_level || 1, overrides.results || []);
  const application = member.application_id
    ? await c.env.DB.prepare(
        "SELECT reference, status, created_at, reviewed_at FROM member_applications WHERE id = ?"
      ).bind(member.application_id).first()
    : null;

  return c.json({
    member: {
      ...member,
      photo_data: undefined,
      categoryLabel: categoryLabel(member.category),
      confidentialityLabel: confidentialityLabel(member.confidentiality),
    },
    user,
    application,
    privileges,
    features: FEATURES.map((feature) => ({ ...feature, granted: Boolean(privileges[feature.key]) })),
    categories: CATEGORY_DEFAULTS,
    confidentiality: CONFIDENTIALITY,
  });
});

memberArea.get("/downloads", async (c) => {
  const { member } = await loadMember(c);
  if (!member) return c.json({ error: "Espace membre indisponible." }, 403);
  const level = member.access_level || 1;
  const rows = await c.env.DB.prepare(
    `SELECT id, title, description, category, file_name, file_size, mime_type, min_level, restricted, created_at
       FROM download_files
      ORDER BY created_at DESC`
  ).all();
  const files = (rows.results || []).filter((file) => {
    const minLevel = file.min_level || 0;
    if (level < minLevel) return false;
    if (file.restricted && level < 1) return false;
    return true;
  });
  return c.json({ files, accessLevel: level, confidentiality: member.confidentiality });
});

memberArea.get("/downloads/:id/file", async (c) => {
  const { member } = await loadMember(c);
  if (!member) return c.json({ error: "Espace membre indisponible." }, 403);
  const id = Number.parseInt(c.req.param("id"), 10);
  const file = await c.env.DB.prepare("SELECT * FROM download_files WHERE id = ?").bind(id).first();
  if (!file) return c.json({ error: "Fichier introuvable." }, 404);
  const level = member.access_level || 1;
  if (level < (file.min_level || 0)) {
    return c.json({ error: "Votre niveau d'accès ne permet pas de télécharger ce document." }, 403);
  }
  const bytes = Uint8Array.from(atob(file.file_data), (ch) => ch.charCodeAt(0));
  return new Response(bytes, {
    headers: {
      "Content-Type": file.mime_type || "application/octet-stream",
      "Content-Disposition": `attachment; filename="${encodeURIComponent(file.file_name)}"`,
      "Cache-Control": "private, no-store",
    },
  });
});

export default memberArea;

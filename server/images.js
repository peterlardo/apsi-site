import { Hono } from "hono";
import { requireAuth } from "./middleware.js";

const images = new Hono();

images.post("/upload", requireAuth, async (c) => {
  const body = await c.req.parseBody();
  const file = body["file"];
  if (!file || typeof file === "string") return c.json({ error: "Aucun fichier fourni" }, 400);

  const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"];
  if (!allowed.includes(file.type)) {
    return c.json({ error: "Format non supporté (jpg, png, webp, gif, svg)" }, 400);
  }

  const MAX_SIZE = 5 * 1024 * 1024;
  if (file.size > MAX_SIZE) {
    return c.json({ error: "Fichier trop volumineux (max 5 Mo)" }, 400);
  }

  const arrayBuf = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuf);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  const base64 = btoa(binary);

  const { meta } = await c.env.DB.prepare(
    "INSERT INTO content_images (file_name, mime_type, file_data) VALUES (?, ?, ?)"
  ).bind(file.name, file.type, base64).run();

  return c.json({ id: meta.last_row_id, url: `/api/content/images/${meta.last_row_id}` }, 201);
});

images.get("/images/:id", async (c) => {
  const row = await c.env.DB.prepare(
    "SELECT file_name, mime_type, file_data FROM content_images WHERE id = ?"
  ).bind(c.req.param("id")).first();
  if (!row) return c.json({ error: "Image introuvable" }, 404);

  const binary = atob(row.file_data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

  return new Response(bytes, {
    headers: {
      "Content-Type": row.mime_type,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
});

images.delete("/images/:id", requireAuth, async (c) => {
  const row = await c.env.DB.prepare("SELECT id FROM content_images WHERE id = ?")
    .bind(c.req.param("id")).first();
  if (!row) return c.json({ error: "Image introuvable" }, 404);
  await c.env.DB.prepare("DELETE FROM content_images WHERE id = ?")
    .bind(c.req.param("id")).run();
  return c.body(null, { status: 204 });
});

export default images;

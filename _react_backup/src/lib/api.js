const API_BASE =
  typeof window !== "undefined" &&
  ["localhost", "127.0.0.1"].includes(window.location.hostname)
    ? ""
    : import.meta.env.VITE_API_URL || "";

let accessToken = null;

const listeners = new Set();

export function setAccessToken(token) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

export function onAuthChange(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function emitAuthChange() {
  listeners.forEach((cb) => cb());
}

export class ApiError extends Error {
  constructor(message, status, data = {}) {
    super(message);
    this.status = status;
    this.data = data;
    this.code = data.code || null;
  }
}

export function siteBase() {
  if (typeof window === "undefined") return "";
  return `${window.location.origin}${import.meta.env.BASE_URL}`;
}

function queryString(params = {}) {
  return new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "")
  ).toString();
}

export async function apiFetch(path, { method = "GET", body, auth = true, retried = false } = {}) {
  const res = await fetch(`${API_BASE}/api${path}`, {
    method,
    credentials: auth ? "include" : "omit",
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(auth && accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && auth && !retried) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      return apiFetch(path, { method, body, auth, retried: true });
    }
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(data.error || "Erreur serveur", res.status, data);
  }
  return data;
}

async function apiUpload(path, formData, { auth = true, retried = false } = {}) {
  const res = await fetch(`${API_BASE}/api${path}`, {
    method: "POST",
    credentials: auth ? "include" : "omit",
    headers: auth && accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    body: formData,
  });
  if (res.status === 401 && auth && !retried) {
    const refreshed = await tryRefresh();
    if (refreshed) return apiUpload(path, formData, { auth, retried: true });
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(data.error || "Erreur serveur", res.status, data);
  }
  return data;
}

async function apiBlob(path, { auth = true, retried = false } = {}) {
  const res = await fetch(`${API_BASE}/api${path}`, {
    credentials: auth ? "include" : "omit",
    headers: auth && accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
  });
  if (res.status === 401 && auth && !retried) {
    const refreshed = await tryRefresh();
    if (refreshed) return apiBlob(path, { auth, retried: true });
  }
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new ApiError(data.error || "Téléchargement impossible", res.status, data);
  }
  return res;
}

export function saveBlobResponse(res, fallbackName) {
  const disposition = res.headers.get("Content-Disposition") || "";
  const match = disposition.match(/filename="?([^";]+)"?/i);
  const name = match ? decodeURIComponent(match[1]) : fallbackName || "document";
  return res.blob().then((blob) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  });
}

export async function getSiteContent() {
  return apiFetch("/content", { auth: false });
}

export async function uploadContentImage(file) {
  const base = import.meta.env.VITE_API_URL || "";
  const formData = new FormData();
  formData.append("file", file);
  const token = getAccessToken();
  const res = await fetch(`${base}/api/content/upload`, {
    method: "POST",
    credentials: "include",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new ApiError(data.error || "Erreur lors de l'upload", res.status);
  }
  return res.json();
}

export async function getBlogPost(slug) {
  return apiFetch(`/content/blog/${encodeURIComponent(slug)}`, { auth: false });
}

// ===== RGPD : consentement, contact, newsletter =====
export const consentApi = {
  save: (data) => apiFetch("/consents", { method: "POST", body: data, auth: false }),
  get: (email) => apiFetch(`/consents/${encodeURIComponent(email)}`, { auth: false }),
};

export const contactApi = {
  send: (data) => apiFetch("/contact", { method: "POST", body: data, auth: false }),
  access: (email) => apiFetch(`/contact/access/${encodeURIComponent(email)}`, { auth: false }),
  erase: (email) => apiFetch(`/contact/erase/${encodeURIComponent(email)}`, { method: "DELETE", auth: false }),
};

export const newsletterApi = {
  subscribe: (data) => apiFetch("/newsletter", { method: "POST", body: data, auth: false }),
  check: (email) => apiFetch(`/newsletter/check/${encodeURIComponent(email)}`, { auth: false }),
  unsubscribe: (email) =>
    apiFetch(`/newsletter/unsubscribe/${encodeURIComponent(email)}`, { method: "DELETE", auth: false }),
  count: () => apiFetch("/newsletter/count", { auth: false }),
};

export const getNewsletterSubscribers = () => apiFetch("/newsletter");
export const getNewsletterStats = () => apiFetch("/newsletter/stats");
export const deleteNewsletterSubscriber = (id) =>
  apiFetch(`/newsletter/admin/${id}`, { method: "DELETE" });

export async function getContentAdmin() {
  return apiFetch("/content/admin");
}

export async function saveSection(name, data) {
  return apiFetch(`/content/admin/${name}`, { method: "PUT", body: { data } });
}

export async function getBlogAdmin() {
  return apiFetch("/content/admin/blog");
}

export async function createBlogPost(post) {
  return apiFetch("/content/admin/blog", { method: "POST", body: post });
}

export async function updateBlogPost(id, post) {
  return apiFetch(`/content/admin/blog/${id}`, { method: "PUT", body: post });
}

export async function deleteBlogPost(id) {
  return apiFetch(`/content/admin/blog/${id}`, { method: "DELETE" });
}

// ===== Events =====
export async function getEvents() {
  return apiFetch("/content/events", { auth: false });
}

export async function getEvent(slug) {
  return apiFetch(`/content/events/${encodeURIComponent(slug)}`, { auth: false });
}

export async function getEventsAdmin() {
  return apiFetch("/content/admin/events");
}

export async function createEvent(event) {
  return apiFetch("/content/admin/events", { method: "POST", body: event });
}

export async function updateEvent(id, event) {
  return apiFetch(`/content/admin/events/${id}`, { method: "PUT", body: event });
}

export async function deleteEvent(id) {
  return apiFetch(`/content/admin/events/${id}`, { method: "DELETE" });
}

// ===== Downloads =====
export async function getDownloads() {
  return apiFetch("/downloads", { auth: false });
}

export async function getDownloadsAdmin() {
  return apiFetch("/downloads", { auth: false });
}

export async function getDownloadFile(id) {
  const base = import.meta.env.VITE_API_URL || "";
  const res = await fetch(`${base}/api/downloads/${id}`);
  if (!res.ok) throw new Error("Fichier introuvable");
  return res.json();
}

export async function downloadFileBlob(id, memberCode) {
  const base = import.meta.env.VITE_API_URL || "";
  const headers = {};
  if (memberCode) headers["X-Member-Code"] = memberCode;
  const res = await fetch(`${base}/api/downloads/${id}/file`, { headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Téléchargement impossible");
  }
  return res;
}

export async function verifyMember(code) {
  const base = import.meta.env.VITE_API_URL || "";
  const res = await fetch(`${base}/api/downloads/verify-member`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code }),
  });
  return res.json();
}

export async function createDownload(formData) {
  const base = import.meta.env.VITE_API_URL || "";
  const token = getAccessToken();
  const res = await fetch(`${base}/api/downloads`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Erreur lors de l'ajout");
  }
  return res.json();
}

export async function deleteDownload(id) {
  return apiFetch(`/downloads/${id}`, { method: "DELETE" });
}

// ===== Formations =====
export const getTrainings = (params = {}) => {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== "")
  ).toString();
  return apiFetch(`/trainings${qs ? `?${qs}` : ""}`, { auth: false });
};
export const createTrainingRegistration = (data) =>
  apiFetch("/trainings/registrations", { method: "POST", body: data, auth: false });
export const getTrainingsAdmin = (params = {}) => {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== "")
  ).toString();
  return apiFetch(`/trainings/admin${qs ? `?${qs}` : ""}`);
};
export const createTraining = (data) => apiFetch("/trainings/admin", { method: "POST", body: data });
export const updateTraining = (id, data) =>
  apiFetch(`/trainings/admin/${id}`, { method: "PUT", body: data });
export const deleteTraining = (id) => apiFetch(`/trainings/admin/${id}`, { method: "DELETE" });
export const getTrainingRegistrationsAdmin = (params = {}) => {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== "")
  ).toString();
  return apiFetch(`/trainings/admin/registrations${qs ? `?${qs}` : ""}`);
};
export const updateTrainingRegistration = (id, data) =>
  apiFetch(`/trainings/admin/registrations/${id}`, { method: "PUT", body: data });
export const deleteTrainingRegistration = (id) =>
  apiFetch(`/trainings/admin/registrations/${id}`, { method: "DELETE" });
// ===== Membres =====
export const getMembers = () => apiFetch("/members");
export const getMembersStats = () => apiFetch("/members/stats");
export const createMember = (member) => apiFetch("/members", { method: "POST", body: member });
export const updateMember = (id, member) =>
  apiFetch(`/members/${id}`, { method: "PUT", body: member });
export const deleteMember = (id) => apiFetch(`/members/${id}`, { method: "DELETE" });

// ===== Cotisations =====
export const getCotisations = (params = {}) => {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== "")
  ).toString();
  return apiFetch(`/cotisations${qs ? `?${qs}` : ""}`);
};
export const getCotisationsStats = () => apiFetch("/cotisations/stats");
export const createCotisation = (data) =>
  apiFetch("/cotisations", { method: "POST", body: data });
export const updateCotisation = (id, data) =>
  apiFetch(`/cotisations/${id}`, { method: "PUT", body: data });
export const deleteCotisation = (id) =>
  apiFetch(`/cotisations/${id}`, { method: "DELETE" });

// ===== Documents (archivage) =====
export const getDocuments = (params = {}) => {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== "")
  ).toString();
  return apiFetch(`/documents${qs ? `?${qs}` : ""}`);
};
export const getDocumentsStats = () => apiFetch("/documents/stats");
export function deleteDocument(id) {
  return apiFetch(`/documents/${id}`, { method: "DELETE" });
}
export async function uploadDocument(formData) {
  const res = await fetch(`${API_BASE}/api/documents`, {
    method: "POST",
    credentials: "include",
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    body: formData,
  });
  if (res.status === 401 && accessToken) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      return uploadDocument(formData);
    }
  }
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new ApiError(data.error || "Erreur lors de l'upload", res.status);
  }
  return res.json();
}

// ===== Projets / tâches / messages (collaboratif) =====
export const getProjects = () => apiFetch("/projects");
export const createProject = (data) => apiFetch("/projects", { method: "POST", body: data });
export const updateProject = (id, data) =>
  apiFetch(`/projects/${id}`, { method: "PUT", body: data });
export const deleteProject = (id) => apiFetch(`/projects/${id}`, { method: "DELETE" });
export const getTasks = (projectId) => apiFetch(`/projects/${projectId}/tasks`);
export const createTask = (projectId, data) =>
  apiFetch(`/projects/${projectId}/tasks`, { method: "POST", body: data });
export const updateTask = (taskId, data) =>
  apiFetch(`/projects/tasks/${taskId}`, { method: "PUT", body: data });
export const deleteTask = (taskId) =>
  apiFetch(`/projects/tasks/${taskId}`, { method: "DELETE" });
export const getMessages = (projectId) => apiFetch(`/projects/${projectId}/messages`);
export const createMessage = (projectId, body) =>
  apiFetch(`/projects/${projectId}/messages`, { method: "POST", body: { body } });
export const deleteMessage = (messageId) =>
  apiFetch(`/projects/messages/${messageId}`, { method: "DELETE" });

// ===== Factures =====
export const getInvoices = (params = {}) => {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== "")
  ).toString();
  return apiFetch(`/invoices${qs ? `?${qs}` : ""}`);
};
export const getInvoicesStats = () => apiFetch("/invoices/stats");
export const createInvoice = (data) => apiFetch("/invoices", { method: "POST", body: data });
export const updateInvoice = (id, data) =>
  apiFetch(`/invoices/${id}`, { method: "PUT", body: data });
export const deleteInvoice = (id) => apiFetch(`/invoices/${id}`, { method: "DELETE" });

// ===== Adhésions & espace membre =====
export const adhesionsApi = {
  catalog: () => apiFetch("/adhesions/features", { auth: false }),
  submit: (formData) => apiUpload("/adhesions", formData, { auth: false }),
  list: (params = {}) => {
    const qs = queryString(params);
    return apiFetch(`/adhesions${qs ? `?${qs}` : ""}`);
  },
  stats: () => apiFetch("/adhesions/stats"),
  get: (id) => apiFetch(`/adhesions/${id}`),
  update: (id, body) => apiFetch(`/adhesions/${id}`, { method: "PATCH", body }),
  remove: (id) => apiFetch(`/adhesions/${id}`, { method: "DELETE" }),
  documentBlob: (id, docId) => apiBlob(`/adhesions/${id}/documents/${docId}`),
};

export const memberApi = {
  me: () => apiFetch("/member/me"),
  downloads: () => apiFetch("/member/downloads"),
  fileBlob: (id) => apiBlob(`/member/downloads/${id}/file`),
};

export const authApi = {
  verifyEmail: (token) =>
    apiFetch(`/auth/verify-email?token=${encodeURIComponent(token)}`, { auth: false }),
  resendVerification: (email) =>
    apiFetch("/auth/resend-verification", {
      method: "POST",
      auth: false,
      body: { email, site_url: siteBase() },
    }),
};

async function tryRefresh() {
  const res = await fetch(`${API_BASE}/api/auth/refresh`, {
    method: "POST",
    credentials: "include",
  });
  if (!res.ok) {
    setAccessToken(null);
    emitAuthChange();
    return false;
  }
  const data = await res.json();
  setAccessToken(data.accessToken);
  emitAuthChange();
  return true;
}



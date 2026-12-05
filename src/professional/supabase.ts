const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || "").replace(/\/+$/, "");
const SUPABASE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "";

const SESSION_KEY = "portfolio-certification-admin-session";
const STORAGE_BUCKET = "portfolio-certificates";

export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

export type CertificateStatus = "draft" | "published";

export type Certificate = {
  id: string;
  title: string;
  issuer: string;
  category: string;
  issue_date: string;
  description: string | null;
  verification_url: string | null;
  file_path: string;
  file_name: string;
  file_mime_type: string;
  file_size: number;
  status: CertificateStatus;
  display_order: number;
  created_at: string;
  updated_at: string;
};

export type CertificateInput = Omit<
  Certificate,
  "id" | "created_at" | "updated_at"
>;

export type AdminSession = {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  user: { id: string; email?: string };
};

type AuthPayload = {
  access_token: string;
  refresh_token: string;
  expires_in?: number;
  expires_at?: number;
  user: { id: string; email?: string };
};

function requireConfig() {
  if (!supabaseConfigured) {
    throw new Error(
      "Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your local environment and GitHub Actions secrets."
    );
  }
}

function readResponse<T>(response: Response): Promise<T> {
  return response.text().then((raw) => {
    if (!response.ok) {
      let message = raw || "Supabase request failed.";
      try {
        const parsed = JSON.parse(raw);
        message =
          parsed.message ||
          parsed.msg ||
          parsed.error_description ||
          parsed.error ||
          message;
      } catch {
        // Keep the original response text.
      }
      throw new Error(String(message));
    }
    if (!raw) return null as T;
    return JSON.parse(raw) as T;
  });
}

function makeSession(payload: AuthPayload): AdminSession {
  return {
    access_token: payload.access_token,
    refresh_token: payload.refresh_token,
    expires_at: payload.expires_at
      ? payload.expires_at * 1000
      : Date.now() + (payload.expires_in || 3600) * 1000,
    user: payload.user
  };
}

function storeSession(session: AdminSession) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearAdminSession() {
  sessionStorage.removeItem(SESSION_KEY);
}

export function getStoredAdminSession(): AdminSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AdminSession) : null;
  } catch {
    return null;
  }
}

async function refreshSession(current: AdminSession): Promise<AdminSession> {
  requireConfig();
  const response = await fetch(
    SUPABASE_URL + "/auth/v1/token?grant_type=refresh_token",
    {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ refresh_token: current.refresh_token })
    }
  );
  const payload = await readResponse<AuthPayload>(response);
  const next = makeSession(payload);
  storeSession(next);
  return next;
}

export async function getCurrentAdminSession(): Promise<AdminSession | null> {
  const current = getStoredAdminSession();
  if (!current) return null;
  if (current.expires_at > Date.now() + 60_000) return current;
  try {
    return await refreshSession(current);
  } catch {
    clearAdminSession();
    return null;
  }
}

async function requestWithToken<T>(
  path: string,
  init: RequestInit,
  token?: string
): Promise<T> {
  const headers = new Headers(init.headers || {});
  headers.set("apikey", SUPABASE_KEY);
  if (token) headers.set("Authorization", "Bearer " + token);
  else headers.delete("Authorization");
  const response = await fetch(SUPABASE_URL + path, {
    ...init,
    headers,
    cache: "no-store"
  });
  return readResponse<T>(response);
}

async function publicRequest<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  requireConfig();
  return requestWithToken<T>(path, init);
}

async function adminRequest<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  requireConfig();
  let session = await getCurrentAdminSession();
  if (!session) throw new Error("Your admin session has expired. Please sign in again.");

  try {
    return await requestWithToken<T>(path, init, session.access_token);
  } catch (error) {
    if (!(error instanceof Error) || !/JWT|token|expired|401/i.test(error.message)) {
      throw error;
    }
    session = await refreshSession(session);
    return requestWithToken<T>(path, init, session.access_token);
  }
}

export async function signInWithPassword(
  email: string,
  password: string
): Promise<AdminSession> {
  requireConfig();
  const response = await fetch(
    SUPABASE_URL + "/auth/v1/token?grant_type=password",
    {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email: email.trim(), password })
    }
  );
  const payload = await readResponse<AuthPayload>(response);
  const session = makeSession(payload);
  storeSession(session);
  return session;
}

export async function signOut() {
  const session = getStoredAdminSession();
  if (session && supabaseConfigured) {
    try {
      await requestWithToken<null>(
        "/auth/v1/logout",
        { method: "POST" },
        session.access_token
      );
    } catch {
      // Always clear the local session even if the remote logout has expired.
    }
  }
  clearAdminSession();
}

export async function isPortfolioAdmin(): Promise<boolean> {
  const result = await adminRequest<boolean>("/rest/v1/rpc/portfolio_is_admin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}"
  });
  return result === true;
}

export async function listPublishedCertificates(): Promise<Certificate[]> {
  return publicRequest<Certificate[]>(
    "/rest/v1/portfolio_certificates?select=*&status=eq.published&order=display_order.asc,issue_date.desc,created_at.desc"
  );
}

export async function listAdminCertificates(): Promise<Certificate[]> {
  return adminRequest<Certificate[]>(
    "/rest/v1/portfolio_certificates?select=*&order=created_at.desc"
  );
}

function encodeStoragePath(path: string) {
  return path.split("/").map(encodeURIComponent).join("/");
}

export async function createCertificateSignedUrl(
  path: string
): Promise<string> {
  const result = await publicRequest<{ signedURL: string }>(
    "/storage/v1/object/sign/" +
      STORAGE_BUCKET +
      "/" +
      encodeStoragePath(path),
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ expiresIn: 3600 })
    }
  );
  const signed = result.signedURL;
  return signed.startsWith("http")
    ? signed
    : SUPABASE_URL +
        "/storage/v1" +
        (signed.startsWith("/") ? signed : "/" + signed);
}

export async function uploadCertificateFile(
  file: File
): Promise<string> {
  const session = await getCurrentAdminSession();
  if (!session) throw new Error("Please sign in again before uploading.");
  const safeName =
    file.name.replace(/[^\w.-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120) ||
    "certificate";
  const path = crypto.randomUUID() + "/" + safeName;
  await adminRequest(
    "/storage/v1/object/" + STORAGE_BUCKET + "/" + encodeStoragePath(path),
    {
      method: "POST",
      headers: {
        "Content-Type": file.type,
        "x-upsert": "false"
      },
      body: file
    }
  );
  return path;
}

export async function deleteCertificateFile(path: string) {
  await adminRequest("/storage/v1/object/" + STORAGE_BUCKET, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prefixes: [path] })
  });
}

export async function createCertificate(
  input: CertificateInput
): Promise<Certificate> {
  const rows = await adminRequest<Certificate[]>(
    "/rest/v1/portfolio_certificates",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Prefer: "return=representation"
      },
      body: JSON.stringify(input)
    }
  );
  return rows[0];
}

export async function updateCertificate(
  id: string,
  changes: Partial<CertificateInput>
): Promise<Certificate> {
  const rows = await adminRequest<Certificate[]>(
    "/rest/v1/portfolio_certificates?id=eq." + encodeURIComponent(id),
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Prefer: "return=representation"
      },
      body: JSON.stringify(changes)
    }
  );
  return rows[0];
}

export async function removeCertificate(id: string) {
  await adminRequest(
    "/rest/v1/portfolio_certificates?id=eq." + encodeURIComponent(id),
    { method: "DELETE" }
  );
}


export type AvailabilityStatus =
  | "hidden"
  | "open_to_work"
  | "open_to_collaborations"
  | "open_to_internships"
  | "open_to_freelance"
  | "currently_unavailable";

export type PortfolioAvailability = {
  id: number;
  availability_status: AvailabilityStatus;
  updated_at: string;
};

export type PortfolioMessageStatus = "new" | "read" | "archived";

export type PortfolioMessage = {
  id: string;
  name: string;
  email: string;
  message: string;
  status: PortfolioMessageStatus;
  created_at: string;
  read_at: string | null;
};

export type NewPortfolioMessage = {
  name: string;
  email: string;
  message: string;
};

export type PortfolioMaintenanceSettings = {
  id: number;
  maintenance_mode: boolean;
  updated_at: string;
};

export async function getPublicMaintenanceMode(): Promise<boolean> {
  const rows = await publicRequest<PortfolioMaintenanceSettings[]>(
    "/rest/v1/portfolio_settings?select=id,maintenance_mode&id=eq.1&limit=1"
  );
  return Boolean(rows[0]?.maintenance_mode);
}

export async function getAdminMaintenanceMode(): Promise<boolean> {
  const rows = await adminRequest<PortfolioMaintenanceSettings[]>(
    "/rest/v1/portfolio_settings?select=id,maintenance_mode,updated_at&id=eq.1&limit=1"
  );
  if (!rows[0]) {
    throw new Error("Maintenance settings are missing. Run supabase/migrations/202612060003_portfolio_maintenance_mode.sql in Supabase.");
  }
  return Boolean(rows[0].maintenance_mode);
}

export async function updateAdminMaintenanceMode(
  maintenance_mode: boolean
): Promise<boolean> {
  const rows = await adminRequest<PortfolioMaintenanceSettings[]>(
    "/rest/v1/portfolio_settings?id=eq.1",
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Prefer: "return=representation"
      },
      body: JSON.stringify({ maintenance_mode })
    }
  );
  if (!rows[0]) {
    throw new Error("Could not update maintenance mode. Check that the maintenance migration has been applied.");
  }
  return Boolean(rows[0].maintenance_mode);
}

export async function getPublicAvailability(): Promise<PortfolioAvailability | null> {
  const rows = await publicRequest<PortfolioAvailability[]>(
    "/rest/v1/portfolio_settings?select=id,availability_status,updated_at&id=eq.1&limit=1"
  );
  return rows[0] || null;
}

export async function submitPortfolioMessage(input: NewPortfolioMessage): Promise<void> {
  await publicRequest<null>("/rest/v1/portfolio_contact_messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Prefer: "return=minimal"
    },
    body: JSON.stringify({
      name: input.name.trim(),
      email: input.email.trim(),
      message: input.message.trim()
    })
  });
}

export async function listPortfolioMessages(): Promise<PortfolioMessage[]> {
  return adminRequest<PortfolioMessage[]>(
    "/rest/v1/portfolio_contact_messages?select=id,name,email,message,status,created_at,read_at&order=created_at.desc&limit=100"
  );
}

export async function updatePortfolioMessageStatus(
  id: string,
  status: PortfolioMessageStatus
): Promise<void> {
  await adminRequest<null>(
    "/rest/v1/portfolio_contact_messages?id=eq." + encodeURIComponent(id),
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Prefer: "return=minimal"
      },
      body: JSON.stringify({
        status,
        read_at: status === "new" ? null : new Date().toISOString()
      })
    }
  );
}

export async function getAdminAvailability(): Promise<PortfolioAvailability> {
  const rows = await adminRequest<PortfolioAvailability[]>(
    "/rest/v1/portfolio_settings?select=id,availability_status,updated_at&id=eq.1&limit=1"
  );
  if (!rows[0]) throw new Error("Portfolio settings row is missing. Run the portfolio contact and availability SQL first.");
  return rows[0];
}

export async function updateAdminAvailability(
  availability_status: AvailabilityStatus
): Promise<PortfolioAvailability> {
  const rows = await adminRequest<PortfolioAvailability[]>(
    "/rest/v1/portfolio_settings?id=eq.1",
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Prefer: "return=representation"
      },
      body: JSON.stringify({ availability_status })
    }
  );
  if (!rows[0]) throw new Error("Could not update portfolio availability.");
  return rows[0];
}

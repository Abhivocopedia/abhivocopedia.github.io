import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  clearAdminSession,
  createCertificate,
  createCertificateSignedUrl,
  deleteCertificateFile,
  getCurrentAdminSession,
  getAdminMaintenanceMode,
  isPortfolioAdmin,
  listAdminCertificates,
  listPublishedCertificates,
  removeCertificate,
  signInWithPassword,
  signOut,
  supabaseConfigured,
  updateCertificate,
  updateAdminMaintenanceMode,
  uploadCertificateFile,
  type AdminSession,
  type Certificate,
  type CertificateInput,
  type CertificateStatus
} from "./supabase";

const EMPTY_FORM = {
  title: "",
  issuer: "",
  category: "Technology",
  issue_date: new Date().toISOString().slice(0, 10),
  description: "",
  verification_url: "",
  status: "draft" as CertificateStatus,
  display_order: 0
};

function readableDate(value: string) {
  if (!value) return "Date not provided";
  return new Date(value + "T00:00:00").toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric"
  });
}

function safeExternalUrl(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

type CertificationsSectionProps = {
  onAvailabilityChange: (available: boolean) => void;
};

export function CertificationsSection({
  onAvailabilityChange
}: CertificationsSectionProps) {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [fileUrls, setFileUrls] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const signedUrlCache = useRef<Record<string, {
    filePath: string;
    url: string;
    createdAt: number;
  }>>({});

  useEffect(() => {
    let active = true;
    let refreshInFlight = false;
    let hasLoaded = false;
    const signedUrlRefreshAfterMs = 50 * 60 * 1000;

    const refreshCertificates = async () => {
      if (!active || refreshInFlight || document.visibilityState === "hidden") return;
      refreshInFlight = true;
      const initialLoad = !hasLoaded;
      if (initialLoad) setLoading(true);

      try {
        if (!supabaseConfigured) {
          if (active) onAvailabilityChange(false);
          return;
        }

        const rows = await listPublishedCertificates();
        const now = Date.now();
        const entries = await Promise.all(
          rows.map(async (row) => {
            const cached = signedUrlCache.current[row.id];
            if (
              cached &&
              cached.filePath === row.file_path &&
              cached.url &&
              now - cached.createdAt < signedUrlRefreshAfterMs
            ) {
              return [row.id, cached] as const;
            }

            try {
              const url = await createCertificateSignedUrl(row.file_path);
              return [row.id, { filePath: row.file_path, url, createdAt: Date.now() }] as const;
            } catch {
              return [row.id, { filePath: row.file_path, url: "", createdAt: now }] as const;
            }
          })
        );

        if (!active) return;

        signedUrlCache.current = Object.fromEntries(entries);
        const availableUrls = Object.fromEntries(
          entries
            .filter((entry) => Boolean(entry[1].url))
            .map(([id, entry]) => [id, entry.url])
        );
        const availableCertificates = rows.filter((row) => Boolean(availableUrls[row.id]));

        setCertificates(availableCertificates);
        setFileUrls(availableUrls);
        setError("");
        onAvailabilityChange(availableCertificates.length > 0);
      } catch {
        // Preserve the last good public list while the network is temporarily unavailable.
        if (active && !hasLoaded) {
          setError("Certificates are temporarily unavailable.");
          setCertificates([]);
          setFileUrls({});
          onAvailabilityChange(false);
        }
      } finally {
        hasLoaded = true;
        if (active && initialLoad) setLoading(false);
        refreshInFlight = false;
      }
    };

    void refreshCertificates();
    const interval = window.setInterval(() => void refreshCertificates(), 10000);
    const handleFocus = () => void refreshCertificates();
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") void refreshCertificates();
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [onAvailabilityChange]);

  if (loading || error || certificates.length === 0) {
    return null;
  }

  return (
    <section className="content-section certificates-section" id="certifications">
      <div className="section-heading">
        <div className="section-heading-number">05</div>
        <div className="section-heading-copy">
          <p className="eyebrow">PROFESSIONAL DEVELOPMENT</p>
          <h2>Credentials earned.</h2>
          <p className="section-heading-description">
            Certifications, learning milestones and verified work.
          </p>
        </div>
      </div>

      <div className="certificates-grid">
        {certificates.map((certificate) => {
          const verificationUrl = safeExternalUrl(certificate.verification_url);
          return (
            <article className="certificate-card" key={certificate.id}>
              <div className="certificate-card-top">
                <span className="certificate-category">{certificate.category}</span>
                <span className="certificate-date">
                  {readableDate(certificate.issue_date)}
                </span>
              </div>
              <h3>{certificate.title}</h3>
              <p className="certificate-issuer">{certificate.issuer}</p>
              {certificate.description && (
                <p className="certificate-description">{certificate.description}</p>
              )}
              <div className="certificate-actions">
                {fileUrls[certificate.id] && (
                  <a
                    href={fileUrls[certificate.id]}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    VIEW CERTIFICATE <span aria-hidden="true">↗</span>
                  </a>
                )}
                {verificationUrl && (
                  <a
                    href={verificationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    VERIFY <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function CertificationManager() {
  useEffect(() => {
    const previousTitle = document.title;
    const existingRobots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const previousRobots = existingRobots?.content;
    const robots = existingRobots || document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex, nofollow";
    if (!existingRobots) document.head.appendChild(robots);
    document.title = "Certification Manager | Private Admin";

    return () => {
      document.title = previousTitle;
      if (existingRobots && previousRobots !== undefined) {
        existingRobots.content = previousRobots;
      } else {
        robots.remove();
      }
    };
  }, []);
  const [session, setSession] = useState<AdminSession | null>(null);
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);
  const [authBusy, setAuthBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<Certificate | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [maintenanceLoading, setMaintenanceLoading] = useState(true);
  const [maintenanceSaving, setMaintenanceSaving] = useState(false);
  const [maintenanceError, setMaintenanceError] = useState("");


  async function refreshCertificates() {
    setLoading(true);
    try {
      setCertificates(await listAdminCertificates());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load certificates.");
    } finally {
      setLoading(false);
    }
  }

  async function refreshMaintenanceMode() {
    setMaintenanceLoading(true);
    setMaintenanceError("");
    try {
      setMaintenanceMode(await getAdminMaintenanceMode());
    } catch (caught) {
      setMaintenanceError(
        caught instanceof Error
          ? caught.message
          : "Could not load website maintenance settings."
      );
    } finally {
      setMaintenanceLoading(false);
    }
  }

  async function toggleMaintenanceMode() {
    if (maintenanceLoading || maintenanceSaving) return;
    const nextValue = !maintenanceMode;
    setMaintenanceSaving(true);
    setMaintenanceError("");
    setError("");
    setNotice("");
    try {
      const savedValue = await updateAdminMaintenanceMode(nextValue);
      setMaintenanceMode(savedValue);
      setNotice(
        savedValue
          ? "Maintenance mode is ON. Visitors will now see the maintenance page."
          : "Maintenance mode is OFF. Your portfolio is live again."
      );
    } catch (caught) {
      setMaintenanceError(
        caught instanceof Error
          ? caught.message
          : "Could not update website maintenance mode."
      );
    } finally {
      setMaintenanceSaving(false);
    }
  }

  useEffect(() => {
    let active = true;
    async function restore() {
      if (!supabaseConfigured) {
        setChecking(false);
        return;
      }
      try {
        const current = await getCurrentAdminSession();
        if (!current) return;
        const allowed = await isPortfolioAdmin();
        if (!active) return;
        if (allowed) {
          setSession(current);
          setAuthorized(true);
          await Promise.all([refreshCertificates(), refreshMaintenanceMode()]);
        } else {
          await signOut();
          setError("This account is not authorized to manage portfolio certificates.");
        }
      } catch (caught) {
        if (active) setError(caught instanceof Error ? caught.message : "Could not restore admin session.");
        clearAdminSession();
      } finally {
        if (active) setChecking(false);
      }
    }
    void restore();
    return () => {
      active = false;
    };
  }, []);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setAuthBusy(true);
    try {
      const nextSession = await signInWithPassword(email, password);
      if (!(await isPortfolioAdmin())) {
        await signOut();
        throw new Error("This account is not authorized to manage portfolio certificates.");
      }
      setSession(nextSession);
      setAuthorized(true);
      setPassword("");
      await Promise.all([refreshCertificates(), refreshMaintenanceMode()]);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Sign-in failed.");
    } finally {
      setAuthBusy(false);
      setChecking(false);
    }
  }

  function startNew() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFile(null);
    setError("");
    setNotice("");
    setFormOpen(true);
  }

  function startEdit(certificate: Certificate) {
    setEditing(certificate);
    setForm({
      title: certificate.title,
      issuer: certificate.issuer,
      category: certificate.category,
      issue_date: certificate.issue_date,
      description: certificate.description || "",
      verification_url: certificate.verification_url || "",
      status: certificate.status,
      display_order: certificate.display_order
    });
    setFile(null);
    setError("");
    setNotice("");
    setFormOpen(true);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!editing && !file) {
      setError("Choose a certificate file before saving.");
      return;
    }
    if (file) {
      const allowed = ["application/pdf", "image/png", "image/jpeg"];
      if (!allowed.includes(file.type)) {
        setError("Only PDF, PNG and JPG files are supported.");
        return;
      }
      if (file.size > 20 * 1024 * 1024) {
        setError("The certificate file must be 20 MB or smaller.");
        return;
      }
    }
    const verificationUrl = safeExternalUrl(form.verification_url.trim());
    if (form.verification_url.trim() && !verificationUrl) {
      setError("Enter a valid HTTP or HTTPS verification URL.");
      return;
    }

    setSaving(true);
    let uploadedPath = "";
    let databaseSaved = false;
    try {
      if (!session) throw new Error("Please sign in again.");
      let filePath = editing?.file_path || "";
      let fileName = editing?.file_name || "";
      let mimeType = editing?.file_mime_type || "";
      let fileSize = editing?.file_size || 0;

      if (file) {
        uploadedPath = await uploadCertificateFile(file);
        filePath = uploadedPath;
        fileName = file.name;
        mimeType = file.type;
        fileSize = file.size;
      }

      const payload: CertificateInput = {
        title: form.title.trim(),
        issuer: form.issuer.trim(),
        category: form.category.trim(),
        issue_date: form.issue_date,
        description: form.description.trim() || null,
        verification_url: verificationUrl,
        file_path: filePath,
        file_name: fileName,
        file_mime_type: mimeType,
        file_size: fileSize,
        status: form.status,
        display_order: Number(form.display_order) || 0
      };

      if (editing) {
        await updateCertificate(editing.id, payload);
        databaseSaved = true;
        if (uploadedPath && editing.file_path !== uploadedPath) {
          try {
            await deleteCertificateFile(editing.file_path);
          } catch {
            // The certificate record now points to the replacement file.
          }
        }
      } else {
        await createCertificate(payload);
        databaseSaved = true;
      }

      setNotice(form.status === "published" ? "Certificate published." : "Draft saved.");
      setFormOpen(false);
      setEditing(null);
      setFile(null);
      await refreshCertificates();
    } catch (caught) {
      if (uploadedPath && !databaseSaved) {
        try {
          await deleteCertificateFile(uploadedPath);
        } catch {
          // Leave cleanup for a later manual check if the upload could not be removed.
        }
      }
      setError(caught instanceof Error ? caught.message : "Could not save this certificate.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(certificate: Certificate) {
    setError("");
    setNotice("");
    const status: CertificateStatus =
      certificate.status === "published" ? "draft" : "published";
    try {
      await updateCertificate(certificate.id, { status });
      setNotice(status === "published" ? "Certificate published." : "Certificate moved to drafts.");
      await refreshCertificates();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not update publication status.");
    }
  }

  async function handleDelete(certificate: Certificate) {
    if (!window.confirm("Delete this certificate permanently?")) return;
    setError("");
    setNotice("");
    try {
      await removeCertificate(certificate.id);
      try {
        await deleteCertificateFile(certificate.file_path);
      } catch {
        setNotice("Certificate record deleted. The stored file may need manual cleanup.");
      }
      await refreshCertificates();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not delete this certificate.");
    }
  }

  async function handleLogout() {
    await signOut();
    setSession(null);
    setAuthorized(false);
    setCertificates([]);
    setFormOpen(false);
  }

  if (!supabaseConfigured) {
    return (
      <main className="cert-admin-page">
        <div className="cert-admin-shell">
          <p className="eyebrow">PRIVATE CERTIFICATION MANAGER</p>
          <h1>Configuration needed.</h1>
          <p>
            Add the Supabase URL and public key to the local environment and GitHub Actions
            secrets, then rebuild the portfolio.
          </p>
        </div>
      </main>
    );
  }

  if (checking) {
    return (
      <main className="cert-admin-page">
        <div className="cert-admin-shell"><p>Checking administrator session…</p></div>
      </main>
    );
  }

  if (!session || !authorized) {
    return (
      <main className="cert-admin-page">
        <div className="cert-admin-shell cert-login-shell">
          <a className="cert-admin-back" href="/">← Portfolio</a>
          <p className="eyebrow">PRIVATE AREA · ADMINISTRATOR ACCESS</p>
          <h1>Certification Manager<span>.</span></h1>
          <p className="cert-admin-intro">Sign in to manage the credentials shown on your portfolio.</p>
          <form className="cert-login-form" onSubmit={handleLogin}>
            <label>
              Email address
              <input
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </label>
            {error && <p className="cert-admin-message is-error">{error}</p>}
            <button className="cert-primary-button" type="submit" disabled={authBusy}>
              {authBusy ? "SIGNING IN…" : "SIGN IN"}
            </button>
          </form>
          <p className="cert-login-note">Administrator accounts are created in Supabase. Public sign-up is disabled.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="cert-admin-page">
      <div className="cert-admin-shell">
        <header className="cert-admin-header">
          <div>
            <p className="eyebrow">PRIVATE AREA · {session.user.email || "ADMIN"}</p>
            <h1>Certification Manager<span>.</span></h1>
          </div>
          <div className="portfolio-admin-nav">
            <a className="cert-quiet-button" href="/admin/portfolio">PORTFOLIO INBOX & STATUS ↗</a>
            <button className="cert-logout-button" onClick={handleLogout}>SIGN OUT</button>
          </div>
        </header>

        <section className="cert-maintenance-panel" aria-labelledby="cert-maintenance-title">
          <div className="cert-maintenance-copy">
            <p className="eyebrow">PUBLIC WEBSITE CONTROL</p>
            <h2 id="cert-maintenance-title">Maintenance mode</h2>
            <p>
              Take the public portfolio offline while you work on it. Visitors will see
              a branded maintenance page; your admin routes remain available so you can
              bring the site back whenever you are ready.
            </p>
            <div className={"cert-maintenance-state" + (maintenanceMode ? " is-down" : " is-live")}>
              <span aria-hidden="true" />
              {maintenanceLoading
                ? "CHECKING WEBSITE STATUS"
                : maintenanceMode
                  ? "MAINTENANCE MODE · ON"
                  : "WEBSITE · LIVE"}
            </div>
            {maintenanceError && (
              <p className="cert-maintenance-error" role="alert">
                {maintenanceError} Make sure the latest maintenance migration has been run in Supabase.
              </p>
            )}
          </div>
          <div className="cert-maintenance-action">
            <span className="cert-maintenance-action-label">
              {maintenanceMode ? "Visitors see the maintenance page" : "Visitors see your portfolio"}
            </span>
            <button
              className={"cert-maintenance-switch" + (maintenanceMode ? " is-on" : "")}
              type="button"
              role="switch"
              aria-checked={maintenanceMode}
              aria-label="Turn website maintenance mode on or off"
              disabled={maintenanceLoading || maintenanceSaving || Boolean(maintenanceError)}
              onClick={() => void toggleMaintenanceMode()}
            >
              <span />
            </button>
            <span className="cert-maintenance-switch-caption">
              {maintenanceSaving
                ? "UPDATING…"
                : maintenanceMode
                  ? "TURN WEBSITE BACK ON"
                  : "TAKE WEBSITE DOWN"}
            </span>
          </div>
        </section>

        <div className="cert-admin-toolbar">
          <div>
            <strong>{certificates.length.toString().padStart(2, "0")}</strong>
            <span> TOTAL CERTIFICATES</span>
          </div>
          <button className="cert-primary-button" onClick={startNew}>+ ADD CERTIFICATE</button>
        </div>

        {error && <p className="cert-admin-message is-error">{error}</p>}
        {notice && <p className="cert-admin-message is-success">{notice}</p>}

        {formOpen && (
          <form className="cert-editor" onSubmit={handleSave}>
            <div className="cert-editor-heading">
              <div>
                <p className="eyebrow">{editing ? "EDIT CREDENTIAL" : "NEW CREDENTIAL"}</p>
                <h2>{editing ? "Update certificate" : "Add a certificate"}</h2>
              </div>
              <button type="button" className="cert-quiet-button" onClick={() => setFormOpen(false)}>CLOSE ×</button>
            </div>
            <div className="cert-form-grid">
              <label>
                Certificate title
                <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required maxLength={180} />
              </label>
              <label>
                Issuing organization
                <input value={form.issuer} onChange={(event) => setForm({ ...form, issuer: event.target.value })} required maxLength={180} />
              </label>
              <label>
                Category
                <input value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} required maxLength={80} />
              </label>
              <label>
                Issue date
                <input type="date" value={form.issue_date} onChange={(event) => setForm({ ...form, issue_date: event.target.value })} required />
              </label>
              <label className="cert-form-wide">
                Description
                <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} rows={3} maxLength={1000} />
              </label>
              <label className="cert-form-wide">
                Verification URL <span className="cert-optional">(optional)</span>
                <input type="url" value={form.verification_url} onChange={(event) => setForm({ ...form, verification_url: event.target.value })} placeholder="https://" />
              </label>
              <label className="cert-form-wide cert-file-field">
                Certificate file · PDF / PNG / JPG · 20 MB max
                <input type="file" accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg" onChange={(event) => setFile(event.target.files?.[0] || null)} required={!editing} />
                <span>{file ? file.name : editing ? "Current file: " + editing.file_name + " · Choose a new file only to replace it" : "No file selected"}</span>
              </label>
              <label>
                Publication
                <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as CertificateStatus })}>
                  <option value="draft">Save as draft</option>
                  <option value="published">Publish publicly</option>
                </select>
              </label>
              <label>
                Display order
                <input type="number" min="0" max="999" value={form.display_order} onChange={(event) => setForm({ ...form, display_order: Number(event.target.value) })} />
              </label>
            </div>
            <div className="cert-editor-actions">
              <button className="cert-primary-button" type="submit" disabled={saving}>
                {saving ? "SAVING…" : editing ? "SAVE CHANGES" : "SAVE CERTIFICATE"}
              </button>
              <button className="cert-quiet-button" type="button" onClick={() => setFormOpen(false)}>CANCEL</button>
            </div>
          </form>
        )}

        <section className="cert-admin-list">
          <div className="cert-list-heading">
            <h2>Your certificates</h2>
            <button className="cert-quiet-button" onClick={refreshCertificates} disabled={loading}>{loading ? "REFRESHING…" : "REFRESH ↻"}</button>
          </div>
          {loading ? (
            <p className="cert-admin-empty">Loading certificates…</p>
          ) : certificates.length === 0 ? (
            <p className="cert-admin-empty">No certificates yet. Add your first one above.</p>
          ) : (
            certificates.map((certificate) => (
              <article className="cert-admin-row" key={certificate.id}>
                <div className="cert-admin-row-main">
                  <span className={"cert-status cert-status-" + certificate.status}>{certificate.status}</span>
                  <h3>{certificate.title}</h3>
                  <p>{certificate.issuer} · {certificate.category} · {readableDate(certificate.issue_date)}</p>
                </div>
                <div className="cert-admin-row-actions">
                  <button className="cert-quiet-button" onClick={() => startEdit(certificate)}>EDIT</button>
                  <button className="cert-quiet-button" onClick={() => void toggleStatus(certificate)}>
                    {certificate.status === "published" ? "UNPUBLISH" : "PUBLISH"}
                  </button>
                  <button className="cert-delete-button" onClick={() => void handleDelete(certificate)}>DELETE</button>
                </div>
              </article>
            ))
          )}
        </section>
      </div>
    </main>
  );
}

import { useEffect, useState, type FormEvent } from "react";
import {
  clearAdminSession,
  getAdminAvailability,
  getCurrentAdminSession,
  isPortfolioAdmin,
  listPortfolioMessages,
  signInWithPassword,
  signOut,
  supabaseConfigured,
  updateAdminAvailability,
  updatePortfolioMessageStatus,
  type AdminSession,
  type AvailabilityStatus,
  type PortfolioAvailability,
  type PortfolioMessage,
  type PortfolioMessageStatus
} from "./supabase";

const STATUS_OPTIONS: { value: AvailabilityStatus; label: string }[] = [
  { value: "hidden", label: "Hide availability note" },
  { value: "open_to_work", label: "Open to work" },
  { value: "open_to_collaborations", label: "Open to collaborations" },
  { value: "open_to_internships", label: "Open to internships" },
  { value: "open_to_freelance", label: "Open to freelance" },
  { value: "currently_unavailable", label: "Currently unavailable" }
];

function formatReceivedAt(value: string) {
  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export function PortfolioAdmin() {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);
  const [authBusy, setAuthBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [messages, setMessages] = useState<PortfolioMessage[]>([]);
  const [availability, setAvailability] = useState<PortfolioAvailability | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<AvailabilityStatus>("hidden");
  const [loading, setLoading] = useState(false);
  const [savingStatus, setSavingStatus] = useState(false);
  const [updatingMessage, setUpdatingMessage] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const previousTitle = document.title;
    const existingRobots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const previousRobots = existingRobots?.content;
    const robots = existingRobots || document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex, nofollow";
    if (!existingRobots) document.head.appendChild(robots);
    document.title = "Portfolio Controls | Private Admin";
    return () => {
      document.title = previousTitle;
      if (existingRobots && previousRobots !== undefined) {
        existingRobots.content = previousRobots;
      } else {
        robots.remove();
      }
    };
  }, []);

  async function refreshDashboard() {
    setLoading(true);
    setError("");
    try {
      const [nextMessages, nextAvailability] = await Promise.all([
        listPortfolioMessages(),
        getAdminAvailability()
      ]);
      setMessages(nextMessages);
      setAvailability(nextAvailability);
      setSelectedStatus(nextAvailability.availability_status);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load portfolio controls.");
    } finally {
      setLoading(false);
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
          await refreshDashboard();
        } else {
          await signOut();
          setError("This account is not authorized to manage the portfolio.");
        }
      } catch (caught) {
        if (active) setError(caught instanceof Error ? caught.message : "Could not restore administrator session.");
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
        throw new Error("This account is not authorized to manage the portfolio.");
      }
      setSession(nextSession);
      setAuthorized(true);
      setPassword("");
      await refreshDashboard();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Sign-in failed.");
    } finally {
      setAuthBusy(false);
      setChecking(false);
    }
  }

  async function saveAvailability(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setSavingStatus(true);
    try {
      const updated = await updateAdminAvailability(selectedStatus);
      setAvailability(updated);
      setNotice("Availability status updated.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not update availability.");
    } finally {
      setSavingStatus(false);
    }
  }

  async function changeMessageStatus(id: string, status: PortfolioMessageStatus) {
    setError("");
    setNotice("");
    setUpdatingMessage(id);
    try {
      await updatePortfolioMessageStatus(id, status);
      setMessages((current) => current.map((message) =>
        message.id === id
          ? { ...message, status, read_at: status === "new" ? null : new Date().toISOString() }
          : message
      ));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not update this message.");
    } finally {
      setUpdatingMessage(null);
    }
  }

  async function handleLogout() {
    await signOut();
    setSession(null);
    setAuthorized(false);
    setMessages([]);
    setAvailability(null);
  }

  if (!supabaseConfigured) {
    return (
      <main className="cert-admin-page">
        <div className="cert-admin-shell">
          <p className="eyebrow">PRIVATE PORTFOLIO CONTROLS</p>
          <h1>Configuration needed.</h1>
          <p>Add the Supabase URL and public key to the local environment and GitHub Actions secrets, then rebuild the portfolio.</p>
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
          <h1>Portfolio controls<span>.</span></h1>
          <p className="cert-admin-intro">Manage your public availability and messages sent through the portfolio.</p>
          <form className="cert-login-form" onSubmit={handleLogin}>
            <label>
              Email address
              <input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </label>
            <label>
              Password
              <input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
            </label>
            {error && <p className="cert-admin-message is-error">{error}</p>}
            <button className="cert-primary-button" type="submit" disabled={authBusy}>
              {authBusy ? "SIGNING IN…" : "SIGN IN"}
            </button>
          </form>
          <p className="cert-login-note">Uses the same allow-listed administrator account as the certificate manager.</p>
        </div>
      </main>
    );
  }

  const newMessages = messages.filter((message) => message.status === "new").length;

  return (
    <main className="cert-admin-page">
      <div className="cert-admin-shell portfolio-admin-shell">
        <header className="cert-admin-header">
          <div>
            <p className="eyebrow">PRIVATE AREA · {session.user.email || "ADMIN"}</p>
            <h1>Portfolio controls<span>.</span></h1>
            <p className="cert-admin-intro">Your public status and private message inbox.</p>
          </div>
          <div className="portfolio-admin-nav">
            <a className="cert-quiet-button" href="/admin/certifications">CERTIFICATES ↗</a>
            <a className="cert-quiet-button" href="/">VIEW PORTFOLIO ↗</a>
            <button className="cert-logout-button" onClick={handleLogout}>SIGN OUT</button>
          </div>
        </header>

        <section className="portfolio-admin-panel">
          <div className="cert-list-heading">
            <div>
              <p className="eyebrow">PUBLIC PROFILE</p>
              <h2>Availability status</h2>
            </div>
            <span className="portfolio-admin-current-status">{availability ? STATUS_OPTIONS.find((item) => item.value === availability.availability_status)?.label : "Not loaded"}</span>
          </div>
          <form className="portfolio-availability-form" onSubmit={saveAvailability}>
            <label>
              WHAT SHOULD YOUR PROFILE SHOW?
              <select value={selectedStatus} onChange={(event) => setSelectedStatus(event.target.value as AvailabilityStatus)}>
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>
            <button className="cert-primary-button" type="submit" disabled={savingStatus || loading}>
              {savingStatus ? "SAVING…" : "UPDATE PROFILE STATUS"}
            </button>
          </form>
          <p className="portfolio-admin-hint">The handwritten note appears across the lower edge of your profile photo. Choose “Hide availability note” to remove it from the public page.</p>
        </section>

        <section className="portfolio-admin-panel portfolio-inbox-panel">
          <div className="cert-list-heading">
            <div>
              <p className="eyebrow">PRIVATE INBOX</p>
              <h2>Messages received <span>({newMessages} new)</span></h2>
            </div>
            <button className="cert-quiet-button" onClick={() => void refreshDashboard()} disabled={loading}>
              {loading ? "REFRESHING…" : "REFRESH ↻"}
            </button>
          </div>

          {error && <p className="cert-admin-message is-error">{error}</p>}
          {notice && <p className="cert-admin-message is-success">{notice}</p>}

          {loading ? (
            <p className="cert-admin-empty">Loading messages…</p>
          ) : messages.length === 0 ? (
            <p className="cert-admin-empty">Your inbox is empty. Messages sent through the portfolio will appear here.</p>
          ) : (
            <div className="portfolio-inbox-list">
              {messages.map((message) => (
                <article className={"portfolio-inbox-message is-" + message.status} key={message.id}>
                  <div className="portfolio-inbox-message-head">
                    <div>
                      <span className={"cert-status portfolio-message-status portfolio-message-status-" + message.status}>{message.status}</span>
                      <h3>{message.name}</h3>
                      <a href={"mailto:" + encodeURIComponent(message.email)}>{message.email}</a>
                    </div>
                    <time>{formatReceivedAt(message.created_at)}</time>
                  </div>
                  <p className="portfolio-inbox-message-body">{message.message}</p>
                  <div className="portfolio-inbox-actions">
                    <a className="cert-quiet-button" href={"mailto:" + encodeURIComponent(message.email) + "?subject=" + encodeURIComponent("Re: your message from my portfolio")}>REPLY BY EMAIL ↗</a>
                    {message.status !== "read" && (
                      <button className="cert-quiet-button" onClick={() => void changeMessageStatus(message.id, "read")} disabled={updatingMessage === message.id}>MARK READ</button>
                    )}
                    {message.status !== "archived" && (
                      <button className="cert-quiet-button" onClick={() => void changeMessageStatus(message.id, "archived")} disabled={updatingMessage === message.id}>ARCHIVE</button>
                    )}
                    {message.status !== "new" && (
                      <button className="cert-quiet-button" onClick={() => void changeMessageStatus(message.id, "new")} disabled={updatingMessage === message.id}>MARK NEW</button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

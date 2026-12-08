import { useCallback, useEffect, useRef, useState } from "react";
import { GithubActivity } from "./GithubActivity";
import { CertificationsSection } from "./Certifications";
import { ContactMessageForm } from "./ContactMessageForm";
import { PrivacyPolicyButton } from "./PrivacyPolicy";
import { PersonalityTicker } from "./PersonalityTicker";
import { ProjectCaseStudyButton } from "./ProjectCaseStudies";
import { MaintenancePage } from "./MaintenancePage";

type CookieChoice = "all" | "essential";
import { getPublicAvailability, getPublicMaintenanceMode, supabaseConfigured, type PortfolioAvailability } from "./supabase";
import {
  education,
  learningFocus,
  profile,
  projects,
  skillGroups
} from "./data";
import "./styles.css";

const menuItems = [
  { href: "#about", label: "About me", number: "01" },
  { href: "#engineering", label: "Engineering", number: "02" },
  { href: "#work", label: "Curiosities", number: "03" },
  { href: "#capabilities", label: "Capabilities", number: "04" },
  { href: "#certifications", label: "Certifications", number: "05" },
  { href: "#education", label: "Education", number: "06" },
  { href: "#contact", label: "Contact", number: "07" }
];

const AVAILABILITY_LABELS: Record<PortfolioAvailability["availability_status"], string> = {
  hidden: "",
  open_to_work: "Open to work",
  open_to_collaborations: "Open to collaborations",
  open_to_internships: "Open to internships",
  open_to_freelance: "Open to freelance",
  currently_unavailable: "Currently unavailable"
};

const RESUME_PDF_URL = "https://docs.google.com/document/d/1_iZ5cRBX9JE9RJJlkfmN2335GB3wQYIxC8C7lEIuvb8/export?format=pdf";

const BOOT_SOURCE = `const engineer = {
  name: "Abhinandana Bhatta",
  focus: ["software", "security", "systems"],
  location: "Davangere, India",
  status: "ready"
};

launchPortfolio(engineer);`;

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [cookieChoice, setCookieChoice] = useState<CookieChoice | null>(() => {
    try {
      const saved = window.localStorage.getItem("portfolio:cookie-choice");
      return saved === "all" || saved === "essential" ? saved : null;
    } catch {
      return null;
    }
  });
  const [cookieNoticeVisible, setCookieNoticeVisible] = useState(false);
  const [hasPublishedCertificates, setHasPublishedCertificates] = useState(false);
  const [availability, setAvailability] = useState<PortfolioAvailability | null>(null);
  const [maintenanceStatus, setMaintenanceStatus] = useState<"checking" | "active" | "inactive">(
    supabaseConfigured ? "checking" : "inactive"
  );
  const [heroLaunched, setHeroLaunched] = useState(false);
  const [bootChars, setBootChars] = useState(0);
  const [dobVisible, setDobVisible] = useState(false);
  const dobRevealTimer = useRef<number | null>(null);
  const year = new Date().getFullYear();


  useEffect(() => {
    if (cookieChoice !== null) return;

    const timer = window.setTimeout(() => {
      setCookieNoticeVisible(true);
    }, 5000);

    return () => window.clearTimeout(timer);
  }, [cookieChoice]);

  useEffect(() => {
    if (cookieChoice !== "all") return;

    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-source="abhivocopedia"][src="https://developer-connect-steel.vercel.app/developer-connect.js"]'
    );
    if (existing) return;

    const script = document.createElement("script");
    script.src = "https://developer-connect-steel.vercel.app/developer-connect.js";
    script.async = true;
    script.dataset.source = "abhivocopedia";
    script.dataset.inlineSelector = "#developer-contact-card";
    document.head.appendChild(script);

    return () => {
      script.remove();
    };
  }, [cookieChoice]);

  const saveCookieChoice = (choice: CookieChoice) => {
    try {
      window.localStorage.setItem("portfolio:cookie-choice", choice);
    } catch {
      // The preference still applies for this visit if browser storage is unavailable.
    }
    setCookieChoice(choice);
    setCookieNoticeVisible(false);
  };

  const handleCertificateAvailabilityChange = useCallback((available: boolean) => {
    setHasPublishedCertificates(available);
  }, []);

  // Keep browser text selection available while discouraging copy/cut and context-menu actions.
  useEffect(() => {
    const blockClipboardAction = (event: ClipboardEvent) => {
      event.preventDefault();
    };

    const blockContextMenu = (event: MouseEvent) => {
      event.preventDefault();
    };

    const blockCopyShortcuts = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if ((event.ctrlKey || event.metaKey) && (key === "c" || key === "x")) {
        event.preventDefault();
      }
    };

    document.addEventListener("copy", blockClipboardAction, true);
    document.addEventListener("cut", blockClipboardAction, true);
    document.addEventListener("contextmenu", blockContextMenu, true);
    document.addEventListener("keydown", blockCopyShortcuts, true);

    return () => {
      document.removeEventListener("copy", blockClipboardAction, true);
      document.removeEventListener("cut", blockClipboardAction, true);
      document.removeEventListener("contextmenu", blockContextMenu, true);
      document.removeEventListener("keydown", blockCopyShortcuts, true);
    };
  }, []);

  useEffect(() => {
    if (!supabaseConfigured) {
      setMaintenanceStatus("inactive");
      return;
    }

    let active = true;
    let refreshInFlight = false;

    const refreshPublicSettings = async () => {
      if (!active || refreshInFlight || document.visibilityState === "hidden") return;
      refreshInFlight = true;

      try {
        const [availabilityResult, maintenanceResult] = await Promise.all([
          getPublicAvailability()
            .then((value) => ({ value }))
            .catch(() => ({ failed: true as const })),
          getPublicMaintenanceMode()
            .then((enabled) => ({ enabled }))
            .catch(() => ({ failed: true as const }))
        ]);

        if (!active) return;

        // Keep the last good values during brief network failures.
        if ("value" in availabilityResult) {
          setAvailability(availabilityResult.value);
        }
        if ("enabled" in maintenanceResult) {
          setMaintenanceStatus(maintenanceResult.enabled ? "active" : "inactive");
        } else {
          // A missing/unavailable settings row must never accidentally take the public site offline.
          setMaintenanceStatus((current) => current === "checking" ? "inactive" : current);
        }
      } finally {
        refreshInFlight = false;
      }
    };

    void refreshPublicSettings();
    const interval = window.setInterval(() => void refreshPublicSettings(), 10000);
    const handleFocus = () => void refreshPublicSettings();
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") void refreshPublicSettings();
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  const revealDob = () => {
    setDobVisible(true);
    if (dobRevealTimer.current !== null) {
      window.clearTimeout(dobRevealTimer.current);
    }
    dobRevealTimer.current = window.setTimeout(() => {
      setDobVisible(false);
      dobRevealTimer.current = null;
    }, 3000);
  };

  useEffect(() => {
    return () => {
      if (dobRevealTimer.current !== null) {
        window.clearTimeout(dobRevealTimer.current);
      }
    };
  }, []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      setBootChars(BOOT_SOURCE.length);
      setHeroLaunched(true);
      return;
    }
    if (heroLaunched) return;

    const timer = window.setInterval(() => {
      setBootChars((current) => {
        const next = Math.min(current + 1, BOOT_SOURCE.length);
        if (next >= BOOT_SOURCE.length) window.clearInterval(timer);
        return next;
      });
    }, 18);

    return () => window.clearInterval(timer);
  }, [heroLaunched]);

  const bootComplete = bootChars >= BOOT_SOURCE.length;

  useEffect(() => {
    if (!bootComplete || heroLaunched) return;
    const timer = window.setTimeout(() => setHeroLaunched(true), 850);
    return () => window.clearTimeout(timer);
  }, [bootComplete, heroLaunched]);

  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  // Editorial scroll choreography: reveal content in sequence and give the portrait its own depth layer.
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    const revealTargets = document.querySelectorAll<HTMLElement>(
      ".hero-copy, .hero-portrait, .hero-bottomline, .section-heading, .profile-lead-column, .profile-copy, .project-card, .unscripted-bridge-copy, .unscripted-bridge-link, .skill-card, .learning-panel, .education-row, .contact-layout, .github-activity-heading, .github-activity-grid"
    );

    revealTargets.forEach((element) => element.classList.add("scroll-reveal"));

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in-view");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -7% 0px" });

    revealTargets.forEach((element) => observer.observe(element));

    let frame = 0;
    const updatePortraitDepth = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        const portrait = document.querySelector<HTMLElement>(".hero-portrait");
        if (portrait) {
          const bounds = portrait.getBoundingClientRect();
          const progress = Math.max(-1, Math.min(1, (bounds.top - window.innerHeight * 0.18) / window.innerHeight));
          portrait.style.setProperty("--portrait-depth", `${Math.round(progress * -34)}px`);
        }
        frame = 0;
      });
    };

    updatePortraitDepth();
    window.addEventListener("scroll", updatePortraitDepth, { passive: true });
    window.addEventListener("resize", updatePortraitDepth);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updatePortraitDepth);
      window.removeEventListener("resize", updatePortraitDepth);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);

  if (maintenanceStatus === "checking") {
    return (
      <main className="maintenance-checking" aria-live="polite">
        <span>ABHIVOCOPEDIA<span>.</span></span>
        <p>CHECKING SYSTEM STATUS…</p>
      </main>
    );
  }

  if (maintenanceStatus === "active") {
    return <MaintenancePage />;
  }

  return (
    <div className="portfolio-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>

      <button
        className={"menu-trigger" + (menuOpen ? " is-open" : "")}
        type="button"
        aria-expanded={menuOpen}
        aria-controls="portfolio-menu"
        onClick={() => setMenuOpen((value) => !value)}
      >
        <span>{menuOpen ? "CLOSE" : "MENU"}</span>
        <span className="menu-trigger-icon" aria-hidden="true">
          <i />
          <i />
        </span>
      </button>

      {menuOpen && (
        <>
          <button
            className="menu-scrim"
            type="button"
            aria-label="Close navigation menu"
            onClick={closeMenu}
          />
          <aside className="side-menu" id="portfolio-menu" aria-label="Page navigation">
            <div className="side-menu-head">
              <span className="eyebrow">ON THIS PAGE</span>
              <button
                className="side-menu-close"
                type="button"
                aria-label="Close navigation menu"
                onClick={closeMenu}
              >
                <span aria-hidden="true">×</span>
              </button>
            </div>
            <nav className="side-menu-links">
              {menuItems.filter((item) => item.href !== "#certifications" || hasPublishedCertificates).map((item) => (
                <a key={item.href} href={item.href} onClick={closeMenu}>
                  <span>{item.number}</span>
                  <strong>{item.label}</strong>
                  <b aria-hidden="true"></b>
                </a>
              ))}
            </nav>
            <a
              className="side-menu-resume"
              href={RESUME_PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Download resume as PDF"
            >
              <span>DOWNLOAD RESUME</span>
              <b aria-hidden="true">↓</b>
            </a>
            <div className="side-menu-bottom">
              <span>DAVANGERE, INDIA</span>
              <a href={"mailto:" + profile.email}>LET'S TALK </a>
            </div>
          </aside>
        </>
      )}

      <main id="main-content">
        <section className="hero" id="top" aria-labelledby="hero-title">
          <div className={"hero-copy" + (heroLaunched ? " hero-copy-launched" : " hero-copy-booting")}>
            {!heroLaunched ? (
              <div className="hero-boot" aria-label="Portfolio startup sequence">
                <div className="hero-boot-content">
                  <p className="hero-boot-command"><span>$</span> boot --profile --interactive</p>
                  <pre className="hero-boot-code"><code>{BOOT_SOURCE.slice(0, bootChars)}<span className="hero-boot-caret" aria-hidden="true" /></code></pre>
                </div>
              </div>
            ) : (
              <div className="hero-normal-content">
                <p className="eyebrow hero-eyebrow">
                  <span aria-hidden="true">☠️</span>
                  <code>std::string cybersecurity = "bloodstream";</code>
                </p>

                <h1 id="hero-title" className="hero-title-script">
                  Abhinandana
                  <span className="hero-surname">Bhatta<span className="name-period">.</span></span>
                </h1>

                <p className="hero-statement">
                  Building useful software.
                  <br />
                  <em>Thinking about what can go wrong.</em>
                </p>

                <p className="hero-description">{profile.shortAbout}</p>

                <div className="hero-actions">
                  <a className="button button-dark" href="#work">
                    FOLLOW THE THREAD <span aria-hidden="true"></span>
                  </a>
                  <a className="text-link" href="#contact">
                    GET IN TOUCH <span aria-hidden="true"></span>
                  </a>
                </div>

                <div className="hero-facts">
                  <div>
                    <span>BASED IN</span>
                    <strong>DAVANGERE, INDIA</strong>
                  </div>
                  <div>
                    <span>STUDYING</span>
                    <strong>COMPUTER SCIENCE</strong>
                  </div>
                  <div>
                    <span>CURRENTLY</span>
                    <strong>3RD SEMESTER</strong>
                  </div>
                </div>
              </div>
            )}
          </div>

          <figure className="hero-portrait">
            <div className="portrait-visual">
              <div className="portrait-frame">
                <img src={profile.photo} alt="Portrait of Abhinandana Bhatta" />
              </div>
            </div>
            <PersonalityTicker />
            {availability && availability.availability_status !== "hidden" && (
              <span className="portrait-availability" aria-label={"Availability: " + AVAILABILITY_LABELS[availability.availability_status]}>
                {AVAILABILITY_LABELS[availability.availability_status]}
              </span>
            )}
          </figure>

          <div className="hero-bottomline">
            <span>SOFTWARE · SECURITY · SYSTEMS</span>
            <a href="#about" aria-label="Scroll to profile">SCROLL TO EXPLORE ↓</a>
          </div>
        </section>

        <section className="content-section profile-section origin-section" id="about">
          <SectionHeading
            number="01"
            label="THE PERSON BEHIND THE CODE"
            title="Where it all began."
          />
          <div className="profile-grid origin-grid">
            <div className="profile-lead-column">
              <p className="profile-lead">{profile.originLead}</p>
              <div className="origin-place">
                <span>ROOTED IN</span>
                <strong>KAMALASHILE · KUNDAPURA · UDUPI</strong>
              </div>
              <button
                className="profile-dob"
                type="button"
                onMouseEnter={revealDob}
                onFocus={revealDob}
                onClick={revealDob}
                aria-label={dobVisible ? "Date of birth: 03-11-2007" : "Hover or tap to reveal date of birth"}
                title="Hover or tap to reveal for 3 seconds"
              >
                <span className="profile-dob-label">DOB // ENCODED</span>
                <code aria-live="polite">
                  {dobVisible
                    ? "03-11-2007"
                    : "00000011-00001011-0000011111010111"}
                </code>
                <span className="profile-dob-hint">{dobVisible ? "IDENTIFIED" : "HOVER / TAP TO DECODE"}</span>
              </button>
            </div>
            <div className="profile-copy origin-copy">
              {profile.originStory.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </section>

        <section className="content-section profile-section" id="engineering">
          <SectionHeading number="02" label="HOW I APPROACH ENGINEERING" title="Engineering with intent." />
          <div className="profile-grid">
            <div className="profile-lead-column">
              <p className="profile-lead">
                I enjoy turning ideas into working products — and understanding the engineering decisions that make them dependable.
              </p>

            </div>
            <div className="profile-copy">
              <p>{profile.about}</p>
              <div className="profile-details">
                <div>
                  <span>FOCUS</span>
                  <strong>Application security · Full-stack systems</strong>
                </div>
                <div>
                  <span>EDUCATION</span>
                  <strong>{profile.currentEducation}</strong>
                </div>
                <div>
                  <span>INSTITUTION</span>
                  <strong>{profile.currentInstitution}</strong>
                </div>
                <div>
                  <span>CURRENT STAGE</span>
                  <strong>{profile.currentSemester}</strong>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="content-section work-section" id="work">
          <SectionHeading
            number="03"
            label="A FEW THINGS I TRIED"
            title="Curiosity took the wheel."
            description="I set out to build things a little differently. Some made it into the real world. Take a look around."
          />
          <div className="project-grid">
            {projects.map((project) => (
              <article
                className="project-card"
                key={project.title}
              >
                <div className="project-preview">
                  <img
                    className="project-cover-image"
                    src={project.coverImage}
                    alt={project.title + " project cover"}
                    loading="lazy"
                    decoding="async"
                  />
                </div>

                <div className="project-card-body">
                  <div className="project-card-top">
                    <div className="project-card-top-meta">
                      <span className="project-category">{project.category}</span>
                      <span className={"project-type-tag project-type-" + project.projectType.toLowerCase()}>
                        {project.projectType === "COLLABORATIVE" ? "COLLABORATIVE PROJECT" : "INDEPENDENT PROJECT"}
                      </span>
                    </div>
                    <span className="project-index">PROJECT {project.number}</span>
                  </div>
                  <h3>{project.title}<span>.</span></h3>
                  <p className="project-description">{project.description}</p>
                  <div className="project-detail">
                    <span>ENGINEERING NOTES</span>
                    <p>{project.details}</p>
                  </div>
                  <div className="tag-list">
                    {project.stack.map((item) => <span key={item}>{item}</span>)}
                  </div>
                  <div className="project-card-actions">
                    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                      Open live application <span aria-hidden="true"></span>
                    </a>
                    <ProjectCaseStudyButton project={project} />
                    <span className="project-card-action-note">LIVE DEPLOYMENT</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <p className="project-footnote">
            FIVE BUILDS · FIVE LIVE DEPLOYMENTS · SCROLL HORIZONTALLY TO EXPLORE →
          </p>
        <section className="unscripted-bridge" aria-labelledby="unscripted-title">
          <div className="unscripted-bridge-inner">
            <div className="unscripted-bridge-copy">
              <span className="unscripted-bridge-label">OFF THE SCREEN · THE OTHER SIDE</span>
              <h2 id="unscripted-title">There’s more to me<br /><em>than what I build.</em></h2>
              <p>The projects show what I create. AbhiUnscripted is where you get to see a little more of the person behind them.</p>
            </div>
            <a
              className="unscripted-bridge-link"
              href="https://abhivocopedia.github.io/Abhis_Unscripted-Photography/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>EXPLORE ABHIUNSCRIPTED</span>
              <b aria-hidden="true"></b>
            </a>
            <span className="unscripted-bridge-index" aria-hidden="true">AB / ELSEWHERE</span>
          </div>
        </section>
        </section>



        <section className="content-section capabilities-section" id="capabilities">
          <SectionHeading
            number="04"
            label="TOOLS & TECHNICAL FOUNDATION"
            title="My working toolkit."
            description="Technologies and security concepts reflected in my current projects and hands-on development."
          />
          <div className="skills-grid">
            {skillGroups.map((group, index) => (
              <article className="skill-card" key={group.title}>
                <span className="skill-number">0{index + 1}</span>
                <h3>{group.title}</h3>
                <div className="skill-tags">
                  {group.items.map((item) => <span key={item}>{item}</span>)}
                </div>
              </article>
            ))}
          </div>
          <div className="learning-panel">
            <div>
              <span className="eyebrow">IN PROGRESS</span>
              <h3>Areas I'm developing.</h3>
              <p>These are learning priorities, not certifications or claims of mastery.</p>
            </div>
            <div className="learning-tags">
              {learningFocus.map((item) => <span key={item}>{item}</span>)}
            </div>
          </div>
        </section>

        <CertificationsSection onAvailabilityChange={handleCertificateAvailabilityChange} />

        <section className="content-section education-section" id="education">
          <SectionHeading
            number="06"
            label="ACADEMIC BACKGROUND"
            title="The learning journey."
          />
          <div className="education-list">
            {education.map((item, index) => (
              <article className="education-row" key={item.qualification}>
                <span className="education-number">0{index + 1}</span>
                <div className="education-main">
                  <h3>{item.qualification}</h3>
                  <p>{item.institution}</p>
                  <span>{item.detail}</span>
                </div>
                <time>{item.period}</time>
              </article>
            ))}
          </div>
        </section>

        <section className="content-section contact-section" id="contact">
          <SectionHeading
            number="07"
            label="CONTACT"
            title="Let's connect."
            description="For engineering conversations, collaborations and opportunities to build useful things."
          />
          <div className="contact-layout">
            <ContactMessageForm />
            <div
              className="contact-card-mount"
              id="developer-contact-card"
              aria-label="Developer Contact Card with live rating"
            />
          </div>
        </section>
        <GithubActivity />
      </main>


      {cookieNoticeVisible && cookieChoice === null && (
        <aside className="cookie-consent" aria-label="Cookie preferences">
          <div className="cookie-consent-heading">
            <span className="cookie-consent-mark" aria-hidden="true">🍪</span>
            <div>
              <span className="cookie-consent-topline">COOKIE PREFERENCES</span>
              <h2>Your choice, your call<span>.</span></h2>
            </div>
          </div>
          <p>Allow optional embeds, or keep things essential.</p>
          <div className="cookie-consent-actions">
            <button type="button" className="cookie-consent-accept" onClick={() => saveCookieChoice("all")}>
              ALLOW ALL
            </button>
            <button type="button" className="cookie-consent-essential" onClick={() => saveCookieChoice("essential")}>
              ESSENTIAL ONLY
            </button>
          </div>
        </aside>
      )}

      <footer className="site-footer">
        <div className="footer-top">
          <a href="#top" className="footer-wordmark">ABHIVOCOPEDIA<span>.</span></a>
          <p>Make something.<br />Make it matter. Make money.</p>
          <a className="back-top" href="#top">BACK TO TOP ↑</a>
        </div>
        <div className="footer-bottom">
          <span>© {year} ABHINANDANA BHATTA</span>
          <span>DESIGNED & BUILT WITH INTENT</span>
          <PrivacyPolicyButton />
          <nav className="footer-socials" aria-label="Social profiles">
            <a
              href="https://github.com/Abhivocopedia"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub — Abhivocopedia"
              title="GitHub"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <path
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"
                />
              </svg>
            </a>
            <a
              href="https://x.com/Abhinandan43024"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X — Abhinandan43024"
              title="X"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <path
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M18.901 1.153h3.68l-8.04 9.189L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932zm-1.293 19.49h2.039L6.486 3.24H4.298z"
                />
              </svg>
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}

type SectionHeadingProps = {
  number: string;
  label: string;
  title: string;
  description?: string;
};

function SectionHeading({ number, label, title, description }: SectionHeadingProps) {
  return (
    <div className="section-heading">
      <div className="section-heading-number">{number}</div>
      <div className="section-heading-copy">
        <p className="eyebrow">{label}</p>
        <h2>{title}</h2>
        {description && <p className="section-heading-description">{description}</p>}
      </div>
    </div>
  );
}

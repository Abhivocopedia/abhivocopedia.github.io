import { useEffect, useId, useRef, useState } from "react";
import type { projects } from "./data";

type Project = (typeof projects)[number];

type ArchitectureStep = {
  title: string;
  detail: string;
};

type EvidenceLink = {
  label: string;
  detail: string;
  href: string;
};

type CaseStudy = {
  eyebrow: string;
  summary: string;
  context: string;
  architecture: ArchitectureStep[];
  decisions: string[];
  contribution: string;
  evidence: EvidenceLink[];
  repositoryUrl?: string;
  repositoryNote?: string;
  repositoryVisibilityNote?: string;
  qualityNote: string;
};

const CASE_STUDIES: Record<string, CaseStudy> = {
  TrustRadar: {
    eyebrow: "COLLABORATIVE · DIGITAL THREAT AWARENESS",
    summary:
      "An explainable threat-awareness workflow for inspecting suspicious website URLs, messages and QR-code payloads before a person acts on them.",
    context:
      "A useful security tool should show why something deserves attention, not simply label it safe or unsafe. TrustRadar brings URL structure checks, threat-intelligence lookups, local message-pattern analysis and QR decoding into one mobile-friendly workflow.",
    architecture: [
      { title: "React + Vite client", detail: "Collects a URL or message, and presents the evidence-led report." },
      { title: "Browser QR decoding", detail: "ZXing decodes camera or uploaded QR images and classifies the payload before handoff." },
      { title: "Node + Express API", detail: "Validates supported requests and routes URL and message analysis." },
      { title: "Analysis services", detail: "URL structure + PhishTank lookup run separately from local message warning rules; optional NVIDIA proofreading receives a redacted copy." },
      { title: "Explainable report", detail: "Returns indicators, provider status and recommendations, with PNG report export." }
    ],
    decisions: [
      "Use the Public Suffix List through tldts to identify registered domains accurately, including multi-part suffixes such as co.uk.",
      "Do not open, crawl, follow redirects or execute submitted destinations. URL analysis treats the address as data.",
      "Keep structural heuristics separate from provider reputation. A no-match is not proof of safety; unavailable or uncertain provider results remain inconclusive.",
      "Keep the original message as the security evidence. Proofreading suggestions never replace it or change its risk classification."
    ],
    contribution:
      "This is a collaborative project. The repository records URL/link analysis feature ownership under Abhivocopedia, including the analyzer, PhishTank service, tests and explainability boundaries. The QR scanner was developed through a collaborative feature branch and follow-up review; the linked PR documents camera selection, payload classification, handoff behavior and regression coverage.",
    evidence: [
      {
        label: "URL scanning feature ownership · Issue #9",
        detail: "Assigned to Abhivocopedia, with scope covering URL analysis, PhishTank semantics and regression tests.",
        href: "https://github.com/Abhivocopedia/TrustRadar/issues/9"
      },
      {
        label: "QR scanner follow-up · merged PR #14",
        detail: "Collaborative change record for camera controls, safe payload routing and scanner tests.",
        href: "https://github.com/Abhivocopedia/TrustRadar/pull/14"
      }
    ],
    repositoryUrl: "https://github.com/Abhivocopedia/TrustRadar",
    qualityNote:
      "The repository documents input boundaries, provider failure states and detection limitations. This review did not produce a fresh Lighthouse score or a full screen-reader audit; use the live audit links below for current measurements."
  },
  VanishDrop: {
    eyebrow: "INDEPENDENT · EPHEMERAL FILE SHARING",
    summary:
      "A no-account file-sharing application where each drop is protected by an unguessable link, a configurable download allowance and a six-hour expiry window.",
    context:
      "VanishDrop is built around temporary access rather than permanent public file links. A sender selects files, chooses a download limit, and shares a generated URL or QR code. The receiver can download through a controlled authorization flow until the configured usage or expiry boundary is reached.",
    architecture: [
      { title: "Next.js + React client", detail: "The upload interface prepares ZIP archives in the browser for multi-file drops and single files larger than 1 MB." },
      { title: "Share creation API", detail: "A Next.js route generates a 32-byte random token, stores only its SHA-256 hash, validates the upload and writes the file through the server-side Supabase client." },
      { title: "Private Supabase Storage", detail: "Objects are stored in the non-public vanishdrop bucket under generated paths; share metadata and download limits live in PostgreSQL." },
      { title: "Download authorization", detail: "The receiver submits the token; the server hashes it, calls the database reservation function and creates a time-limited signed download URL." },
      { title: "Expiry + cleanup", detail: "The database migration sets a six-hour expires_at default. A Vercel Cron schedule calls the cleanup route daily to process expired share records and storage objects." }
    ],
    decisions: [
      "Generate 256-bit random share tokens and persist their SHA-256 hashes rather than storing the raw bearer token in the shares table.",
      "Keep the Storage bucket private and issue signed URLs from the server instead of exposing a public object path.",
      "Prepare ZIP archives in the browser for multiple files and files above 1 MB, while enforcing a 500 MB aggregate upload limit in the API route.",
      "Use PostgreSQL row locking in the reservation function to serialize competing download-limit updates; the current API/RPC contract still needs end-to-end verification against the latest migration."
    ],
    contribution:
      "The repository is private, but its commit history shows the project being built and iterated under the Abhivocopedia account. The initial implementation added the upload, download, status and receiver flows. Follow-up commits addressed the root download path, mandatory ZIP handling for large files, Vercel Cron scheduling and the final six-hour expiry setting.",
    evidence: [
      {
        label: "Initial VanishDrop implementation",
        detail: "Introduced the core Next.js application, share API routes, receiver experience, token utilities and Supabase migrations.",
        href: "https://github.com/Abhivocopedia/vanish-drop/commit/ec58a88596fd8694781098223332dc645b3e6ccb"
      },
      {
        label: "Large-file ZIP handling",
        detail: "Updated upload flow and ZIP utilities so oversized single-file and multi-file drops are compressed before upload.",
        href: "https://github.com/Abhivocopedia/vanish-drop/commit/438c256586c7711390f31028378a5451d4a2747b"
      },
      {
        label: "Download flow correction",
        detail: "Follow-up fix to the download API route.",
        href: "https://github.com/Abhivocopedia/vanish-drop/commit/e1932bd2850aaa2bbb28a271739952d5c2abb3e3"
      },
      {
        label: "Six-hour expiry update",
        detail: "Changed the database expiry default from 24 hours to six hours.",
        href: "https://github.com/Abhivocopedia/vanish-drop/commit/0bb81bdcfea95cc9fdaf6a029cc46af41e20f7d4"
      }
    ],
    repositoryUrl: "https://github.com/Abhivocopedia/vanish-drop",
    repositoryVisibilityNote:
      "Private GitHub repository. The link opens for accounts that have been granted repository access.",
    qualityNote:
      "This is a source-level architecture review, not a fresh end-to-end production audit. The database reservation contract, scheduled cleanup path and live Supabase behavior still need to be validated together before making stronger guarantees about download-limit enforcement or automatic deletion."
  },
  FEELSAFE: {
    eyebrow: "INDEPENDENT · ANONYMOUS FEEDBACK",
    summary:
      "An anonymous feedback and polling platform for creating time-bounded sessions, collecting structured responses and giving administrators useful reports.",
    context:
      "The platform is intended for classrooms, colleges, teams and organizations where people need to share honest feedback without creating a public identity. Session timing and access are enforced by the server, while administrators get separate operational and reporting workflows.",
    architecture: [
      { title: "Public session", detail: "Respondents open a session link and submit text, ratings or choice-based answers without signing in." },
      { title: "Next.js server routes", detail: "Validate session state, timing and supported answer payloads before accepting responses." },
      { title: "Supabase + PostgreSQL", detail: "Store sessions, questions, responses, subject answers and poll votes with Row Level Security." },
      { title: "Protected admin workspace", detail: "Manage sessions and inspect raw feedback, polls and response exports." },
      { title: "Insights + PDF reports", detail: "Statistical processing feeds NVIDIA Nemotron subject analysis and final synthesis; raw feedback and insight reports remain separate." }
    ],
    decisions: [
      "Make anonymity a product-level constraint: public respondents are not asked to create accounts or provide identity fields.",
      "Enforce session start/end and publish/closed state on the server, not only by hiding controls in the browser.",
      "Use Supabase Row Level Security and server-side privileged operations to separate public submissions from administrator access.",
      "Separate submitted feedback from AI-generated interpretation. The analysis instructions prohibit inventing counts or quotes and require uncertainty to be preserved."
    ],
    contribution:
      "The repository history shows direct implementation and correction work under the Abhivocopedia account. One concrete example is the administrator response-view showcase correction, which changed the session responses client. The source also contains the session, poll, PDF and AI report workflows described here.",
    evidence: [
      {
        label: "Admin response showcase correction · commit",
        detail: "A commit in the application repository touching the protected session responses client.",
        href: "https://github.com/Abhivocopedia/Anonymous/commit/69d657ad2937877d29e2217a6369816d09a09d6b"
      }
    ],
    repositoryUrl: "https://github.com/Abhivocopedia/Anonymous",
    qualityNote:
      "The source documents server-side session validation, RLS and protected administrator flows. Numeric Lighthouse scores and a full assistive-technology audit were not captured in this review."
  },
  "Genesis Lab": {
    eyebrow: "INDEPENDENT · ENGINEERING WORKSPACE",
    summary:
      "A full-stack engineering and learning workspace that brings labs, projects, repository exploration, coding tools and AI-assisted learning into one evolving application.",
    context:
      "Genesis Lab grew beyond a static project showcase into a multi-area workspace. The current repository includes a React application with routed public and protected areas, API-backed content, a repository browser, admin utilities and a CodeLab experience.",
    architecture: [
      { title: "React + TypeScript frontend", detail: "Vite application with React Router, reusable screens and protected/public route flows." },
      { title: "API layer", detail: "Vercel API routes and an Express + TypeScript backend expose labs, projects, stats, repository and CodeLab endpoints." },
      { title: "Data + integrations", detail: "GitHub repository data and application data feed the workspace; Supabase supports selected user/workspace features." },
      { title: "CodeLab services", detail: "Docker-based runners handle configured C, C++ and Python tasks; AI requests use NVIDIA Nemotron first with an OpenAI fallback when configured." }
    ],
    decisions: [
      "Separate the React presentation layer from typed API routes and backend services instead of binding screens directly to data sources.",
      "Use React Router to separate public views from protected and administrator areas.",
      "Run configured code tasks in Docker containers with explicit CPU, memory and network settings in the current compiler service.",
      "Keep AI provider access on the server and implement a provider fallback path rather than placing API credentials in the browser."
    ],
    contribution:
      "The repository's commit history records direct work under Abhivocopedia. A recent, inspectable example is the admin-only Cisco and Infosys learning roadmap with a progress tracker, committed on 3 December 2026. The ongoing project also contains the workspace, API, repository-browser and CodeLab implementation.",
    evidence: [
      {
        label: "Admin learning roadmap · commit",
        detail: "Adds the admin-only Cisco and Infosys course roadmap with a progress tracker.",
        href: "https://github.com/Abhivocopedia/Genesis-LabWeb/commit/7fbba95295dd7354a8fcaf0a009d97ceed329c68"
      }
    ],
    repositoryUrl: "https://github.com/Abhivocopedia/Genesis-LabWeb",
    qualityNote:
      "The README lists semantic structure, ARIA labels, visible focus states and keyboard navigation as accessibility goals. Those are documentation claims, not a measured WCAG result; fresh keyboard, assistive-technology and Lighthouse checks are still needed."
  },
  NrityaVidyanilaya: {
    eyebrow: "INDEPENDENT · ACADEMY MANAGEMENT",
    summary:
      "A mobile-first academy portal that connects student and staff workflows for attendance, fees, payments, receipts, polls, timetable, notifications and administration.",
    context:
      "The academy's day-to-day operations span several roles and data flows. NritVid brings these into a Next.js application backed by Supabase, with a PWA experience and integrations for payment, exports and notifications.",
    architecture: [
      { title: "Student + staff PWA", detail: "Next.js App Router and React interfaces expose the appropriate portal and workspace." },
      { title: "Authentication + route gates", detail: "Supabase Auth identity and server-side checks control access to administrator and student operations." },
      { title: "Supabase PostgreSQL + RLS", detail: "Canonical records and guarded database functions support attendance, batches, payments, polls and notifications." },
      { title: "Connected operations", detail: "Razorpay, private receipt downloads, PDF/XLSX exports and Web Push connect the portal to external workflows." }
    ],
    decisions: [
      "Use server-verified identity and database-backed role checks instead of trusting a client-supplied role or hard-coded administrator email.",
      "Keep privileged service-role access on the server and use Row Level Security plus authorized RPCs for sensitive writes.",
      "Keep receipt storage private and issue short-lived signed download URLs only after an ownership or administrator check.",
      "Protect sensitive portal and API responses from shared caching, and apply same-origin checks to cookie-authenticated state-changing API requests."
    ],
    contribution:
      "A concrete source-history example is the security-hardening commit authored under the Abhivocopedia account. It changed administrator/student API authorization, the service-role import boundary, poll-result handling, push routes and the database security migration. The repository's audit notes also state that real Supabase, payment, push and device checks remain necessary; source changes alone do not prove every production workflow is verified.",
    evidence: [
      {
        label: "Security hardening · commit",
        detail: "Touches route authorization, Supabase service-role boundaries, poll results, push handling and the security migration.",
        href: "https://github.com/Abhivocopedia/NRITYA-VIDYANILAYA/commit/67cc7048a569f861713a3ed13913ff6ec6387b2f"
      }
    ],
    repositoryUrl: "https://github.com/Abhivocopedia/NRITYA-VIDYANILAYA",
    qualityNote:
      "The repository documents concrete security changes, but its audit notes explicitly leave live database migrations, real payment/push paths and device regression testing for the deployment environment. No numeric Lighthouse score or complete accessibility audit was captured here."
  }
};

function CaseStudyArchitecture({ steps }: { steps: ArchitectureStep[] }) {
  return (
    <div className="case-study-architecture" aria-label="High-level system architecture">
      {steps.map((step, index) => (
        <div className="case-study-flow-step" key={step.title}>
          <span className="case-study-flow-index">{String(index + 1).padStart(2, "0")}</span>
          <div>
            <h4>{step.title}</h4>
            <p>{step.detail}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ProjectCaseStudyButton({ project }: { project: Project }) {
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = "case-study-title-" + useId();
  const study = CASE_STUDIES[project.title];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !isOpen) return;

    const previousOverflow = document.body.style.overflow;
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
      if (dialog.open) dialog.close();
    };
  }, [isOpen]);

  if (!study) return null;

  const mobileAuditUrl =
    "https://pagespeed.web.dev/analysis?url=" +
    encodeURIComponent(project.liveUrl) +
    "&form_factor=mobile";
  const desktopAuditUrl =
    "https://pagespeed.web.dev/analysis?url=" +
    encodeURIComponent(project.liveUrl) +
    "&form_factor=desktop";

  return (
    <>
      <button
        className="project-case-open"
        type="button"
        onClick={() => setIsOpen(true)}
        aria-haspopup="dialog"
        aria-label={"Know more about " + project.title}
      >
        KNOW MORE <span aria-hidden="true">↗</span>
      </button>

      <dialog
        ref={dialogRef}
        className="case-study-dialog"
        aria-labelledby={titleId}
        onClose={() => setIsOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            event.currentTarget.close();
          }
        }}
      >
        <div className="case-study-dialog-panel">
          <header className="case-study-dialog-header">
            <div className="case-study-dialog-heading">
              <p className="eyebrow">{project.number} / {study.eyebrow}</p>
              <h2 id={titleId}>{project.title}<span>.</span></h2>
              <p className="case-study-dialog-summary">{study.summary}</p>
            </div>
            <button
              className="case-study-dialog-close"
              type="button"
              aria-label={"Close " + project.title + " case study"}
              onClick={() => dialogRef.current?.close()}
            >
              ×
            </button>
          </header>

          <div className="case-study-dialog-content">
            <section className="case-study-section">
              <p className="case-study-section-kicker">01 / CONTEXT</p>
              <h3>The problem and the approach.</h3>
              <p>{study.context}</p>
            </section>

            <section className="case-study-section">
              <p className="case-study-section-kicker">02 / SYSTEM DESIGN</p>
              <h3>How the pieces connect.</h3>
              <CaseStudyArchitecture steps={study.architecture} />
              <p className="case-study-diagram-note">
                High-level flow based on the repository documentation and current implementation notes; not a deployment topology or data-flow security certification.
              </p>
            </section>

            <section className="case-study-section">
              <p className="case-study-section-kicker">03 / ENGINEERING DECISIONS</p>
              <h3>What shaped the implementation.</h3>
              <ul className="case-study-decision-list">
                {study.decisions.map((decision) => <li key={decision}>{decision}</li>)}
              </ul>
            </section>

            <section className="case-study-section">
              <p className="case-study-section-kicker">04 / MY CONTRIBUTION</p>
              <h3>What I worked on.</h3>
              <p>{study.contribution}</p>
              {study.evidence.length > 0 ? (
                <div className="case-study-evidence-list">
                  {study.evidence.map((item) => (
                    <a
                      className="case-study-evidence-link"
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      key={item.href}
                    >
                      <span>
                        <strong>{item.label}</strong>
                        <small>{item.detail}</small>
                      </span>
                      <b aria-hidden="true">↗</b>
                    </a>
                  ))}
                </div>
              ) : (
                <p className="case-study-evidence-note">
                  No source-level commit or issue link is attached until the application repository can be confirmed.
                </p>
              )}
            </section>

            <section className="case-study-section">
              <p className="case-study-section-kicker">05 / SOURCE & LIVE BUILD</p>
              <h3>Explore the work.</h3>
              <div className="case-study-resource-links">
                {study.repositoryUrl ? (
                  <a href={study.repositoryUrl} target="_blank" rel="noopener noreferrer">
                    VIEW SOURCE ON GITHUB <span aria-hidden="true">↗</span>
                  </a>
                ) : (
                  <span className="case-study-source-pending">{study.repositoryNote}</span>
                )}
                <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                  OPEN LIVE APPLICATION <span aria-hidden="true">↗</span>
                </a>
              </div>
              {study.repositoryVisibilityNote && (
                <p className="case-study-repository-note">{study.repositoryVisibilityNote}</p>
              )}
            </section>

            <section className="case-study-section case-study-quality">
              <p className="case-study-section-kicker">06 / QUALITY & VERIFICATION</p>
              <h3>Measure the live experience.</h3>
              <p>{study.qualityNote}</p>
              <p className="case-study-audit-disclosure">
                No numeric Lighthouse, accessibility or performance score is published in this case study because a reproducible run was not captured during this review. The links open Google PageSpeed Insights for a fresh assessment of the deployed URL.
              </p>
              <div className="case-study-resource-links">
                <a href={mobileAuditUrl} target="_blank" rel="noopener noreferrer">
                  RUN MOBILE AUDIT <span aria-hidden="true">↗</span>
                </a>
                <a href={desktopAuditUrl} target="_blank" rel="noopener noreferrer">
                  RUN DESKTOP AUDIT <span aria-hidden="true">↗</span>
                </a>
              </div>
            </section>

            <div className="case-study-dialog-footer">
              <span>ABHIVOCOPEDIA · PROJECT NOTES</span>
              <button type="button" onClick={() => dialogRef.current?.close()}>
                CLOSE CASE STUDY ↑
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}

export function ProjectRecognitionSection() {
  return (
    <section className="recognition-section" id="recognition" aria-labelledby="recognition-title">
      <div className="recognition-inner">
        <div className="recognition-label">
          <span>04 / RECOGNITION</span>
          <span>TEAM THEAPICALYPSE</span>
        </div>
        <div className="recognition-content">
          <div className="award-mark" aria-hidden="true">✳</div>
          <div>
            <p className="eyebrow">DSU DEVHACK 2.0 · VULTR BEST BUILD</p>
            <h2 id="recognition-title">Best Build.<br /><em>Built together.</em></h2>
            <p className="recognition-description">
              Weighnix — a smart home cylinder management system built with TheAPIcalypse. The team received the Vultr Best Build recognition at DSU DevHack 2.0.
            </p>
            <div className="recognition-contribution">
              <span>MY CONTRIBUTION</span>
              <strong>Team Lead · Hardware Development · Cloud Assistance</strong>
            </div>
            <div className="recognition-actions">
              <a className="recognition-link" href="https://github.com/Abhivocopedia/Weighnix-DSUDEVHACK2.0" target="_blank" rel="noopener noreferrer">
                EXPLORE WEIGHNIX SOURCE <span aria-hidden="true">↗</span>
              </a>
              <a className="recognition-link recognition-link-secondary" href="https://github.com/Abhivocopedia/Abhivocopedia#hack-marathon" target="_blank" rel="noopener noreferrer">
                VIEW RECOGNITION RECORD <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

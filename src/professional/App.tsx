import { useEffect, useState } from "react";
import { BrandIcon } from "./BrandIcon";
import {
  contacts,
  education,
  learningFocus,
  profile,
  projects,
  skillGroups
} from "./data";
import "./styles.css";

const menuItems = [
  { href: "#about", label: "Profile", number: "01" },
  { href: "#work", label: "Selected work", number: "02" },
  { href: "#capabilities", label: "Capabilities", number: "03" },
  { href: "#education", label: "Education", number: "04" },
  { href: "#contact", label: "Contact", number: "05" }
];

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const year = new Date().getFullYear();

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

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="portfolio-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>

      <div className="topline">
        <a className="wordmark" href="#top" aria-label="Abhivocopedia home">
          <span className="wordmark-symbol">A.</span>
          <span>ABHIVOCOPEDIA</span>
        </a>
        <span className="topline-note">ENGINEERING PORTFOLIO <i /> 2026</span>
      </div>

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
              <span className="side-menu-index">AB / 001</span>
            </div>
            <nav className="side-menu-links">
              {menuItems.map((item) => (
                <a key={item.href} href={item.href} onClick={closeMenu}>
                  <span>{item.number}</span>
                  <strong>{item.label}</strong>
                  <b aria-hidden="true">↗</b>
                </a>
              ))}
            </nav>
            <div className="side-menu-bottom">
              <span>DAVANGERE, INDIA</span>
              <a href={"mailto:" + profile.email}>LET'S TALK ↗</a>
            </div>
          </aside>
        </>
      )}

      <main id="main-content">
        <section className="hero" id="top" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow hero-eyebrow">
              <span className="status-dot" />
              {profile.role.toUpperCase()}
            </p>

            <h1 id="hero-title">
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
                EXPLORE SELECTED WORK <span aria-hidden="true">↘</span>
              </a>
              <a className="text-link" href="#contact">
                GET IN TOUCH <span aria-hidden="true">↗</span>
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

          <figure className="hero-portrait">
            <div className="portrait-frame">
              <img src={profile.photo} alt="Portrait of Abhinandana Bhatta" />
            </div>
            <figcaption>
              <span>ABHINANDANA BHATTA</span>
              <span>01 / PROFILE</span>
            </figcaption>
            <span className="portrait-index" aria-hidden="true">AB—01</span>
          </figure>

          <div className="hero-bottomline">
            <span>SOFTWARE · SECURITY · SYSTEMS</span>
            <a href="#about" aria-label="Scroll to profile">SCROLL TO EXPLORE ↓</a>
          </div>
        </section>

        <section className="content-section profile-section" id="about">
          <SectionHeading number="01" label="A LITTLE CONTEXT" title="Engineering with intent." />
          <div className="profile-grid">
            <p className="profile-lead">
              I enjoy turning ideas into working products — and understanding the engineering decisions that make them dependable.
            </p>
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
            number="02"
            label="SELECTED ENGINEERING WORK"
            title="Things I've built."
            description="A selection of software, security and connected-system projects. Each one represents a problem explored through implementation."
          />
          <div className="project-grid">
            {projects.map((project) => (
              <article
                className={"project-card" + (project.featured ? " project-card-featured" : "")}
                key={project.title}
              >
                <div className="project-preview">
                  {project.liveUrl ? (
                    <div className="project-browser">
                      <div className="project-browser-bar">
                        <span className="project-browser-dots" aria-hidden="true">
                          <i /><i /><i />
                        </span>
                        <span className="project-browser-address">
                          <span aria-hidden="true">↗</span>
                          {project.previewAddress}
                        </span>
                        <a
                          className="project-preview-open"
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          OPEN <span aria-hidden="true">↗</span>
                        </a>
                      </div>
                      <iframe
                        src={project.liveUrl}
                        title={project.title + " live website preview"}
                        loading="lazy"
                        allow="clipboard-read; clipboard-write; fullscreen"
                        referrerPolicy="strict-origin-when-cross-origin"
                      />
                    </div>
                  ) : (
                    <div className="project-private-preview">
                      <span className="private-preview-label">PRIVATE DEPLOYMENT</span>
                      <div className="private-preview-copy">
                        <span className="private-preview-monogram" aria-hidden="true">VD</span>
                        <div>
                          <h4>{project.title}</h4>
                          <p>{project.previewNote}</p>
                        </div>
                      </div>
                      <div className="private-preview-facts">
                        {project.previewFacts.map((fact) => <span key={fact}>{fact}</span>)}
                      </div>
                    </div>
                  )}
                </div>

                <div className="project-card-body">
                  <div className="project-card-top">
                    <span className="project-category">{project.category}</span>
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
                    {project.liveUrl ? (
                      <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                        Open live application <span aria-hidden="true">↗</span>
                      </a>
                    ) : (
                      <span className="project-private-status">Private deployment · link not public</span>
                    )}
                    <span className="project-card-action-note">
                      {project.liveUrl ? "LIVE PREVIEW" : "SOURCE PRIVATE"}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <p className="project-footnote">
            Live previews are embedded here when a public application URL is available. Some sites may restrict iframe embedding; use the open-application link to launch them separately.
          </p>
        </section>

        <section className="content-section capabilities-section" id="capabilities">
          <SectionHeading
            number="03"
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

        <section className="content-section education-section" id="education">
          <SectionHeading
            number="04"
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
            number="05"
            label="CONTACT"
            title="Let's connect."
            description="For engineering conversations, collaborations and opportunities to build useful things."
          />
          <div className="contact-layout">
            <div className="contact-intro">
              <p className="contact-script">Have a good problem?</p>
              <h3>Let's make<br />something <em>matter.</em></h3>
              <a className="button button-dark contact-email-button" href={"mailto:" + profile.email}>
                EMAIL ME <span aria-hidden="true">↗</span>
              </a>
              <p className="contact-location">{profile.location}</p>
            </div>
            <div className="contact-list">
              {contacts.map((contact) => (
                <a
                  className="contact-row"
                  href={contact.href}
                  key={contact.label}
                  target={contact.href.startsWith("mailto:") ? undefined : "_blank"}
                  rel={contact.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                >
                  <span className="contact-brand"><BrandIcon brand={contact.brand} size={24} /></span>
                  <span className="contact-text">
                    <small>{contact.label}</small>
                    <strong>{contact.value}</strong>
                  </span>
                  <span className="contact-action">{contact.action} ↗</span>
                </a>
              ))}
              <button
                className="developer-contact-trigger"
                type="button"
                data-developer-contact
                aria-label="Open Developer Contact Card with rating and support options"
              >
                <span className="developer-contact-monogram" aria-hidden="true">A.</span>
                <span className="developer-contact-copy">
                  <small>CONTACT · ANONYMOUS RATING · SUPPORT</small>
                  <strong>Open my Developer Contact Card</strong>
                  <span>Connect, leave a star rating or support the work.</span>
                </span>
                <span className="developer-contact-arrow" aria-hidden="true">↗</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-top">
          <a href="#top" className="footer-wordmark">ABHIVOCOPEDIA<span>.</span></a>
          <p>Make something.<br />Make it matter. Make money.</p>
          <a className="back-top" href="#top">BACK TO TOP ↑</a>
        </div>
        <div className="footer-bottom">
          <span>© {year} ABHINANDANA BHATTA</span>
          <span>DESIGNED & BUILT WITH INTENT</span>
          <div className="footer-socials">
            {contacts.map((contact) => (
              <a
                href={contact.href}
                key={contact.label}
                aria-label={contact.label}
                target={contact.href.startsWith("mailto:") ? undefined : "_blank"}
                rel={contact.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
              >
                <BrandIcon brand={contact.brand} size={18} />
              </a>
            ))}
          </div>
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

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
  { href: "#approach", label: "Approach", number: "02" },
  { href: "#work", label: "Selected work", number: "03" },
  { href: "#capabilities", label: "Capabilities", number: "04" },
  { href: "#education", label: "Education", number: "05" },
  { href: "#recognition", label: "Recognition", number: "06" },
  { href: "#contact", label: "Contact", number: "07" }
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
                  <span>EXPECTED GRADUATION</span>
                  <strong>{profile.expectedGraduation}</strong>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="approach-section" id="approach">
          <div className="approach-inner">
            <div className="approach-topline">
              <span>02 / ENGINEERING MINDSET</span>
              <span>BUILD · TEST · IMPROVE</span>
            </div>
            <div className="approach-main">
              <p className="approach-kicker">MY CURRENT DIRECTION</p>
              <h2>
                Make it work.
                <br />
                Make it <em>resilient.</em>
              </h2>
              <p className="approach-description">
                My full-stack background gives me a way to build applications end to end. I am now extending that foundation into application security: examining trust boundaries, access control, data handling and failure paths.
              </p>
            </div>
            <div className="approach-steps">
              <div>
                <span>01</span>
                <strong>Understand</strong>
                <p>Start with the user, the system and the threat model.</p>
              </div>
              <div>
                <span>02</span>
                <strong>Engineer</strong>
                <p>Build clear flows, sensible boundaries and reliable APIs.</p>
              </div>
              <div>
                <span>03</span>
                <strong>Verify</strong>
                <p>Test assumptions, review edge cases and improve the result.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="content-section work-section" id="work">
          <SectionHeading
            number="03"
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
                <div className="project-card-top">
                  <span className="project-number">{project.number} / 04</span>
                  <span className="project-category">{project.category}</span>
                </div>
                <h3>{project.title}<span>.</span></h3>
                <p className="project-description">{project.description}</p>
                <div className="project-detail">
                  <span>IMPLEMENTATION NOTES</span>
                  <p>{project.details}</p>
                </div>
                <div className="tag-list">
                  {project.stack.map((item) => <span key={item}>{item}</span>)}
                </div>
                {project.links.length > 0 && (
                  <div className="project-links">
                    {project.links.map((link) => (
                      <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">
                        {link.label} <span aria-hidden="true">↗</span>
                      </a>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
          <p className="project-footnote">
            Some projects are in active development or have private source repositories. Public links are included where available.
          </p>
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

        <section className="content-section education-section" id="education">
          <SectionHeading
            number="05"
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

        <section className="recognition-section" id="recognition">
          <div className="recognition-inner">
            <div className="recognition-label">
              <span>06 / TEAM RECOGNITION</span>
              <span>DSU DEVHACK 2.0</span>
            </div>
            <div className="recognition-content">
              <div className="award-mark" aria-hidden="true">✳</div>
              <div>
                <p className="eyebrow">VULTR BEST BUILD</p>
                <h2>Built together.<br /><em>Recognised together.</em></h2>
                <p className="recognition-description">
                  Team TheAPIcalypse received VULTR BEST BUILD recognition at DSU DevHack 2.0 for Weighnix, a smart LPG-cylinder monitoring system. My contribution focused on hardware development and cloud assistance.
                </p>
                <a className="recognition-link" href="https://github.com/Abhivocopedia/Weighnix-DSUDEVHACK2.0" target="_blank" rel="noopener noreferrer">
                  EXPLORE WEIGHNIX <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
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
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-top">
          <a href="#top" className="footer-wordmark">ABHIVOCOPEDIA<span>.</span></a>
          <p>Thoughtful engineering.<br />Useful things in the world.</p>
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

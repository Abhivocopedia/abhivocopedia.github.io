import { useEffect, useRef, useState } from "react";

export function PrivacyPolicyButton() {
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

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

  return (
    <>
      <button
        className="footer-privacy-trigger"
        type="button"
        onClick={() => setIsOpen(true)}
      >
        PRIVACY POLICY
      </button>

      <dialog
        ref={dialogRef}
        className="privacy-dialog"
        aria-labelledby="privacy-policy-title"
        onClose={() => setIsOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            event.currentTarget.close();
          }
        }}
      >
        <div className="privacy-dialog-panel">
          <header className="privacy-dialog-header">
            <div className="privacy-dialog-heading">
              <p className="eyebrow">ABHIVOCOPEDIA · YOUR DATA</p>
              <h2 id="privacy-policy-title">Privacy policy<span>.</span></h2>
              <p className="privacy-dialog-updated">LAST UPDATED · 6 DECEMBER 2026</p>
            </div>
            <button
              className="privacy-dialog-close"
              type="button"
              aria-label="Close privacy policy"
              onClick={() => dialogRef.current?.close()}
            >
              ×
            </button>
          </header>

          <div className="privacy-dialog-content">
            <p className="privacy-dialog-intro">
              This notice explains what information this personal portfolio handles,
              which services it connects to, and what choices you have when you use it.
            </p>

            <section className="privacy-policy-section">
              <h3>01 / Information you send</h3>
              <p>
                When you use the “Send a message” form, the portfolio submits your
                name, email address and message to its Supabase database so
                Abhinandana can read and respond. These messages are not displayed
                publicly. Please do not include passwords, payment details or other
                sensitive information in a message.
              </p>
            </section>

            <section className="privacy-policy-section">
              <h3>02 / Embedded contact card</h3>
              <p>
                The portfolio loads a separate Developer Connect contact card from
                a service hosted on Vercel. Information you choose to enter or submit
                through that card is handled by the card provider and may be subject
                to its own privacy practices. This portfolio does not control how
                that separate service processes or retains its data.
              </p>
            </section>

            <section className="privacy-policy-section">
              <h3>03 / Services this site uses</h3>
              <p>
                The site connects to Supabase for contact messages, published
                certificates and public site settings. It loads typefaces from
                Google Fonts, public contribution information through a GitHub
                contribution service, and the resume PDF through Google Docs when
                you choose to open it. Social links and other external links take
                you to third-party websites.
              </p>
              <p>
                Your browser communicates directly with these providers. They may
                process standard technical request information, such as your IP
                address, browser or device details and request time, under their
                own terms and privacy notices.
              </p>
            </section>

            <section className="privacy-policy-section">
              <h3>04 / Browser storage and analytics</h3>
              <p>
                The portfolio code does not intentionally set advertising cookies
                or include an advertising pixel. A temporary browser session entry
                is used to maintain an authenticated administrator session when
                private admin tools are used. Third-party services embedded in or
                opened from this site may use their own cookies or browser storage.
              </p>
            </section>

            <section className="privacy-policy-section">
              <h3>05 / How information is used and kept</h3>
              <p>
                Contact-form details are used to respond to your enquiry and manage
                follow-up. They are stored in the portfolio’s Supabase database and
                remain there until the site owner removes them; there is no automatic
                deletion period currently stated for these messages. The database
                policies are designed to allow public submission while restricting
                message reading and management to the authorised administrator.
              </p>
              <p>
                Information you submit is not sold or rented by the site owner.
                No website can promise that online transmission or storage is
                completely risk-free.
              </p>
            </section>

            <section className="privacy-policy-section">
              <h3>06 / Your choices</h3>
              <p>
                You can browse the portfolio without submitting a message or using
                the embedded contact card. To ask about a message you have sent,
                or to request its correction or deletion, contact Abhinandana at{" "}
                <a href="mailto:abhivocopedia@gmail.com">abhivocopedia@gmail.com</a>.
              </p>
              <p>
                This notice covers this portfolio only. When you follow an external
                link or use a third-party service, that provider’s own privacy
                practices apply.
              </p>
            </section>

            <div className="privacy-dialog-footer">
              <span>ABHIVOCOPEDIA · PRIVACY</span>
              <a href="mailto:abhivocopedia@gmail.com">CONTACT ABOUT PRIVACY ↗</a>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}

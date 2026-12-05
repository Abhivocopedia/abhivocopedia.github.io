import { useState, type FormEvent } from "react";
import { submitPortfolioMessage } from "./supabase";

export function ContactMessageForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    // Quiet honeypot for basic bot filtering. Real visitors never see this field.
    if (website.trim()) {
      setFeedback({ type: "success", text: "Thanks for reaching out." });
      return;
    }

    if (name.trim().length < 2 || message.trim().length < 10) {
      setFeedback({ type: "error", text: "Please add your name and a message of at least 10 characters." });
      return;
    }

    setSending(true);
    try {
      await submitPortfolioMessage({ name, email, message });
      setName("");
      setEmail("");
      setMessage("");
      setFeedback({ type: "success", text: "Message sent. Thanks for reaching out — I’ll get back to you." });
    } catch {
      setFeedback({ type: "error", text: "Your message could not be sent right now. Please try again or use WhatsApp." });
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="portfolio-message-form" onSubmit={handleSubmit}>
      <div className="portfolio-message-form-heading">
        <span className="eyebrow">A DIRECT LINE</span>
        <h3>Send a message.</h3>
        <p>For project ideas, collaborations or a good technical conversation.</p>
      </div>
      <label>
        YOUR NAME
        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="name"
          minLength={2}
          maxLength={80}
          placeholder="Your name"
          required
        />
      </label>
      <label>
        EMAIL ADDRESS
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          maxLength={254}
          placeholder="you@example.com"
          required
        />
      </label>
      <label>
        MESSAGE
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          minLength={10}
          maxLength={4000}
          rows={4}
          placeholder="Tell me what you have in mind..."
          required
        />
      </label>
      <label className="portfolio-message-honeypot" aria-hidden="true">
        Website
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
        />
      </label>
      <div className="portfolio-message-submit-row">
        <button className="button button-dark" type="submit" disabled={sending}>
          {sending ? "SENDING…" : "SEND MESSAGE"} <span aria-hidden="true">↗</span>
        </button>
        <span>PRIVATE MESSAGE · NOT PUBLICLY DISPLAYED</span>
      </div>
      {feedback && (
        <p className={"portfolio-message-feedback is-" + feedback.type} role="status" aria-live="polite">
          {feedback.text}
        </p>
      )}
    </form>
  );
}

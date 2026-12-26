import React, { useEffect, useState } from "react";
import { CheckCircle2, Mail, Phone, X } from "lucide-react";
import { GitHubIconSm, LinkedInIconSm } from "../SvgIcons";
import { PERSONAL } from "../../data/portfolioData";

/**
 * Functional contact form modal reusing the verified Formspree endpoint.
 */
export default function ContactDrawer({ open, onClose }) {
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    const payload = Object.fromEntries(new FormData(e.target));

    try {
      const res = await fetch(PERSONAL.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok || data.ok) {
        setSent(true);
      } else {
        setError(data.error || "Unable to send message. Please try email directly.");
      }
    } catch {
      setError("Network error. Please try emailing directly.");
    }
    setSubmitting(false);
  };

  return (
    <div
      className="dh-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Contact Suriya C."
      onClick={onClose}
    >
      <div className="dh-modal-shell dh-contact-shell" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="dh-icon-btn dh-modal-close"
          onClick={onClose}
          aria-label="Close contact form"
        >
          <X size={18} />
        </button>

        <span className="dh-card-kicker">SUNSET BALCONY — GET IN TOUCH</span>
        <h2 className="dh-card-title">Let&apos;s Build Something Amazing</h2>

        <div className="dh-contact-links">
          <a href={PERSONAL.emailHref} className="dh-contact-pill">
            <Mail size={14} /> {PERSONAL.email}
          </a>
          <a href={PERSONAL.whatsappHref} target="_blank" rel="noopener noreferrer" className="dh-contact-pill">
            <Phone size={14} /> WhatsApp
          </a>
          <a href={PERSONAL.github} target="_blank" rel="noopener noreferrer" className="dh-contact-pill">
            <GitHubIconSm /> GitHub
          </a>
          <a href={PERSONAL.linkedin} target="_blank" rel="noopener noreferrer" className="dh-contact-pill">
            <LinkedInIconSm /> LinkedIn
          </a>
        </div>

        {sent ? (
          <div className="dh-contact-success">
            <CheckCircle2 size={38} />
            <h3>Message Sent</h3>
            <p>Thank you for reaching out. I will get back to you shortly.</p>
            <button
              type="button"
              className="dh-btn-ghost"
              onClick={() => {
                setSent(false);
                onClose();
              }}
            >
              Close
            </button>
          </div>
        ) : (
          <form className="dh-contact-form" onSubmit={handleSubmit}>
            <label>
              <span>Name</span>
              <input type="text" name="name" required placeholder="Your name" />
            </label>
            <label>
              <span>Email</span>
              <input type="email" name="email" required placeholder="you@example.com" />
            </label>
            <label>
              <span>Message</span>
              <textarea name="message" rows="4" required placeholder="Tell me about your project or role..." />
            </label>
            {error && <p className="dh-contact-error">{error}</p>}
            <button type="submit" className="dh-btn-primary dh-submit-btn" disabled={submitting}>
              {submitting ? "Sending..." : "Send Message"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

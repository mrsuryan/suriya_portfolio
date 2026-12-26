import React, { useEffect } from "react";
import { Award, X } from "lucide-react";
import { CERTIFICATES, PERSONAL } from "../../data/portfolioData";

/**
 * Full-screen interactive Digital Certificate viewer.
 * Automatically renders the real certificate image/PDF when assetUrl is set in portfolioData.js.
 */
export default function CertificateModal({ certificate, onClose }) {
  useEffect(() => {
    if (!certificate) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [certificate, onClose]);

  if (!certificate) return null;

  return (
    <div
      className="dh-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Certificate Viewer"
      onClick={onClose}
    >
      <div className="dh-modal-shell" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="dh-icon-btn dh-modal-close"
          onClick={onClose}
          aria-label="Close certificate viewer"
        >
          <X size={18} />
        </button>

        <div className="dh-cert-sheet">
          {certificate.assetUrl ? (
            <img
              src={certificate.assetUrl}
              alt={`${certificate.title} certificate from ${certificate.issuer}`}
              className="dh-cert-image"
            />
          ) : (
            <div className="dh-cert-framed">
              <div className="dh-cert-seal">
                <Award size={28} />
              </div>
              <span className="dh-cert-label">CERTIFICATE RECORD</span>
              <h2 className="dh-cert-holder">{PERSONAL.name}</h2>
              <p className="dh-cert-text">Completed training &amp; internship coursework in</p>
              <h3 className="dh-cert-title">{certificate.title}</h3>
              <p className="dh-cert-issuer">{certificate.issuer}</p>
              <p className="dh-cert-period">{certificate.period}</p>
              <p className="dh-cert-summary">{certificate.summary}</p>
            </div>
          )}
        </div>

        <div className="dh-cert-list">
          <span className="dh-card-kicker">VERIFIED CREDENTIALS</span>
          <div className="dh-cert-chips">
            {CERTIFICATES.map((cert) => (
              <div key={cert.id} className="dh-cert-item">
                <strong>{cert.title}</strong>
                <span>{cert.issuer}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

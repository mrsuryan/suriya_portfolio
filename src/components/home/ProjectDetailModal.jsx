import React, { useEffect } from "react";
import { CheckCircle2, ExternalLink, Lock, X } from "lucide-react";
import { GitHubIconSm } from "../SvgIcons";

/**
 * Clean architectural Project Case Study modal styled by digitalHome.css.
 * Works identically across 320px phones, tablets, laptops, and ultrawides.
 */
export default function ProjectDetailModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [project, onClose]);

  if (!project) return null;

  const liveDisabled = !project.liveUrl || project.liveUrl.toLowerCase().includes("soon");
  const srcDisabled = !project.sourceUrl || project.sourceUrl.toLowerCase().includes("soon");

  return (
    <div
      className="dh-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} details`}
      onClick={onClose}
    >
      <div className="dh-modal-shell dh-proj-modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="dh-icon-btn dh-modal-close"
          onClick={onClose}
          aria-label="Close project details"
        >
          <X size={18} />
        </button>

        <div className="dh-proj-hero">
          <img src={project.image} alt={project.title} className="dh-proj-img" />
          <span className="dh-proj-badge" style={{ borderColor: project.accent, color: project.accent }}>
            PROJECT {project.number}
          </span>
        </div>

        <h2 className="dh-proj-title">{project.title}</h2>
        <p className="dh-card-body">{project.desc}</p>

        <div className="dh-proj-meta-grid">
          <div className="dh-proj-meta-box">
            <span className="dh-proj-meta-label">Problem</span>
            <p>{project.detailedDesc.problem}</p>
          </div>
          <div className="dh-proj-meta-box">
            <span className="dh-proj-meta-label">Solution</span>
            <p>{project.detailedDesc.solution}</p>
          </div>
          <div className="dh-proj-meta-box">
            <span className="dh-proj-meta-label">Impact</span>
            <p>{project.detailedDesc.impact}</p>
          </div>
        </div>

        <div className="dh-proj-section">
          <span className="dh-card-kicker">VERIFIED FEATURES</span>
          <ul className="dh-proj-features">
            {project.features.map((f) => (
              <li key={f}>
                <CheckCircle2 size={15} />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="dh-proj-section">
          <span className="dh-card-kicker">TECHNOLOGIES</span>
          <div className="dh-proj-chips">
            {project.chips.map((c) => (
              <span key={c} className="dh-mini-chip">
                {c}
              </span>
            ))}
          </div>
        </div>

        <div className="dh-card-actions">
          {liveDisabled ? (
            <span className="dh-btn-ghost dh-btn-disabled">
              <Lock size={14} /> Live Demo Coming Soon
            </span>
          ) : (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="dh-btn-primary"
            >
              <ExternalLink size={15} /> Live Demo
            </a>
          )}

          {srcDisabled ? (
            <span className="dh-btn-ghost dh-btn-disabled">
              <Lock size={14} /> Repository Private / Coming Soon
            </span>
          ) : (
            <a
              href={project.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="dh-btn-ghost"
            >
              <GitHubIconSm /> GitHub Repository
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

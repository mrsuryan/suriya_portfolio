import React, { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Award,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileText,
  Mail,
  Menu,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { GitHubIconSm, LinkedInIconSm } from "../SvgIcons";
import { ROOMS } from "../../data/houseLayout";
import {
  CERTIFICATES,
  EXPERIENCE,
  PERSONAL,
  PROJECTS,
  SKILL_GROUPS,
} from "../../data/portfolioData";

/**
 * Minimal, responsive overlay HUD synced with the active 3D room.
 * Never blocks the center sightline of the house on desktop or mobile.
 */
export default function RoomHUD({
  activeRoom,
  progress,
  qualityMode,
  activeTier,
  onCycleQuality,
  viewMode = "3p",
  onToggleViewMode,
  soundOn,
  onToggleSound,
  onJumpToRoom,
  onSkipToClassic,
  onOpenProject,
  onOpenCertificate,
  onSelectSkill,
  onOpenContact,
}) {
  const [navOpen, setNavOpen] = useState(false);
  const [mobileCardOpen, setMobileCardOpen] = useState(false);

  // Auto-collapse info sheet whenever user walks into a new room on mobile
  // so the full 3D room is always immediately unobstructed!
  useEffect(() => {
    setMobileCardOpen(false);
  }, [activeRoom.id]);

  const handleJump = (room) => {
    setNavOpen(false);
    setMobileCardOpen(false);
    onJumpToRoom(room);
  };

  return (
    <div className="dh-hud">
      {/* ── TOP MINIMAL NAVIGATION BAR ── */}
      <header className="dh-topbar">
        <button
          type="button"
          className="dh-brand"
          onClick={() => handleJump(ROOMS[0])}
          aria-label="Return to house exterior"
        >
          <img src="/brand_logo.webp" alt="" width="28" height="28" className="dh-brand-logo" />
          <span>{PERSONAL.logoText}</span>
        </button>

        <nav className="dh-room-pills" aria-label="House rooms">
          {ROOMS.map((room) => (
            <button
              key={room.id}
              type="button"
              className={`dh-room-pill ${activeRoom.id === room.id ? "active" : ""}`}
              onClick={() => handleJump(room)}
            >
              <span className="dh-pill-num">{room.index}</span>
              <span>{room.label}</span>
            </button>
          ))}
        </nav>

        <div className="dh-topbar-actions">
          <button
            type="button"
            className="dh-btn-ghost dh-quality-btn"
            onClick={onToggleViewMode}
            title="Switch between 3rd-person character and 1st-person eye-level view"
            aria-label={`Switch camera view. Currently ${viewMode === "3p" ? "Third Person" : "First Person"}`}
          >
            {viewMode === "3p" ? "3P Walk" : "1P Eye"}
          </button>
          <button
            type="button"
            className="dh-btn-ghost dh-quality-btn"
            onClick={onCycleQuality}
            title={`Graphics quality: ${qualityMode} (active: ${activeTier})`}
            aria-label={`Cycle graphics quality. Currently ${qualityMode}`}
          >
            {qualityMode === "auto" ? `Auto (${activeTier})` : qualityMode}
          </button>
          <button
            type="button"
            className="dh-icon-btn"
            onClick={onToggleSound}
            title={soundOn ? "Mute footsteps & breeze" : "Enable subtle footsteps & breeze"}
            aria-label={soundOn ? "Mute audio" : "Enable audio"}
            aria-pressed={soundOn}
          >
            {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          <button type="button" className="dh-btn-ghost dh-classic-btn" onClick={onSkipToClassic}>
            Classic View
          </button>
          <button
            type="button"
            className="dh-icon-btn dh-mobile-menu-btn"
            aria-label="Open room navigation"
            aria-expanded={navOpen}
            onClick={() => setNavOpen((v) => !v)}
          >
            {navOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {/* Mobile slide-down room menu */}
      {navOpen && (
        <div className="dh-mobile-drawer" role="dialog" aria-label="Navigate to a room">
          {ROOMS.map((room) => (
            <button
              key={room.id}
              type="button"
              className={`dh-mobile-room-item ${activeRoom.id === room.id ? "active" : ""}`}
              onClick={() => handleJump(room)}
            >
              <span className="dh-pill-num">{room.index}</span>
              <span>{room.label} — {room.title}</span>
            </button>
          ))}
          <div className="dh-mobile-drawer-footer">
            <a href={PERSONAL.resumePath} download className="dh-btn-ghost">
              <FileText size={15} /> Resume
            </a>
            <button type="button" className="dh-btn-ghost" onClick={onSkipToClassic}>
              Classic 2D View
            </button>
          </div>
        </div>
      )}

      {/* ── LEFT SUBTLE SCROLL PROGRESS RAIL ── */}
      <div className="dh-progress-rail" aria-hidden="true">
        <div className="dh-progress-fill" style={{ transform: `scaleY(${progress})` }} />
      </div>

      {/* ── MOBILE EXPANDABLE DETAILS TOGGLE (keeps ~85% of screen open to 3D room!) ── */}
      {activeRoom.id !== "exterior" && (
        <button
          type="button"
          className="dh-mobile-details-toggle"
          onClick={() => setMobileCardOpen((v) => !v)}
          aria-expanded={mobileCardOpen}
        >
          <span className="dh-pill-num">{activeRoom.index}</span>
          <span>{mobileCardOpen ? "Hide Details" : `${activeRoom.title} — View Details`}</span>
          {mobileCardOpen ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
        </button>
      )}

      {/* ── CONTEXTUAL ROOM PANEL (CHANGES SMOOTHLY WITH SCROLL) ── */}
      {activeRoom.id === "exterior" && progress < 0.08 && (
        <section className="dh-hero-overlay" aria-label="Welcome">
          <p className="dh-kicker">01 / WELCOME TO MY DIGITAL HOME</p>
          <h1 className="dh-hero-name">{PERSONAL.shortName}</h1>
          <p className="dh-hero-role">{PERSONAL.role}</p>
          <p className="dh-hero-quote">&ldquo;{PERSONAL.heroQuote}&rdquo;</p>
          <div className="dh-hero-actions">
            <button
              type="button"
              className="dh-btn-primary"
              onClick={() => handleJump(ROOMS[1])}
            >
              Start Exploring <ArrowDown size={16} />
            </button>
            <button type="button" className="dh-btn-ghost" onClick={onSkipToClassic}>
              Skip 3D
            </button>
          </div>
          <div className="dh-scroll-hint" aria-hidden="true">
            <span className="dh-scroll-line" />
            <span>Scroll to Enter</span>
          </div>
        </section>
      )}

      {activeRoom.id === "living" && (
        <aside className={`dh-room-card ${mobileCardOpen ? "dh-mobile-open" : ""}`} aria-label="About Me">
          <span className="dh-card-kicker">02 / LIVING ROOM — ABOUT ME</span>
          <h2 className="dh-card-title">B.E. Computer Science &amp; Engineering</h2>
          <p className="dh-card-meta">
            {PERSONAL.education.institution} &middot; {PERSONAL.education.year}
          </p>
          <p className="dh-card-body">{PERSONAL.intro}</p>
          <div className="dh-card-list">
            {PERSONAL.careerGoals.map((goal) => (
              <div key={goal} className="dh-card-bullet">
                <span className="dh-dot" />
                <span>{goal}</span>
              </div>
            ))}
          </div>
          <div className="dh-card-actions">
            <button type="button" className="dh-btn-primary" onClick={() => handleJump(ROOMS[2])}>
              Visit Tech Room
            </button>
            <a href={PERSONAL.resumePath} download className="dh-btn-ghost">
              <FileText size={15} /> Resume
            </a>
          </div>
        </aside>
      )}

      {activeRoom.id === "tech" && (
        <aside className={`dh-room-card dh-room-card-compact ${mobileCardOpen ? "dh-mobile-open" : ""}`} aria-label="Skills">
          <span className="dh-card-kicker">03 / TECHNOLOGY ROOM — SKILLS</span>
          <h2 className="dh-card-title">Developer Stack</h2>
          <p className="dh-card-body">
            Explore technologies directly on the wall display, or tap any item below to view how I use it.
          </p>
          <div className="dh-mini-skill-groups">
            {SKILL_GROUPS.map((group) => (
              <div key={group.id} className="dh-mini-skill-row">
                <span className="dh-mini-skill-label" style={{ color: group.accent }}>
                  {group.label}
                </span>
                <div className="dh-mini-skill-chips">
                  {group.skills.map((skill) => (
                    <button
                      key={skill.name}
                      type="button"
                      className="dh-mini-chip"
                      onClick={() =>
                        onSelectSkill({ ...skill, group: group.label, accent: group.accent })
                      }
                    >
                      {skill.name}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </aside>
      )}

      {activeRoom.id === "showroom" && (
        <aside className={`dh-room-card dh-room-card-compact ${mobileCardOpen ? "dh-mobile-open" : ""}`} aria-label="Project Showroom">
          <span className="dh-card-kicker">04 / PROJECT SHOWROOM</span>
          <h2 className="dh-card-title">Featured Exhibition</h2>
          <p className="dh-card-body">
            Click any wall display in the room — or choose a project below — to inspect full case study details.
          </p>
          <div className="dh-project-list">
            {PROJECTS.map((project) => (
              <button
                key={project.id}
                type="button"
                className="dh-project-row"
                onClick={() => onOpenProject(project)}
              >
                <span className="dh-project-num" style={{ color: project.accent }}>
                  {project.number}
                </span>
                <span className="dh-project-name">{project.shortTitle}</span>
                <ExternalLink size={14} />
              </button>
            ))}
          </div>
        </aside>
      )}

      {activeRoom.id === "office" && (
        <aside className={`dh-room-card ${mobileCardOpen ? "dh-mobile-open" : ""}`} aria-label="Professional Workspace">
          <span className="dh-card-kicker">05 / PROFESSIONAL WORKSPACE</span>
          <h2 className="dh-card-title">{EXPERIENCE.company}</h2>
          <p className="dh-card-meta">
            {EXPERIENCE.role} &middot; {EXPERIENCE.duration}
          </p>
          <div className="dh-card-list">
            {EXPERIENCE.bullets.map((b) => (
              <div key={b} className="dh-card-bullet">
                <span className="dh-dot" />
                <span>{b}</span>
              </div>
            ))}
          </div>
          <div className="dh-card-actions">
            <button
              type="button"
              className="dh-btn-primary"
              onClick={() => onOpenCertificate(CERTIFICATES[0])}
            >
              <Award size={15} /> View Certificate
            </button>
            <button type="button" className="dh-btn-ghost" onClick={() => handleJump(ROOMS[5])}>
              Step to Balcony
            </button>
          </div>
        </aside>
      )}

      {activeRoom.id === "balcony" && (
        <section className={`dh-balcony-overlay ${mobileCardOpen ? "dh-mobile-open" : ""}`} aria-label="Contact">
          <span className="dh-card-kicker">06 / SUNSET BALCONY — CONTACT</span>
          <h2 className="dh-balcony-title">LET&apos;S BUILD SOMETHING AMAZING TOGETHER.</h2>
          <div className="dh-balcony-links">
            <a href={PERSONAL.emailHref} className="dh-btn-ghost">
              <Mail size={15} /> {PERSONAL.email}
            </a>
            <a href={PERSONAL.github} target="_blank" rel="noopener noreferrer" className="dh-btn-ghost">
              <GitHubIconSm /> GitHub
            </a>
            <a href={PERSONAL.linkedin} target="_blank" rel="noopener noreferrer" className="dh-btn-ghost">
              <LinkedInIconSm /> LinkedIn
            </a>
          </div>
          <div className="dh-card-actions">
            <button type="button" className="dh-btn-primary" onClick={onOpenContact}>
              Send a Message
            </button>
            <button type="button" className="dh-btn-ghost" onClick={() => handleJump(ROOMS[0])}>
              <ArrowUp size={15} /> Back to Front
            </button>
          </div>
        </section>
      )}

      {/* ── BOTTOM COMPACT ROOM INDICATOR & BACK TO TOP ── */}
      <div className="dh-bottom-bar">
        {activeRoom.id !== "exterior" || progress >= 0.08 ? (
          <div className="dh-room-readout">
            <span className="dh-pill-num">{activeRoom.index}</span>
            <span>{activeRoom.label}</span>
            <span className="dh-readout-sep">/</span>
            <span className="dh-readout-sub">{activeRoom.subtitle}</span>
          </div>
        ) : (
          <div />
        )}

        {progress > 0.14 && (
          <button
            type="button"
            className="dh-icon-btn dh-top-btn"
            onClick={() => handleJump(ROOMS[0])}
            aria-label="Back to front exterior"
            title="Back to top"
          >
            <ArrowUp size={16} />
          </button>
        )}
      </div>
    </div>
  );
}

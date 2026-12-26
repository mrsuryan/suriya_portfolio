import React from "react";
import { PERSONAL } from "../../data/portfolioData";

/**
 * Minimal architectural loading screen shown while the 3D house initializes.
 * Always provides an immediate Skip 3D / Classic View button.
 */
export default function HomeLoader({ visible, onSkip }) {
  if (!visible) return null;

  return (
    <div className="dh-loader" role="status" aria-live="polite" aria-label="Loading Suriya's Digital Home">
      <div className="dh-loader-inner">
        <span className="dh-loader-kicker">ARCHITECTURAL 3D PORTFOLIO</span>
        <h1 className="dh-loader-title">{PERSONAL.shortName}</h1>
        <p className="dh-loader-sub">Preparing Digital Home...</p>

        <div className="dh-loader-bar" aria-hidden="true">
          <div className="dh-loader-fill" />
        </div>

        <button type="button" className="dh-btn-ghost dh-loader-skip" onClick={onSkip}>
          Skip 3D &amp; Open Classic Portfolio
        </button>
      </div>
    </div>
  );
}

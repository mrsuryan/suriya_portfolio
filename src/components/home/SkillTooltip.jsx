import React from "react";
import { X } from "lucide-react";

/**
 * Accessible floating skill description popover when hovering/clicking any skill.
 */
export default function SkillTooltip({ skill, onClose }) {
  if (!skill) return null;

  return (
    <div className="dh-skill-popover" role="dialog" aria-label={`${skill.name} details`}>
      <div className="dh-skill-popover-top">
        <span className="dh-skill-popover-group" style={{ color: skill.accent }}>
          {skill.group}
        </span>
        <button
          type="button"
          className="dh-icon-btn dh-icon-sm"
          onClick={onClose}
          aria-label="Close skill description"
        >
          <X size={14} />
        </button>
      </div>
      <h3 className="dh-skill-popover-name">{skill.name}</h3>
      <p className="dh-skill-popover-desc">{skill.description}</p>
    </div>
  );
}

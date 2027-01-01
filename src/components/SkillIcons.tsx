import React from "react";
import type { SkillId } from "../types/chat";

interface SkillIconProps {
  skillId: SkillId;
  size?: number;
  className?: string;
}

const EXTRACTED_ICON_PATHS: Partial<Record<SkillId, string>> = {
  deep_research: "/assets/skills/deep_research.png",
  academic_research: "/assets/skills/academic_research.png",
  code_generator: "/assets/skills/code_generator.png",
  visual_studio: "/assets/skills/visual_studio.png",
};

/**
 * Renders the exact geometric royal-blue/indigo emblems from the user's
 * reference artwork, paired with a matching Rosetta emblem inspired by
 * ancient Egyptian writing: a sleek royal cartouche/tablet etched with an
 * angled scribe's reed pen and delicate carved script lines.
 */
export const SkillIcon: React.FC<SkillIconProps> = ({
  skillId,
  size = 44,
  className = "",
}) => {
  const imgSrc = EXTRACTED_ICON_PATHS[skillId];
  if (imgSrc) {
    return (
      <img
        src={imgSrc}
        alt=""
        width={size}
        height={size}
        draggable={false}
        aria-hidden="true"
        className={`shrink-0 object-contain select-none ${className}`}
      />
    );
  }

  // ancient_translator (Rosetta) — Ancient writing emblem (scroll/papyrus sheet + carved hieroglyph lines + scribe stylus)
  const uid = "athary-skill-rosetta";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient
          id={`${uid}-g`}
          x1="12"
          y1="12"
          x2="86"
          y2="88"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#1f1d4f" />
          <stop offset="52%" stopColor="#2a298c" />
          <stop offset="100%" stopColor="#3c3ee0" />
        </linearGradient>
        <mask id={`${uid}-cut`}>
          <rect width="100" height="100" fill="white" />
          {/* Carved ancient script strokes inside the papyrus sheet */}
          {/* Top-left mini reed/ankh-like glyph */}
          <path
            d="M31 28C31 24.5 34.5 22 38 22C41.5 22 45 24.5 45 28C45 31.5 41.5 34 38 34C34.5 34 31 31.5 31 28Z"
            fill="black"
          />
          <rect x="35.8" y="32" width="4.4" height="11" rx="2.2" fill="black" />
          <rect x="31" y="35.5" width="14" height="4" rx="2" fill="black" />
          {/* Horizontal carved hieroglyphic/script lines */}
          <rect x="27" y="51" width="29" height="4.8" rx="2.4" fill="black" />
          <rect x="27" y="61" width="21" height="4.8" rx="2.4" fill="black" />
          <rect x="27" y="71" width="32" height="4.8" rx="2.4" fill="black" />
          {/* Crisp diagonal white gap separating the reed stylus from the tablet */}
          <path
            d="M53 56L84 18L92 26L61 64L49 67L53 56Z"
            fill="black"
          />
        </mask>
      </defs>

      {/* Rounded ancient papyrus tablet / stele sheet */}
      <rect
        x="14"
        y="11"
        width="58"
        height="78"
        rx="16"
        fill={`url(#${uid}-g)`}
        mask={`url(#${uid}-cut)`}
      />

      {/* Angled ancient reed pen / scribe stylus matching exact brand gradient */}
      <path
        d="M84.5 14.5C87.8 11.2 92.8 11.6 95.3 15.2C97.1 17.8 96.7 21.3 94.3 23.6L61.2 58.8L48.5 63.2C47.1 63.7 45.8 62.4 46.3 61L50.8 48.2L84.5 14.5Z"
        fill={`url(#${uid}-g)`}
      />
    </svg>
  );
};

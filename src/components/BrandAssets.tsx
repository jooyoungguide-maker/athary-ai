import React, { useState } from "react";
import {
  ATHARY_LOGO_URL,
  GOOGLE_LOGO_URL,
  USER_AVATAR_URL,
} from "../config/assets";

interface AtharyEmblemProps {
  variant?: "badge" | "hero";
  size?: number;
  className?: string;
}

/**
 * Renders the Athary AI Pharaonic Nemes emblem.
 * Uses `ATHARY_LOGO_URL` from `src/config/assets.ts` if provided,
 * otherwise falls back to the crisp built-in vector emblem.
 */
export const AtharyEmblem: React.FC<AtharyEmblemProps> = ({
  variant = "badge",
  size = 44,
  className = "",
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (ATHARY_LOGO_URL && !imgFailed) {
    return (
      <img
        src={ATHARY_LOGO_URL}
        alt="Athary AI Emblem"
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        style={{ width: size, height: size }}
        className={`object-cover ${
          variant === "badge" ? "rounded-full" : "rounded-2xl"
        } ${className}`}
      />
    );
  }

  if (variant === "badge") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Athary AI Logo"
        className={`shrink-0 ${className}`}
      >
        <defs>
          <clipPath id="athary-badge-clip">
            <circle cx="50" cy="50" r="47" />
          </clipPath>
        </defs>
        <circle cx="50" cy="50" r="47" fill="#1800AA" />
        <g clipPath="url(#athary-badge-clip)">
          {/* Golden headband */}
          <rect x="0" y="25" width="100" height="5" fill="#FEDC59" />
          {/* Golden uraeus diamond jewel */}
          <path
            d="M52 10C55 13.5 59.5 16.5 59.5 20.5C59.5 24 55.5 26.5 52 28C48.5 26.5 44.5 24 44.5 20.5C44.5 16.5 49 13.5 52 10Z"
            fill="#FEDC59"
          />

          {/* Left side golden stripes + subtle dark slits */}
          <rect x="-2" y="39" width="27" height="4.8" rx="2.4" fill="#FEDC59" />
          <rect x="-2" y="45.2" width="22" height="2.4" rx="1.2" fill="#0A005E" />
          <rect x="-2" y="51" width="25" height="4.8" rx="2.4" fill="#FEDC59" />
          <rect x="-2" y="57.2" width="22" height="2.4" rx="1.2" fill="#0A005E" />
          <rect x="-2" y="63" width="24" height="4.8" rx="2.4" fill="#FEDC59" />

          {/* Right side golden stripes + subtle dark slits */}
          <rect x="75" y="39" width="27" height="4.8" rx="2.4" fill="#FEDC59" />
          <rect x="80" y="45.2" width="22" height="2.4" rx="1.2" fill="#0A005E" />
          <rect x="77" y="51" width="25" height="4.8" rx="2.4" fill="#FEDC59" />
          <rect x="80" y="57.2" width="22" height="2.4" rx="1.2" fill="#0A005E" />
          <rect x="78" y="63" width="24" height="4.8" rx="2.4" fill="#FEDC59" />

          {/* Twin golden pill eyes */}
          <rect x="30" y="35" width="22" height="41" rx="11" fill="#FEDC59" />
          <rect x="55" y="35" width="22" height="41" rx="11" fill="#FEDC59" />
        </g>
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 380 345"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Athary AI Pharaonic Emblem"
      className={`shrink-0 ${className}`}
    >
      {/* Top rounded Nemes crown */}
      <path
        d="M78 42C78 20 92 10 114 10H267C289 10 303 20 303 42V82H78V42Z"
        fill="#1800AA"
      />

      {/* Golden headband */}
      <rect x="78" y="82" width="225" height="11" rx="4" fill="#FEDC59" />

      {/* Golden uraeus diamond jewel */}
      <path
        d="M202.5 46C209 53 219 60 219 69C219 77 210 83 202.5 87C195 83 186 77 186 69C186 60 196 53 202.5 46Z"
        fill="#FEDC59"
      />

      {/* Upper brow bar below headband */}
      <rect x="72" y="96" width="238" height="25" rx="12.5" fill="#1800AA" />

      {/* Central blue face pillar & cheeks */}
      <rect x="116" y="108" width="178" height="128" rx="18" fill="#1800AA" />

      {/* Rounded blue chin base */}
      <path
        d="M78 223H302C302 251 274 272 232 272H149C107 272 78 251 78 223Z"
        fill="#1800AA"
      />

      {/* Stepped horizontal blue wing bars (left & right) */}
      <rect x="46" y="136" width="96" height="15" rx="7.5" fill="#1800AA" />
      <rect x="288" y="136" width="46" height="15" rx="7.5" fill="#1800AA" />

      <rect x="28" y="166" width="114" height="15" rx="7.5" fill="#1800AA" />
      <rect x="288" y="166" width="66" height="15" rx="7.5" fill="#1800AA" />

      <rect x="13" y="196" width="132" height="15" rx="7.5" fill="#1800AA" />
      <rect x="285" y="196" width="83" height="15" rx="7.5" fill="#1800AA" />

      {/* 4 golden horizontal stripes on left wing */}
      <rect x="53" y="122" width="68" height="10" rx="5" fill="#FEDC59" />
      <rect x="37" y="152" width="73" height="10" rx="5" fill="#FEDC59" />
      <rect x="19" y="182" width="80" height="10" rx="5" fill="#FEDC59" />
      <rect x="12" y="212" width="80" height="10" rx="5" fill="#FEDC59" />

      {/* 4 golden horizontal stripes on right wing */}
      <rect x="288" y="122" width="38" height="10" rx="5" fill="#FEDC59" />
      <rect x="289" y="152" width="55" height="10" rx="5" fill="#FEDC59" />
      <rect x="290" y="182" width="72" height="10" rx="5" fill="#FEDC59" />
      <rect x="290" y="212" width="78" height="10" rx="5" fill="#FEDC59" />

      {/* Twin large golden oval eyes */}
      <rect x="147" y="109" width="64" height="105" rx="32" fill="#FEDC59" />
      <rect x="222" y="109" width="64" height="105" rx="32" fill="#FEDC59" />

      {/* Small floating royal blue chin circle */}
      <circle cx="190.5" cy="311" r="25" fill="#1800AA" />
    </svg>
  );
};

interface UserAvatarProps {
  name?: string;
  avatarUrl?: string;
  size?: number;
  className?: string;
}

/**
 * Circular user avatar badge.
 * Uses user's uploaded avatar -> `USER_AVATAR_URL` -> crisp initial ("Y") in blue circle.
 */
export const UserAvatar: React.FC<UserAvatarProps> = ({
  name = "Youssef ahmed",
  avatarUrl,
  size = 44,
  className = "",
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const resolvedSrc = avatarUrl || USER_AVATAR_URL;
  const initial = (name.trim()[0] || "Y").toUpperCase();

  if (resolvedSrc && !imgFailed) {
    return (
      <img
        src={resolvedSrc}
        alt={name}
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        style={{ width: size, height: size }}
        className={`rounded-full object-cover ring-1 ring-white/15 shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      style={{
        width: size,
        height: size,
        fontSize: Math.max(15, Math.round(size * 0.44)),
      }}
      className={`rounded-full bg-[#1600cc] text-white font-semibold flex items-center justify-center select-none shrink-0 ring-1 ring-white/15 ${className}`}
    >
      {initial}
    </div>
  );
};

interface GoogleLogoProps {
  size?: number;
  className?: string;
}

/**
 * Official multicolor Google logo slot for the "Sign in with Google" button.
 * Uses `GOOGLE_LOGO_URL` from `src/config/assets.ts` if provided,
 * otherwise renders the official 4-color Google SVG mark.
 */
export const GoogleLogo: React.FC<GoogleLogoProps> = ({
  size = 24,
  className = "",
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (GOOGLE_LOGO_URL && !imgFailed) {
    return (
      <img
        src={GOOGLE_LOGO_URL}
        alt="Google"
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        style={{ width: size, height: size }}
        className={`object-contain shrink-0 ${className}`}
      />
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  );
};

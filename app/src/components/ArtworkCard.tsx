import React from "react";

export type ArtMotif =
  | "horizon"
  | "monolith"
  | "aurora"
  | "neon"
  | "ember"
  | "eclipse"
  | "prism"
  | "storm"
  | "arcade"
  | "velvet"
  | "noir"
  | "glacier";


interface CinematicArtProps {
  palette: [string, string, string];
  motif: ArtMotif;
  title?: string;
  alt?: string;
  variant?: "hero" | "landscape" | "portrait" | "genre" | "collection";
  className?: string;
  showTitle?: boolean;
  asBackground?: boolean;
  asImg?: boolean;
}

function buildArtDataUri(palette: [string, string, string], motif: ArtMotif): string {
  const [deep, mid, accent] = palette;

  let layer = "";
  switch (motif) {
    case "horizon":
      layer =
        `<ellipse cx="200" cy="148" rx="184" ry="68" fill="url(#g)" opacity="0.92"/>` +
        `<circle cx="200" cy="108" r="56" fill="${accent}" opacity="0.22"/>` +
        `<circle cx="200" cy="108" r="32" fill="${accent}" opacity="0.54"/>` +
        `<path d="M0 192 Q100 138 210 164 T400 146 L400 240 L0 240 Z" fill="${deep}" opacity="0.72"/>` +
        `<polygon points="0,240 85,152 175,190 278,136 400,240" fill="${deep}" opacity="0.56"/>`;
      break;
    case "monolith":
      layer =
        `<rect x="176" y="24" width="48" height="190" rx="3" fill="url(#b)" opacity="0.86"/>` +
        `<line x1="200" y1="0" x2="200" y2="240" stroke="${accent}" stroke-width="2.5" opacity="0.45"/>` +
        `<polygon points="100,220 200,24 300,220" fill="none" stroke="${accent}" stroke-width="1.2" opacity="0.26"/>` +
        `<ellipse cx="200" cy="182" rx="150" ry="30" fill="${accent}" opacity="0.28"/>` +
        `<path d="M0 240 L120 155 L200 195 L280 150 L400 240 Z" fill="${deep}" opacity="0.62"/>`;
      break;
    case "aurora":
      layer =
        `<path d="M-10 145 C80 35 180 175 290 65 C350 18 400 95 430 42 L430 240 L-10 240 Z" fill="url(#g)" opacity="0.58"/>` +
        `<path d="M-20 162 C90 78 210 192 340 90 C380 58 410 112 440 72" fill="none" stroke="${accent}" stroke-width="22" opacity="0.2" stroke-linecap="round"/>` +
        `<circle cx="290" cy="64" r="3.5" fill="#fff" opacity="0.55"/>` +
        `<circle cx="96" cy="52" r="2.2" fill="#fff" opacity="0.45"/>` +
        `<circle cx="248" cy="40" r="1.8" fill="#fff" opacity="0.5"/>`;
      break;
    case "neon":
      layer =
        `<ellipse cx="128" cy="84" rx="144" ry="72" fill="${accent}" opacity="0.34"/>` +
        `<ellipse cx="296" cy="164" rx="136" ry="68" fill="${mid}" opacity="0.72"/>` +
        `<line x1="0" y1="188" x2="400" y2="122" stroke="${accent}" stroke-width="2" opacity="0.42"/>` +
        `<line x1="58" y1="240" x2="352" y2="0" stroke="${accent}" stroke-width="1.2" opacity="0.26"/>` +
        `<rect x="256" y="42" width="56" height="160" rx="2" fill="${deep}" opacity="0.48"/>` +
        `<rect x="78" y="68" width="42" height="136" rx="2" fill="${deep}" opacity="0.4"/>`;
      break;
    case "ember":
      layer =
        `<ellipse cx="248" cy="115" rx="176" ry="92" fill="url(#g)" opacity="0.9"/>` +
        `<circle cx="112" cy="72" r="3.5" fill="${accent}" opacity="0.8"/>` +
        `<circle cx="280" cy="58" r="4.5" fill="${accent}" opacity="0.7"/>` +
        `<circle cx="192" cy="154" r="3" fill="${accent}" opacity="0.85"/>` +
        `<circle cx="312" cy="140" r="2.2" fill="#fff" opacity="0.55"/>` +
        `<circle cx="248" cy="102" r="42" fill="none" stroke="${accent}" stroke-width="1.6" opacity="0.32"/>` +
        `<circle cx="248" cy="102" r="66" fill="none" stroke="${accent}" stroke-width="0.9" opacity="0.2"/>`;
      break;
    case "eclipse":
      layer =
        `<circle cx="208" cy="106" r="76" fill="${accent}" opacity="0.26"/>` +
        `<circle cx="208" cy="106" r="52" fill="${accent}" opacity="0.48"/>` +
        `<circle cx="208" cy="106" r="44" fill="${deep}"/>` +
        `<ellipse cx="208" cy="106" rx="126" ry="20" fill="${accent}" opacity="0.16"/>`;
      break;
    case "prism":
      layer =
        `<polygon points="110,16 270,224 -30,224" fill="${accent}" opacity="0.16"/>` +
        `<polygon points="245,8 425,228 115,228" fill="${mid}" opacity="0.48"/>` +
        `<circle cx="272" cy="82" r="46" fill="none" stroke="${accent}" stroke-width="1.8" opacity="0.4"/>` +
        `<line x1="0" y1="164" x2="400" y2="66" stroke="#ffffff" stroke-width="1.2" opacity="0.18"/>`;
      break;
    case "storm":
      layer =
        `<ellipse cx="200" cy="46" rx="230" ry="76" fill="${mid}" opacity="0.72"/>` +
        `<path d="M210 0 L188 86 L216 92 L172 204" fill="none" stroke="${accent}" stroke-width="3" opacity="0.5" stroke-linejoin="round"/>` +
        `<ellipse cx="200" cy="212" rx="240" ry="44" fill="${deep}" opacity="0.78"/>`;
      break;
    case "arcade":
      layer =
        `<rect x="0" y="132" width="400" height="108" fill="${mid}" opacity="0.38"/>` +
        `<circle cx="200" cy="116" r="64" fill="url(#g)" opacity="0.78"/>` +
        `<circle cx="104" cy="76" r="18" fill="${accent}" opacity="0.28"/>` +
        `<circle cx="304" cy="86" r="24" fill="${accent}" opacity="0.22"/>` +
        `<line x1="0" y1="162" x2="400" y2="162" stroke="${accent}" stroke-width="1.4" opacity="0.35"/>` +
        `<line x1="0" y1="194" x2="400" y2="194" stroke="${accent}" stroke-width="1" opacity="0.22"/>`;
      break;
    case "velvet":
      layer =
        `<ellipse cx="122" cy="100" rx="160" ry="110" fill="${accent}" opacity="0.28"/>` +
        `<ellipse cx="300" cy="150" rx="152" ry="100" fill="${mid}" opacity="0.62"/>` +
        `<circle cx="220" cy="92" r="44" fill="${accent}" opacity="0.18"/>`;
      break;
    case "noir":
      layer =
        `<g transform="skewX(-18)">` +
        `<rect x="235" y="0" width="34" height="240" fill="${accent}" opacity="0.11"/>` +
        `<rect x="288" y="0" width="16" height="240" fill="#ffffff" opacity="0.09"/>` +
        `<rect x="148" y="0" width="48" height="240" fill="${mid}" opacity="0.38"/>` +
        `</g>` +
        `<ellipse cx="256" cy="92" rx="112" ry="90" fill="${accent}" opacity="0.24"/>`;
      break;
    case "glacier":
    default:
      layer =
        `<polygon points="0,240 112,88 214,176 322,68 420,240" fill="${mid}" opacity="0.64"/>` +
        `<ellipse cx="242" cy="76" rx="168" ry="62" fill="${accent}" opacity="0.24"/>` +
        `<circle cx="118" cy="68" r="28" fill="#ffffff" opacity="0.09"/>`;
      break;
  }

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice">` +
    `<defs>` +
    `<radialGradient id="bg" cx="72%" cy="24%" r="92%">` +
    `<stop offset="0%" stop-color="${mid}"/>` +
    `<stop offset="68%" stop-color="${deep}"/>` +
    `<stop offset="100%" stop-color="#090909"/>` +
    `</radialGradient>` +
    `<radialGradient id="g" cx="50%" cy="50%" r="55%">` +
    `<stop offset="0%" stop-color="${accent}" stop-opacity="0.68"/>` +
    `<stop offset="55%" stop-color="${mid}" stop-opacity="0.28"/>` +
    `<stop offset="100%" stop-color="${deep}" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<linearGradient id="b" x1="0%" y1="0%" x2="0%" y2="100%">` +
    `<stop offset="0%" stop-color="${accent}" stop-opacity="0.72"/>` +
    `<stop offset="55%" stop-color="${mid}" stop-opacity="0.4"/>` +
    `<stop offset="100%" stop-color="${deep}" stop-opacity="0"/>` +
    `</linearGradient>` +
    `</defs>` +
    `<rect width="400" height="240" fill="url(#bg)"/>` +
    layer +
    `</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function buildCastDataUri(accent: string, tone: string, initials: string): string {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 200">` +
    `<defs><radialGradient id="p" cx="50%" cy="28%" r="72%">` +
    `<stop offset="0%" stop-color="${accent}"/>` +
    `<stop offset="65%" stop-color="${tone}"/>` +
    `<stop offset="100%" stop-color="#121214"/>` +
    `</radialGradient></defs>` +
    `<rect width="150" height="200" fill="url(#p)"/>` +
    `<circle cx="75" cy="70" r="44" fill="#ffffff" fill-opacity="0.06"/>` +
    `<circle cx="75" cy="76" r="28" fill="#0d0d10" fill-opacity="0.45"/>` +
    `<path d="M22 200 C24 148, 46 122, 75 122 C104 122, 126 148, 128 200 Z" fill="#0d0d10" fill-opacity="0.48"/>` +
    `<text x="75" y="83" text-anchor="middle" fill="#ffffff" fill-opacity="0.82" font-family="Inter, sans-serif" font-size="18" font-weight="700" letter-spacing="1">${initials}</text>` +
    `</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * Renders crisp, layered procedural artwork as real semantic <img> elements backed
 * by inline SVG data URIs (zero external requests, crisp at every DPI).
 */
export function CinematicArt({
  palette,
  motif,
  title,
  alt,
  variant = "landscape",
  className = "",
  showTitle = false,
  asBackground = false,
  asImg = false,
}: CinematicArtProps) {
  const src = buildArtDataUri(palette, motif);
  const label = alt ?? (title ? `${title} artwork` : "");

  if (asImg) {
    return (
      <img
        src={src}
        alt={label}
        decoding="async"
        className={className || "h-full w-full object-cover block"}
      />
    );
  }

  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      style={{
        backgroundColor: palette[0],
        backgroundImage: asBackground ? `url("${src}")` : undefined,
        backgroundSize: asBackground ? "cover" : undefined,
      }}
      role={asBackground ? "img" : undefined}
      aria-label={asBackground ? label : undefined}
    >
      {!asBackground && (
      <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={label}
        decoding="async"
        className="h-full w-full object-cover block"
      />
      </>
      )}

      {/* Subtle cinematic vignette & light sheen */}
      {variant !== "hero" && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0) 32%, rgba(0,0,0,0.56) 100%)",
          }}
        />
      )}

      {/* Stylized poster/still title watermark with safe wrapping on narrow mobile portrait cards */}
      {showTitle && title && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col justify-end p-2.5 sm:p-3 md:p-3.5">
          <div
            className="line-clamp-2 break-words font-bold text-white/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]"
            style={{
              fontSize: variant === "portrait" ? "11.5px" : "13.5px",
              lineHeight: 1.18,
              textTransform: variant === "portrait" ? "uppercase" : "none",
              letterSpacing: variant === "portrait" ? "0.03em" : "-0.01em",
            }}
          >
            {title}
          </div>
        </div>
      )}
    </div>
  );
}

interface CastAvatarProps {
  name: string;
  accent: string;
  tone: string;
  initials: string;
}

export function CastPortrait({ name, accent, tone, initials }: CastAvatarProps) {
  return (
    <div className="relative h-full w-full overflow-hidden" style={{ backgroundColor: tone }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={buildCastDataUri(accent, tone, initials)}
        alt={name}
        decoding="async"
        className="h-full w-full object-cover block"
      />
    </div>
  );
}

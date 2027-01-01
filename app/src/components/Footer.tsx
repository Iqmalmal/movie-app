import React from "react";
import Link from "next/link";

const FOOTER_LINKS = [
  { label: "Get help", href: "/#help" },
  { label: "Terms", href: "/#terms" },
  { label: "Privacy", href: "/#privacy" },
  { label: "DMCA", href: "/#dmca" },
  { label: "API", href: "/browse/movie/" },
];

export function Footer() {
  return (
    <footer className="border-t border-white/[0.06]">
      <div className="layout-container gutter-x pt-8 pb-[calc(env(safe-area-inset-bottom)+112px)] md:pt-10 md:pb-10">
        <nav
          aria-label="Footer"
          className="flex flex-wrap gap-x-6 gap-y-3 text-[13px] text-[#b3b3b3]"
        >
          {FOOTER_LINKS.map((link) => (
            <Link prefetch={false}
              key={link.label}
              href={link.href}
              className="transition-colors hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <p className="mt-6 max-w-[672px] text-[12px] leading-relaxed text-[#8c8c8c]">
          Movy does not host, upload, or store any files. Titles shown here are indexed automatically from public sources and third-party services. The media stays on those platforms — we only provide links.
        </p>
        <p className="mt-4 text-[12px] tabular-nums text-[#8c8c8c]">© 2026 Movy · v0.3.0</p>
      </div>
    </footer>
  );
}

import React from "react";

interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = "h-8 w-auto lg:h-9" }: BrandLogoProps) {
  return (
    <svg
      viewBox="0 0 118 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="movy"
    >
      <path
        d="M6 26.4V10.1h5.2v2.5c1.2-2 3.2-3.1 5.8-3.1 2.4 0 4.2 1 5.3 2.9 1.3-2 3.4-2.9 6-2.9 4.3 0 6.8 2.8 6.8 7.6v9.3h-5.3v-8.6c0-2.4-1.1-3.8-3.1-3.8-2.2 0-3.6 1.6-3.6 4.2v8.2h-5.3v-8.6c0-2.4-1.1-3.8-3.1-3.8-2.2 0-3.6 1.6-3.6 4.2v8.2H6Z"
        fill="#FFFFFF"
      />
      <circle cx="52.2" cy="18.2" r="10.4" fill="#E50914" />
      <path d="M49.4 13.6 58.2 18.2 49.4 22.8V13.6Z" fill="#FFFFFF" />
      <path
        d="M66.2 10.1h5.5l4.2 11.1 4.2-11.1h5.5L78.8 26.4h-5.8L66.2 10.1Z"
        fill="#FFFFFF"
      />
      <path
        d="M88.4 10.1h5.4l4.6 10.4 4.6-10.4h5.4L98.8 28.8c-1.3 3.1-3.3 4.6-6.5 4.6h-3.1v-4.3h2.2c1.4 0 2.2-.6 2.8-2.1l.4-1-7.2-16Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

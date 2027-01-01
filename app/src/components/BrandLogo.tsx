import React from "react";

interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = "h-8 w-auto lg:h-9" }: BrandLogoProps) {
  return (
    <img
      src="/logo.png?v=2"
      alt="Mal-VHS"
      className={`${className} object-contain object-left`}
    />
  );
}

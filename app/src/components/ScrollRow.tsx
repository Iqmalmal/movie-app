"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ScrollRowProps {
  children: React.ReactNode;
  className?: string;
  trackClassName?: string;
  markScrollRow?: boolean;
  cluster?: boolean;
}

export function ScrollRow({
  children,
  className = "",
  trackClassName = "gap-2.5 md:gap-3",
  markScrollRow = false,
  cluster = false,
}: ScrollRowProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const checkScroll = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, [checkScroll, children]);

  const scrollByDir = (dir: -1 | 1) => {
    const el = ref.current;
    if (!el) return;
    const distance = Math.max(el.clientWidth * 0.82, 280);
    el.scrollBy({ left: dir * distance, behavior: "smooth" });
  };

  return (
    <div className={`group/row relative ${className}`}>
      {/* Left Arrow */}
      {canPrev && (
        <button
          type="button"
          onClick={() => scrollByDir(-1)}
          aria-label="Scroll left"
          className="hidden md:flex absolute left-2 top-1/2 -translate-y-1/2 z-20 h-11 w-11 items-center justify-center rounded-full bg-[#0f0f0fcc] text-white opacity-0 group-hover/row:opacity-100 transition-opacity duration-200 border border-white/15 backdrop-blur-md hover:bg-[#1f1f1f] cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      )}

      {/* Scroll track */}
      <div
        ref={ref}
        onScroll={checkScroll}
        role="group"
        data-scroll-row={markScrollRow ? "true" : undefined}
        tabIndex={0}
        className={`flex overflow-x-auto no-scrollbar scroll-smooth pb-1 ${trackClassName}`}
        style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}
      >
        {cluster ? (
          <div className={`flex ${trackClassName}`}>{children}</div>
        ) : (
          children
        )}
      </div>

      {/* Right Arrow */}
      {canNext && (
        <button
          type="button"
          onClick={() => scrollByDir(1)}
          aria-label="Scroll right"
          className="hidden md:flex absolute right-2 top-1/2 -translate-y-1/2 z-20 h-11 w-11 items-center justify-center rounded-full bg-[#0f0f0fcc] text-white opacity-0 group-hover/row:opacity-100 transition-opacity duration-200 border border-white/15 backdrop-blur-md hover:bg-[#1f1f1f] cursor-pointer"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}

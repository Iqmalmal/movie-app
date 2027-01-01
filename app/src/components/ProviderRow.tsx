"use client";

import React, { useState } from "react";
import { CATALOG, PROVIDERS, ProviderId, getMediaByTitles } from "@/data/catalog";
import { HOME_NETFLIX } from "@/data/originalCatalog";
import { ScrollRow } from "./ScrollRow";
import { MediaCard } from "./MediaCard";

export function ProviderRow() {
  const [selected, setSelected] = useState<ProviderId>("netflix");
  const provider = PROVIDERS.find((p) => p.id === selected) ?? PROVIDERS[0];

  const items = CATALOG.filter((m) => m.provider === selected && !m.compactOnly);
  const displayItems =
    selected === "netflix"
      ? getMediaByTitles(HOME_NETFLIX)
      : items.length >= 5
      ? items.slice(0, 9)
      : [...items, ...CATALOG.filter((m) => m.provider !== selected && !m.compactOnly)].slice(0, 9);

  return (
    <div className="mt-8 md:mt-10">
      <div
        className="mb-3.5 flex flex-col gap-3 md:mb-4 md:flex-row md:items-center md:justify-between"
        style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}
      >
        <h2 className="truncate text-[18px] font-semibold leading-tight tracking-[-0.015em] text-[#f2f2f2] md:text-[22px]">
          Only on {provider.name}
        </h2>

        {/* Provider pill toggles matching screenshot-1440 / 768 / 390 */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {PROVIDERS.map((p) => {
            const active = p.id === selected;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelected(p.id)}
                aria-pressed={active}
                aria-label={p.name}
                className={`flex h-9 min-w-[44px] shrink-0 items-center justify-center rounded-[10px] px-2.5 text-[12px] font-extrabold tracking-tight transition-all cursor-pointer md:h-11 md:min-w-[52px] ${
                  active
                    ? "ring-2 ring-white scale-[1.03] opacity-100"
                    : "opacity-65 hover:opacity-95 border border-white/[0.08]"
                }`}
                style={{
                  backgroundColor: p.badgeBg,
                  color: p.textColor,
                }}
              >
                {p.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      <ScrollRow markScrollRow cluster>
        {displayItems.map((item) => (
          <div key={item.id} className="w-[158px] shrink-0 md:w-[320px]">
            <MediaCard
              item={item}
              layout="adaptive"
              className="w-full"
            />
          </div>
        ))}
      </ScrollRow>
    </div>
  );
}

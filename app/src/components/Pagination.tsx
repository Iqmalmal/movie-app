"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const ROWS_PER_PAGE = 5;

function readPageParam() {
  const value = Number(new URLSearchParams(window.location.search).get("page") || "1");
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : 1;
}

export function useGridPagination() {
  const router = useRouter();
  const gridRef = useRef<HTMLDivElement>(null);
  const [gridNode, setGridNode] = useState<HTMLDivElement | null>(null);
  const [columns, setColumns] = useState(0);
  const [page, setPageState] = useState(1);
  const pageSize = columns > 0 ? columns * ROWS_PER_PAGE : 0;

  const setGridRef = useCallback((node: HTMLDivElement | null) => {
    gridRef.current = node;
    setGridNode(node);
  }, []);

  useEffect(() => {
    setPageState(readPageParam());
    const onPop = () => setPageState(readPageParam());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    const grid = gridNode;
    if (!grid) return;
    const measure = () => {
      const template = getComputedStyle(grid).gridTemplateColumns;
      const next = template && template !== "none" ? template.split(" ").filter(Boolean).length : 0;
      setColumns((current) => (current === next ? current : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(grid);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [gridNode]);

  const writePage = useCallback(
    (nextPage: number, scroll: boolean) => {
      const safePage = Math.max(1, Math.floor(nextPage));
      const params = new URLSearchParams(window.location.search);
      if (safePage <= 1) params.delete("page");
      else params.set("page", String(safePage));
      const query = params.toString();
      const path = window.location.pathname;
      router.push(query ? `${path}?${query}` : path, { scroll: false });
      setPageState(safePage);
      if (scroll) {
        requestAnimationFrame(() => {
          gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      }
    },
    [router]
  );

  const setPage = useCallback((nextPage: number) => writePage(nextPage, true), [writePage]);
  const resetPage = useCallback(() => {
    setPageState(1);
  }, []);

  return {
    gridRef: setGridRef,
    columns,
    page,
    pageSize,
    setPage,
    resetPage,
  };
}

function pageWindow(page: number, totalPages: number) {
  const pages = new Set<number>([1, totalPages, page - 1, page, page + 1]);
  return [...pages].filter((value) => value >= 1 && value <= totalPages).sort((a, b) => a - b);
}

export function Pagination({
  page,
  totalPages,
  total,
  shown,
  showCount = true,
  onPage,
}: {
  page: number;
  totalPages: number;
  total: number;
  shown: number;
  showCount?: boolean;
  onPage: (page: number) => void;
}) {
  if (totalPages <= 1 && total === 0) return null;
  const pages = pageWindow(page, totalPages);

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {showCount ? (
        <p className="text-[13px] text-[#8c8c8c]">
          Showing {shown} out of {total}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPage(page - 1)}
          disabled={page <= 1}
          className="rounded-full border border-white/10 px-3 py-1.5 text-[13px] text-white disabled:opacity-40"
        >
          Previous
        </button>
        {pages.map((value, index) => {
          const previous = pages[index - 1];
          return (
            <React.Fragment key={value}>
              {previous && value - previous > 1 ? <span className="px-1 text-[#8c8c8c]">…</span> : null}
              <button
                type="button"
                aria-current={value === page ? "page" : undefined}
                onClick={() => onPage(value)}
                className={`min-w-8 rounded-full px-2.5 py-1.5 text-[13px] ${
                  value === page ? "bg-[#c9fb00] font-semibold text-[#0f0f0f]" : "border border-white/10 text-white"
                }`}
              >
                {value}
              </button>
            </React.Fragment>
          );
        })}
        <button
          type="button"
          onClick={() => onPage(page + 1)}
          disabled={page >= totalPages}
          className="rounded-full border border-white/10 px-3 py-1.5 text-[13px] text-white disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}

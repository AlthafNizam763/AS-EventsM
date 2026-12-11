"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, MapPin, X, ZoomIn } from "lucide-react";
import type { GalleryItem } from "@/lib/types";

interface GalleryLightboxGridProps {
  items: GalleryItem[];
  showFilters?: boolean;
  limit?: number;
}

export function GalleryLightboxGrid({
  items,
  showFilters = true,
  limit,
}: GalleryLightboxGridProps) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.category)));
    return ["All", ...unique];
  }, [items]);

  const filtered = useMemo(() => {
    const base =
      activeCategory === "All"
        ? items
        : items.filter((i) => i.category === activeCategory);
    return typeof limit === "number" ? base.slice(0, limit) : base;
  }, [items, activeCategory, limit]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filtered.length
        );
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filtered.length) % filtered.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, filtered.length]);

  const activeItem =
    lightboxIndex !== null ? filtered[lightboxIndex] ?? null : null;

  return (
    <div>
      {showFilters && (
        <div className="mb-10 flex flex-wrap items-center justify-center gap-2.5">
          {categories.map((cat) => {
            const active = cat === activeCategory;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  setLightboxIndex(null);
                }}
                className={`border px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
                  active
                    ? "border-[#98845E] bg-[#4C5039] text-[#FAF7F2]"
                    : "border-[#98845E]/35 bg-white text-[#4C5039] hover:border-[#98845E] hover:bg-[#EFE8DF]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {filtered.map((item, idx) => (
            <motion.button
              key={item.id}
              type="button"
              layout
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.3 }}
              onClick={() => setLightboxIndex(idx)}
              className="group relative flex flex-col overflow-hidden border border-[#98845E]/35 bg-white text-left focus:outline-none focus:ring-2 focus:ring-[#98845E]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFE8DF]">
                <Image
                  src={item.imageUrl}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-[#23261A]/0 group-hover:bg-[#23261A]/30 transition-colors flex items-center justify-center">
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-2 border border-[#FAF7F2]/80 bg-[#23261A]/70 px-3.5 py-2 text-[11px] uppercase tracking-[0.18em] text-[#FAF7F2]">
                    <ZoomIn className="h-3.5 w-3.5" />
                    <span>View</span>
                  </span>
                </div>
                <span className="absolute left-3 top-3 border border-[#98845E]/70 bg-[#FAF7F2]/92 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4C5039]">
                  {item.category}
                </span>
              </div>
              <div className="p-5">
                <h3 className="font-serif text-xl font-medium text-[#23261A]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5A5E4B] line-clamp-2">
                  {item.description}
                </p>
                {item.location && (
                  <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[#98845E]">
                    <MapPin className="h-3 w-3" />
                    <span>{item.location}</span>
                  </p>
                )}
              </div>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activeItem && lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#23261A]/90 p-4 sm:p-6 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl border border-[#98845E]/60 bg-[#FAF7F2] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close lightbox"
                className="absolute right-3 top-3 z-10 border border-[#98845E]/60 bg-[#FAF7F2]/90 p-2 text-[#23261A] hover:bg-[#4C5039] hover:text-[#FAF7F2] transition-colors"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="relative aspect-[16/10] w-full bg-[#23261A]">
                <Image
                  src={activeItem.imageUrl}
                  alt={activeItem.title}
                  fill
                  sizes="100vw"
                  className="object-cover"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 border-t border-[#98845E]/30">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#98845E]">
                    {activeItem.category}
                    {activeItem.location ? ` • ${activeItem.location}` : ""}
                  </span>
                  <h3 className="mt-1 font-serif text-2xl font-medium text-[#23261A]">
                    {activeItem.title}
                  </h3>
                  {activeItem.description && (
                    <p className="mt-1 text-sm text-[#5A5E4B]">
                      {activeItem.description}
                    </p>
                  )}
                </div>

                {filtered.length > 1 && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex(
                          (lightboxIndex - 1 + filtered.length) %
                            filtered.length
                        )
                      }
                      aria-label="Previous image"
                      className="border border-[#98845E]/50 p-2.5 text-[#4C5039] hover:bg-[#4C5039] hover:text-[#FAF7F2] transition-colors"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <span className="px-2 text-xs font-mono text-[#5A5E4B]">
                      {lightboxIndex + 1} / {filtered.length}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex((lightboxIndex + 1) % filtered.length)
                      }
                      aria-label="Next image"
                      className="border border-[#98845E]/50 p-2.5 text-[#4C5039] hover:bg-[#4C5039] hover:text-[#FAF7F2] transition-colors"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Menu, UtensilsCrossed, X, CalendarCheck } from "lucide-react";
import { ASLogo } from "@/components/brand/ASLogo";
import { useMenuSelection } from "@/components/providers/MenuSelectionProvider";
import { BRAND, NAV_LINKS } from "@/lib/brand";

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuPath, setMobileMenuPath] = useState<string | null>(null);
  const { totalSelectedCount, suggestions } = useMenuSelection();

  const isAdminRoute = pathname?.startsWith("/admin");
  const mobileOpen = mobileMenuPath === pathname;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (isAdminRoute) return null;

  const isHomeTop = pathname === "/" && !scrolled;
  const totalMenuCount = totalSelectedCount + suggestions.length;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        isHomeTop
          ? "bg-gradient-to-b from-[#23261A]/85 via-[#23261A]/50 to-transparent text-[#FAF7F2]"
          : "bg-[#FAF7F2]/95 backdrop-blur-md text-[#23261A] border-b border-[#98845E]/30 shadow-xs"
      }`}
    >
      {/* Top thin contact bar on desktop */}
      <div
        className={`hidden lg:block border-b text-[11px] tracking-[0.15em] uppercase transition-colors ${
          isHomeTop
            ? "border-[#FAF7F2]/15 text-[#D6C5B5]"
            : "border-[#98845E]/20 text-[#5A5E4B] bg-[#EFE8DF]/70"
        }`}
      >
        <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-6 px-6 lg:px-8 py-1.5">
          <span className="whitespace-nowrap">
            {BRAND.location} • Proprietor: {BRAND.proprietor}
          </span>
          <div className="flex items-center gap-5 whitespace-nowrap">
            <a
              href={`tel:+91${BRAND.whatsappPrimary}`}
              className="hover:text-[#98845E] transition-colors"
            >
              WhatsApp &amp; Call: {BRAND.whatsappPrimary}
            </a>
            <span aria-hidden="true">•</span>
            <span>{BRAND.tagline}</span>
          </div>
        </div>
      </div>

      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex max-w-[1380px] items-center justify-between gap-4 xl:gap-8 px-4 sm:px-6 lg:px-8 py-3"
      >
        <Link href="/" className="shrink-0 focus:outline-none">
          <ASLogo variant={isHomeTop ? "light" : "dark"} />
        </Link>

        {/* Desktop Links */}
        <div className="hidden lg:flex items-center justify-center gap-4 xl:gap-6 2xl:gap-7">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative whitespace-nowrap shrink-0 text-[11px] xl:text-xs font-medium uppercase tracking-[0.09em] xl:tracking-[0.14em] transition-colors py-1.5 ${
                  active
                    ? isHomeTop
                      ? "text-[#D6C5B5]"
                      : "text-[#4C5039]"
                    : isHomeTop
                      ? "text-[#FAF7F2]/90 hover:text-[#D6C5B5]"
                      : "text-[#23261A]/80 hover:text-[#4C5039]"
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-active-underline"
                    className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] ${
                      isHomeTop ? "bg-[#D6C5B5]" : "bg-[#98845E]"
                    }`}
                  />
                )}
              </Link>
            );
          })}
        </div>

        {/* Right Actions */}
        <div className="hidden lg:flex items-center gap-2.5 xl:gap-3 shrink-0">
          <span
            aria-hidden="true"
            className={`hidden xl:block h-5 w-[1px] mr-1 ${
              isHomeTop ? "bg-[#D6C5B5]/30" : "bg-[#98845E]/35"
            }`}
          />

          <Link
            href="/menu"
            className={`inline-flex items-center gap-1.5 xl:gap-2 whitespace-nowrap shrink-0 border px-3 xl:px-3.5 py-2 text-[11px] xl:text-xs font-medium uppercase tracking-[0.1em] xl:tracking-[0.14em] transition-colors ${
              isHomeTop
                ? "border-[#D6C5B5]/50 text-[#FAF7F2] hover:bg-[#FAF7F2]/10"
                : "border-[#98845E]/50 text-[#4C5039] hover:bg-[#EFE8DF]"
            }`}
          >
            <UtensilsCrossed className="h-3.5 w-3.5 shrink-0" />
            <span>Menu</span>
            {totalMenuCount > 0 && (
              <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center bg-[#98845E] px-1.5 text-[10px] font-semibold text-[#FAF7F2]">
                {totalMenuCount}
              </span>
            )}
          </Link>

          <Link
            href="/booking"
            className="inline-flex items-center gap-1.5 xl:gap-2 whitespace-nowrap shrink-0 bg-[#4C5039] px-3.5 xl:px-5 py-2 text-[11px] xl:text-xs font-semibold uppercase tracking-[0.1em] xl:tracking-[0.15em] text-[#FAF7F2] border border-[#98845E] hover:bg-[#383B29] transition-colors"
          >
            <CalendarCheck className="h-3.5 w-3.5 shrink-0 text-[#D6C5B5]" />
            <span>Book Now</span>
          </Link>
        </div>

        {/* Tablet & Mobile Actions */}
        <div className="flex lg:hidden items-center gap-2 sm:gap-2.5 shrink-0">
          <Link
            href="/menu"
            aria-label="Selected Food Menu"
            className={`relative inline-flex items-center justify-center border p-2 ${
              isHomeTop
                ? "border-[#D6C5B5]/50 text-[#FAF7F2]"
                : "border-[#98845E]/50 text-[#4C5039]"
            }`}
          >
            <UtensilsCrossed className="h-4 w-4" />
            {totalMenuCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center bg-[#98845E] px-1 text-[10px] font-bold text-white">
                {totalMenuCount}
              </span>
            )}
          </Link>

          <Link
            href="/booking"
            className="hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap bg-[#4C5039] px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FAF7F2] border border-[#98845E]"
          >
            <CalendarCheck className="h-3.5 w-3.5 text-[#D6C5B5]" />
            <span>Book Now</span>
          </Link>

          <button
            type="button"
            onClick={() =>
              setMobileMenuPath((prev) =>
                prev === pathname ? null : pathname || "/"
              )
            }
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
            className={`inline-flex items-center justify-center border p-2 transition-colors ${
              isHomeTop
                ? "border-[#D6C5B5]/50 text-[#FAF7F2]"
                : "border-[#98845E]/50 text-[#4C5039]"
            }`}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </nav>

      {/* Tablet & Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="lg:hidden overflow-hidden bg-[#FAF7F2] text-[#23261A] border-b border-[#98845E]/40 shadow-lg"
          >
            <div className="flex flex-col px-6 py-5 space-y-1">
              {NAV_LINKS.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname?.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuPath(null)}
                    className={`border-b border-[#98845E]/15 py-3 text-sm uppercase tracking-[0.16em] ${
                      active
                        ? "font-semibold text-[#4C5039]"
                        : "text-[#23261A]/85"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <div className="pt-4 flex flex-col gap-3">
                <Link
                  href="/booking"
                  onClick={() => setMobileMenuPath(null)}
                  className="flex items-center justify-center gap-2 bg-[#4C5039] px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF7F2] border border-[#98845E]"
                >
                  <CalendarCheck className="h-4 w-4 text-[#D6C5B5]" />
                  <span>Book Your Event</span>
                </Link>
                <div className="text-center text-xs text-[#5A5E4B] pt-1">
                  {BRAND.location} • WhatsApp: {BRAND.whatsappPrimary}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

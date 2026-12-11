"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPin, Phone, MessageCircle, ShieldCheck } from "lucide-react";
import { ASLogo } from "@/components/brand/ASLogo";
import { BRAND, NAV_LINKS, buildTelHref, buildWhatsAppUrl } from "@/lib/brand";

export function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  const quickWaUrl = buildWhatsAppUrl(
    "Hello A.S Event Management! I would like to enquire about an upcoming event."
  );

  return (
    <footer className="bg-[#383B29] text-[#FAF7F2] border-t border-[#98845E]/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-5 space-y-5">
            <ASLogo variant="light" showTagline />
            <p className="max-w-md text-sm leading-relaxed text-[#D6C5B5]/90">
              Led by proprietor <strong className="text-[#FAF7F2] font-medium">{BRAND.proprietor}</strong> in{" "}
              {BRAND.location}, A.S Event Management curates refined weddings, engagements, corporate galas,
              stage architecture, and authentic Kerala & multi-cuisine catering.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={quickWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[#98845E] bg-[#4C5039] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F2] hover:bg-[#98845E] transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp {BRAND.whatsappPrimary}</span>
              </a>
              <Link
                href="/booking"
                className="inline-flex items-center gap-2 border border-[#D6C5B5]/40 px-4 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#D6C5B5] hover:border-[#D6C5B5] hover:text-[#FAF7F2] transition-colors"
              >
                <span>Plan an Event</span>
              </Link>
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D6C5B5]">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FAF7F2]/80">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-[#D6C5B5] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/booking"
                  className="text-[#D6C5B5] font-medium hover:underline"
                >
                  Book Your Event
                </Link>
              </li>
            </ul>
          </div>

          {/* Direct Contact */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D6C5B5]">
              Contact & Location
            </h3>
            <div className="space-y-3.5 text-sm text-[#FAF7F2]/85">
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 shrink-0 text-[#D6C5B5] mt-1" />
                <div>
                  <p className="font-medium text-[#FAF7F2]">{BRAND.name}</p>
                  <p className="text-[#D6C5B5]/85">{BRAND.location}</p>
                  <p className="text-xs text-[#D6C5B5]/70 mt-0.5">
                    Serving Kollam & celebrations across Kerala
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="h-4 w-4 shrink-0 text-[#D6C5B5] mt-1" />
                <div className="space-y-1">
                  {BRAND.phoneNumbers.map((num, idx) => (
                    <a
                      key={num}
                      href={buildTelHref(num)}
                      className="block hover:text-[#D6C5B5] transition-colors"
                    >
                      {num}{" "}
                      {idx === 0 && (
                        <span className="text-[11px] uppercase tracking-wider text-[#D6C5B5]/75">
                          (Primary / WhatsApp)
                        </span>
                      )}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom hairline */}
        <div className="mt-14 pt-6 border-t border-[#98845E]/25 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#D6C5B5]/75">
          <p>
            © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <span>{BRAND.tagline}</span>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-[#D6C5B5]/70 hover:text-[#FAF7F2] transition-colors"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

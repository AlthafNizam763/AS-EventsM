"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { CalendarCheck, MessageCircle, Phone } from "lucide-react";
import { BRAND, buildTelHref, buildWhatsAppUrl } from "@/lib/brand";

export function FloatingActions() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  const waHref = buildWhatsAppUrl(
    "Hello A.S Event Management! I would like to enquire about booking an event."
  );

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-2.5">
      <motion.a
        href={buildTelHref(BRAND.whatsappPrimary)}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        aria-label={`Call ${BRAND.name} at ${BRAND.whatsappPrimary}`}
        className="inline-flex items-center gap-2 border border-[#98845E]/70 bg-[#FAF7F2] px-3.5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#4C5039] shadow-md hover:bg-[#EFE8DF] transition-colors"
      >
        <Phone className="h-3.5 w-3.5 text-[#98845E]" />
        <span className="hidden sm:inline">Call Now</span>
      </motion.a>

      {pathname !== "/booking" && (
        <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
          <Link
            href="/booking"
            className="inline-flex items-center gap-2 border border-[#98845E] bg-[#4C5039] px-3.5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF7F2] shadow-md hover:bg-[#383B29] transition-colors"
          >
            <CalendarCheck className="h-3.5 w-3.5 text-[#D6C5B5]" />
            <span className="hidden sm:inline">Book Event</span>
          </Link>
        </motion.div>
      )}

      <motion.a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        aria-label="Chat on WhatsApp"
        className="inline-flex items-center gap-2.5 border border-[#D6C5B5]/60 bg-[#256D46] px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-lg hover:bg-[#1E5939] transition-colors"
      >
        <MessageCircle className="h-4 w-4" />
        <span>WhatsApp</span>
      </motion.a>
    </div>
  );
}

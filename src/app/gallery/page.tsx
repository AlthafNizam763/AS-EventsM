import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getGalleryItems } from "@/lib/db";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { GsapReveal } from "@/components/animations/GsapReveal";
import { GalleryLightboxGrid } from "@/components/gallery/GalleryLightboxGrid";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Event Gallery",
  description:
    "Explore wedding stages, engagement setups, corporate banquets, and luxury catering arrangements by A.S Event Management.",
};

export default function GalleryPage() {
  const gallery = getGalleryItems();

  return (
    <div className="pt-28 sm:pt-36 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <GsapReveal>
          <SectionHeading
            eyebrow="Portfolio Gallery"
            title="Curated Moments &amp; Stage Presentations"
            subtitle="Filter by occasion category and select any photograph to inspect details in full screen."
          />
        </GsapReveal>

        <div className="mt-12">
          <GalleryLightboxGrid items={gallery} showFilters />
        </div>

        <GsapReveal className="mt-16 border border-[#98845E]/40 bg-[#EFE8DF]/75 p-8 sm:p-10 text-center">
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#23261A]">
            Inspired by a Stage or Dining Style?
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#5A5E4B]">
            Mention your preferred aesthetic in your booking enquiry and our design team will
            tailor it to your venue.
          </p>
          <Link
            href="/booking"
            className="mt-6 inline-flex items-center gap-2 border border-[#98845E] bg-[#4C5039] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF7F2] hover:bg-[#383B29] transition-colors"
          >
            <span>Book Your Event</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </GsapReveal>
      </div>
    </div>
  );
}

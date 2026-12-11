import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPackages } from "@/lib/db";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { GsapReveal } from "@/components/animations/GsapReveal";
import { PackageExplorer } from "@/components/packages/PackageExplorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Catering & Event Packages",
  description:
    "Explore wedding, traditional Kerala Sadya, engagement, and corporate catering packages by A.S Event Management.",
};

export default function PackagesPage() {
  const packages = getPackages();

  return (
    <div className="pt-28 sm:pt-36 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <GsapReveal>
          <SectionHeading
            eyebrow="Curated Packages"
            title="Catering &amp; Celebration Packages"
            subtitle="Choose a structured starting point or combine any package with your own selections from our 15-category interactive Food Menu."
          />
        </GsapReveal>

        <div className="mt-12">
          <PackageExplorer packages={packages} />
        </div>

        <GsapReveal className="mt-16 double-gold-frame bg-[#4C5039] p-8 sm:p-12 text-[#FAF7F2]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D6C5B5]">
                Bespoke Flexibility
              </span>
              <h2 className="mt-2 font-serif text-3xl font-medium">
                Want to Build a Fully Custom Menu Instead?
              </h2>
              <p className="mt-2 max-w-xl text-sm text-[#D6C5B5]/90">
                Hand-pick starters, biriyani varieties, Kerala specials, mocktails, and
                desserts—or suggest family dishes directly.
              </p>
            </div>
            <Link
              href="/menu"
              className="shrink-0 inline-flex items-center justify-center gap-2 border border-[#D6C5B5] bg-[#FAF7F2] px-7 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#23261A] hover:bg-[#D6C5B5] transition-colors"
            >
              <span>Open Interactive Food Menu</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </GsapReveal>
      </div>
    </div>
  );
}

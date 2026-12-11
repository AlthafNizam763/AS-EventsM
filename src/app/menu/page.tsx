import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getFoodCategories, getFoodItems } from "@/lib/db";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { GsapReveal } from "@/components/animations/GsapReveal";
import { InteractiveMenuClient } from "@/components/menu/InteractiveMenuClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Interactive Catering Food Menu",
  description:
    "Browse 15 catering categories including Kerala Sadya, Malabar Biriyani, starters, mocktails, and desserts. Customize your menu and carry selections into booking.",
};

export default function MenuPage() {
  const categories = getFoodCategories();
  const items = getFoodItems({ includeUnavailable: false });

  return (
    <div className="pt-28 sm:pt-36 pb-28 lg:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <GsapReveal className="mb-12">
          <SectionHeading
            eyebrow="Culinary Selection"
            title="Interactive Catering Menu"
            subtitle="Explore 15 curated categories, add dishes to your personal selection tray, suggest custom recipes, and carry everything seamlessly into your booking enquiry."
          />
        </GsapReveal>

        <Suspense
          fallback={
            <div className="border border-[#98845E]/30 bg-white p-12 text-center text-sm text-[#5A5E4B]">
              Loading culinary catalog...
            </div>
          }
        >
          <InteractiveMenuClient categories={categories} items={items} />
        </Suspense>
      </div>
    </div>
  );
}

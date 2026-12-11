import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  Award,
  CalendarCheck,
  ChefHat,
  Compass,
  Eye,
  HeartHandshake,
  Sparkles,
  Target,
} from "lucide-react";
import { BRAND } from "@/lib/brand";
import { SectionHeading } from "@/components/shared/SectionHeading";
import {
  GsapReveal,
  GsapStaggerGroup,
} from "@/components/animations/GsapReveal";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about A.S Event Management in Ayoor, Kollam, Kerala — led by Sidhiqe, crafting bespoke weddings, stage decorations, and authentic Kerala catering.",
};

export default function AboutPage() {
  return (
    <div className="pt-28 sm:pt-36 pb-20">
      {/* Header Banner */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pb-16 border-b border-[#98845E]/25">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <GsapReveal className="lg:col-span-6 space-y-6">
            <SectionHeading
              align="left"
              eyebrow="Our Profile"
              title="Where Thoughtful Hospitality Meets Timeless Design"
              subtitle={`${BRAND.name} is an Ayoor, Kollam-based event planning and catering house dedicated to turning life's milestones into calm, luminous memories.`}
            />
            <p className="text-sm sm:text-base leading-relaxed text-[#5A5E4B]">
              Founded and personally guided by proprietor{" "}
              <strong className="font-medium text-[#23261A]">{BRAND.proprietor}</strong>, our
              team approaches every wedding, engagement, birthday, and corporate gathering
              with quiet discipline and warmth. Rather than repeating cookie-cutter stage
              templates, we shape each setting around your venue, family traditions, and
              guest experience.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/booking"
                className="inline-flex items-center gap-2 border border-[#98845E] bg-[#4C5039] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF7F2] hover:bg-[#383B29] transition-colors"
              >
                <CalendarCheck className="h-4 w-4 text-[#D6C5B5]" />
                <span>Plan With Us</span>
              </Link>
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 border border-[#98845E]/60 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#4C5039] hover:bg-[#EFE8DF] transition-colors"
              >
                <span>Explore Catering Menu</span>
              </Link>
            </div>
          </GsapReveal>

          <GsapReveal delay={0.1} className="lg:col-span-6">
            <div className="double-gold-frame bg-white p-3">
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <Image
                  src="/images/service-stage.jpg"
                  alt="A.S Event Management bespoke floral stage artistry"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>
          </GsapReveal>
        </div>
      </section>

      {/* Story, Vision, Mission */}
      <section className="py-20 bg-[#EFE8DF]/65 border-b border-[#98845E]/25">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <GsapStaggerGroup className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div data-stagger className="editorial-card p-8 space-y-4">
              <div className="inline-flex h-11 w-11 items-center justify-center border border-[#98845E]/50 bg-[#FAF7F2] text-[#4C5039]">
                <Sparkles className="h-5 w-5" />
              </div>
              <h2 className="font-serif text-2xl font-medium text-[#23261A]">
                Our Story
              </h2>
              <p className="text-sm leading-relaxed text-[#5A5E4B]">
                Rooted in {BRAND.location}, A.S Event Management grew out of a passion for
                bringing coordinated stage craftsmanship and authentic regional cuisine under
                one trustworthy roof—so families never have to juggle disconnected vendors.
              </p>
            </div>

            <div data-stagger className="editorial-card p-8 space-y-4">
              <div className="inline-flex h-11 w-11 items-center justify-center border border-[#98845E]/50 bg-[#FAF7F2] text-[#4C5039]">
                <Eye className="h-5 w-5" />
              </div>
              <h2 className="font-serif text-2xl font-medium text-[#23261A]">
                Our Vision
              </h2>
              <p className="text-sm leading-relaxed text-[#5A5E4B]">
                To be South Kerala&apos;s most trusted name for refined, stress-free
                celebrations—recognized for gracious hospitality, balanced aesthetics, and
                memorable dining experiences.
              </p>
            </div>

            <div data-stagger className="editorial-card p-8 space-y-4">
              <div className="inline-flex h-11 w-11 items-center justify-center border border-[#98845E]/50 bg-[#FAF7F2] text-[#4C5039]">
                <Target className="h-5 w-5" />
              </div>
              <h2 className="font-serif text-2xl font-medium text-[#23261A]">
                Our Mission
              </h2>
              <p className="text-sm leading-relaxed text-[#5A5E4B]">
                To plan every celebration with precision, transparent communication, culinary
                hygiene, and personal accountability—honoring both traditional customs and
                contemporary tastes.
              </p>
            </div>
          </GsapStaggerGroup>
        </div>
      </section>

      {/* Quality, Planning Approach, Catering Expertise */}
      <section className="py-20 bg-[#FAF7F2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-16">
          <GsapReveal>
            <SectionHeading
              eyebrow="Our Craft"
              title="Three Pillars Behind Every Celebration"
            />
          </GsapReveal>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
            <GsapReveal className="border border-[#98845E]/35 bg-white p-8 space-y-4">
              <Award className="h-6 w-6 text-[#98845E]" />
              <h3 className="font-serif text-2xl font-medium text-[#23261A]">
                Commitment to Quality
              </h3>
              <p className="text-sm leading-relaxed text-[#5A5E4B]">
                From crisp linen pressing and fresh botanical selection to food-grade prep
                standards, we verify every tactile detail before guests arrive.
              </p>
            </GsapReveal>

            <GsapReveal delay={0.08} className="border border-[#98845E]/35 bg-white p-8 space-y-4">
              <Compass className="h-6 w-6 text-[#98845E]" />
              <h3 className="font-serif text-2xl font-medium text-[#23261A]">
                Event Planning Approach
              </h3>
              <p className="text-sm leading-relaxed text-[#5A5E4B]">
                We begin by listening closely to your guest count, venue layout, ceremony
                timings, and budget comfort—translating them into a clear, reliable schedule.
              </p>
            </GsapReveal>

            <GsapReveal delay={0.16} className="border border-[#98845E]/35 bg-white p-8 space-y-4">
              <ChefHat className="h-6 w-6 text-[#98845E]" />
              <h3 className="font-serif text-2xl font-medium text-[#23261A]">
                Culinary &amp; Catering Expertise
              </h3>
              <p className="text-sm leading-relaxed text-[#5A5E4B]">
                Whether serving a traditional 22-item Kerala Sadya on banana leaves,
                aromatic Thalassery dum biriyani, or custom multi-cuisine counters, taste and
                warmth come first.
              </p>
            </GsapReveal>
          </div>

          {/* Proprietor Note */}
          <GsapReveal className="double-gold-frame bg-[#4C5039] p-8 sm:p-12 text-[#FAF7F2]">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
              <div className="space-y-3 max-w-2xl">
                <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#D6C5B5]">
                  <HeartHandshake className="h-4 w-4" />
                  <span>Direct Leadership</span>
                </div>
                <h3 className="font-serif text-3xl font-medium">
                  Personal Supervision by {BRAND.proprietor}
                </h3>
                <p className="text-sm sm:text-base leading-relaxed text-[#D6C5B5]/90">
                  When you enquire with {BRAND.name}, you speak directly with leadership in{" "}
                  {BRAND.location}. Reach us at {BRAND.phoneNumbers.join(", ")} for clear
                  guidance and tailored proposals.
                </p>
              </div>
              <Link
                href="/contact"
                className="shrink-0 border border-[#D6C5B5] bg-[#FAF7F2] px-7 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#23261A] hover:bg-[#D6C5B5] transition-colors text-center"
              >
                Get in Touch
              </Link>
            </div>
          </GsapReveal>
        </div>
      </section>
    </div>
  );
}

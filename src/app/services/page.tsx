import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { getServices } from "@/lib/db";
import { BRAND } from "@/lib/brand";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { GsapReveal } from "@/components/animations/GsapReveal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Explore wedding events, engagement functions, birthday celebrations, corporate galas, stage decoration, and bespoke catering services by A.S Event Management.",
};

export default function ServicesPage() {
  const services = getServices();

  return (
    <div className="pt-28 sm:pt-36 pb-20">
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <GsapReveal>
          <SectionHeading
            eyebrow="Our Services"
            title="Tailored Event Architecture &amp; Culinary Hospitality"
            subtitle={`Every occasion in ${BRAND.location} and across Kerala is crafted with balanced proportions, attentive logistics, and customized catering.`}
          />
        </GsapReveal>

        <div className="mt-16 space-y-12">
          {services.map((service, idx) => {
            const reverse = idx % 2 === 1;
            return (
              <GsapReveal key={service.id}>
                <article className="editorial-card grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
                  <div
                    className={`relative min-h-[280px] lg:col-span-5 ${
                      reverse ? "lg:order-2" : ""
                    }`}
                  >
                    <Image
                      src={service.imageUrl}
                      alt={service.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      className="object-cover"
                    />
                  </div>
                  <div
                    className={`p-8 sm:p-10 lg:col-span-7 flex flex-col justify-between ${
                      reverse ? "lg:order-1" : ""
                    }`}
                  >
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#98845E]">
                        {service.tagline}
                      </span>
                      <h2 className="mt-2 font-serif text-3xl font-medium text-[#23261A]">
                        {service.title}
                      </h2>
                      <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#5A5E4B]">
                        {service.description}
                      </p>

                      {service.highlights.length > 0 && (
                        <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {service.highlights.map((h) => (
                            <li
                              key={h}
                              className="flex items-center gap-2 text-xs sm:text-sm text-[#23261A]"
                            >
                              <Check className="h-4 w-4 shrink-0 text-[#98845E]" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="mt-8 flex flex-wrap gap-3 pt-5 border-t border-[#98845E]/25">
                      <Link
                        href={`/booking?type=${encodeURIComponent(service.title)}`}
                        className="inline-flex items-center gap-2 border border-[#98845E] bg-[#4C5039] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF7F2] hover:bg-[#383B29] transition-colors"
                      >
                        <span>Book {service.title}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        href="/menu"
                        className="inline-flex items-center gap-2 border border-[#98845E]/45 px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#4C5039] hover:bg-[#EFE8DF] transition-colors"
                      >
                        <span>Customize Food Menu</span>
                      </Link>
                    </div>
                  </div>
                </article>
              </GsapReveal>
            );
          })}
        </div>

        {/* Custom Event Enquiry Banner */}
        <GsapReveal className="mt-16 double-gold-frame bg-[#EFE8DF] p-8 sm:p-12">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#98845E]">
                <Sparkles className="h-4 w-4" />
                <span>Custom Event Enquiry</span>
              </div>
              <h2 className="font-serif text-3xl font-medium text-[#23261A]">
                Planning Something Outside Standard Categories?
              </h2>
              <p className="text-sm sm:text-base text-[#5A5E4B]">
                From multi-day destination functions and outdoor courtyard dinners to community
                celebrations, describe your custom brief and we will craft a bespoke plan.
              </p>
            </div>
            <Link
              href="/booking?type=Custom+Event"
              className="shrink-0 inline-flex items-center justify-center gap-2 border border-[#98845E] bg-[#4C5039] px-7 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF7F2] hover:bg-[#383B29] transition-colors"
            >
              <span>Submit Custom Event Brief</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </GsapReveal>
      </section>
    </div>
  );
}

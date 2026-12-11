import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CalendarCheck,
  ChefHat,
  Compass,
  HeartHandshake,
  MessageCircle,
  Sparkles,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import {
  getFoodCategories,
  getGalleryItems,
  getServices,
  getSiteSettings,
  getTestimonials,
} from "@/lib/db";
import { BRAND, PLANNING_PROCESS, buildWhatsAppUrl } from "@/lib/brand";
import {
  GsapReveal,
  GsapStaggerGroup,
} from "@/components/animations/GsapReveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { GalleryLightboxGrid } from "@/components/gallery/GalleryLightboxGrid";
import {
  FaqAccordion,
  HeroSection,
  TestimonialsSlider,
} from "@/components/home/HomeClientSections";

export const dynamic = "force-dynamic";

const WHY_CHOOSE_US = [
  {
    icon: Compass,
    title: "Professional Event Planning",
    description:
      "Structured timelines, calm on-site coordination, and dedicated supervision from setup through wrap-up.",
  },
  {
    icon: Sparkles,
    title: "Customized Packages",
    description:
      "Flexible arrangements shaped around your venue, guest capacity, cultural traditions, and preferences.",
  },
  {
    icon: ChefHat,
    title: "Quality Food and Catering",
    description:
      "Hygienically prepared Kerala Sadya, Thalassery dum biriyani, and multi-cuisine menus across 15 categories.",
  },
  {
    icon: Award,
    title: "Creative Decorations",
    description:
      "Signature olive, ivory, and warm gold stage architecture, floral arches, and welcoming entrances.",
  },
  {
    icon: Wallet,
    title: "Affordable Pricing",
    description:
      "Transparent, itemized proposals tailored to your exact guest count with zero hidden surprises.",
  },
  {
    icon: HeartHandshake,
    title: "Customer Satisfaction",
    description:
      "Warm personal attention led directly by proprietor Sidhiqe and our experienced hospitality team.",
  },
];

export default function HomePage() {
  const services = getServices();
  const categories = getFoodCategories();
  const gallery = getGalleryItems();
  const testimonials = getTestimonials();
  const settings = getSiteSettings();

  const heroHeadline =
    settings.hero_headline ||
    "We Turn Your Special Moments Into Extraordinary Memories.";

  const quickWaUrl = buildWhatsAppUrl(
    "Hello A.S Event Management! I would like to discuss planning an upcoming event."
  );

  return (
    <>
      {/* 1. Full-Screen Hero */}
      <HeroSection headline={heroHeadline} />

      {/* 2. About Us Editorial Intro */}
      <section className="py-20 lg:py-28 bg-[#FAF7F2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <GsapReveal className="lg:col-span-6">
              <div className="relative">
                <div className="double-gold-frame bg-white p-3">
                  <div className="relative aspect-[4/3] w-full overflow-hidden">
                    <Image
                      src="/images/about-planning.jpg"
                      alt="A.S Event Management bespoke tablescape and olive-gold detailing"
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                </div>
                <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-6 sm:-right-6 border border-[#98845E] bg-[#4C5039] px-6 py-4 text-[#FAF7F2] shadow-lg">
                  <p className="text-[10px] uppercase tracking-[0.24em] text-[#D6C5B5]">
                    Based In
                  </p>
                  <p className="mt-0.5 font-serif text-xl font-medium">
                    {BRAND.location}
                  </p>
                </div>
              </div>
            </GsapReveal>

            <GsapReveal delay={0.12} className="lg:col-span-6 space-y-6">
              <SectionHeading
                align="left"
                eyebrow="About A.S Event Management"
                title="Thoughtful Celebrations Shaped with Poise & Hospitality"
              />
              <p className="text-base leading-relaxed text-[#5A5E4B]">
                Guided by proprietor <strong className="text-[#23261A] font-medium">{BRAND.proprietor}</strong>,{" "}
                A.S Event Management brings architectural calm, creative stage styling, and
                memorable culinary hospitality to families and organizations across Kollam and
                Kerala.
              </p>
              <p className="text-sm sm:text-base leading-relaxed text-[#5A5E4B]">
                Every celebration—whether an intimate engagement, a grand multi-course wedding
                feast, or a formal corporate gala—is planned with attentive logistics, fresh
                botanical artistry, and food crafted to delight every guest.
              </p>

              <div className="grid grid-cols-2 gap-6 pt-3 border-t border-[#98845E]/30">
                <div>
                  <span className="font-serif text-3xl font-semibold text-[#4C5039]">
                    {categories.length}
                  </span>
                  <p className="mt-1 text-xs uppercase tracking-[0.16em] text-[#5A5E4B]">
                    Curated Food Categories
                  </p>
                </div>
                <div>
                  <span className="font-serif text-3xl font-semibold text-[#4C5039]">
                    {services.length}
                  </span>
                  <p className="mt-1 text-xs uppercase tracking-[0.16em] text-[#5A5E4B]">
                    Specialized Event Services
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 border border-[#4C5039] bg-[#4C5039] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF7F2] hover:bg-[#383B29] transition-colors"
                >
                  <span>Our Story &amp; Approach</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 border border-[#98845E] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#4C5039] hover:bg-[#EFE8DF] transition-colors"
                >
                  <span>Contact Sidhiqe</span>
                </Link>
              </div>
            </GsapReveal>
          </div>
        </div>
      </section>

      {/* 3. Our Services */}
      <section className="py-20 lg:py-28 bg-[#EFE8DF]/70 border-y border-[#98845E]/25">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <GsapReveal>
            <SectionHeading
              eyebrow="Our Services"
              title="Signature Experiences for Every Occasion"
              subtitle="From full-scale wedding architecture to executive banquets and custom catering spreads, every service is tailored around your gathering."
            />
          </GsapReveal>

          <GsapStaggerGroup className="mt-14 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => (
              <article
                key={service.id}
                data-stagger
                className="editorial-card group flex flex-col justify-between overflow-hidden"
              >
                <div>
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#D6C5B5]/40">
                    <Image
                      src={service.imageUrl}
                      alt={service.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#98845E]">
                      {service.tagline}
                    </p>
                    <h3 className="mt-1.5 font-serif text-2xl font-medium text-[#23261A]">
                      {service.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#5A5E4B] line-clamp-3">
                      {service.description}
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-6 pt-2">
                  <Link
                    href={`/booking?type=${encodeURIComponent(service.title)}`}
                    className="inline-flex w-full items-center justify-between border border-[#98845E]/45 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#4C5039] hover:bg-[#4C5039] hover:text-[#FAF7F2] transition-colors"
                  >
                    <span>Enquire &amp; Book</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </GsapStaggerGroup>

          <div className="mt-10 text-center">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 border border-[#98845E] bg-white px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#4C5039] hover:bg-[#4C5039] hover:text-[#FAF7F2] transition-colors"
            >
              <span>View All Service Details</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Interactive Food Menu Spotlight */}
      <section className="py-20 lg:py-24 bg-[#4C5039] text-[#FAF7F2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <GsapReveal className="lg:col-span-6 space-y-6">
              <SectionHeading
                align="left"
                light
                eyebrow="Bespoke Catering"
                title="Design Your Own Event Menu Across 15 Culinary Categories"
                subtitle="Explore welcome drinks, Malabar biriyanis, traditional Kerala Sadya delicacies, starters, breads, and desserts—or suggest special dishes for custom preparation."
              />
              <div className="flex flex-wrap gap-2">
                {categories.slice(0, 9).map((c) => (
                  <Link
                    key={c.slug}
                    href={`/menu?category=${c.slug}`}
                    className="border border-[#D6C5B5]/35 bg-[#383B29]/70 px-3 py-1.5 text-xs text-[#D6C5B5] hover:border-[#D6C5B5] hover:text-[#FAF7F2] transition-colors"
                  >
                    {c.name}
                  </Link>
                ))}
                <Link
                  href="/menu"
                  className="border border-[#98845E] bg-[#98845E]/20 px-3 py-1.5 text-xs font-medium text-[#FAF7F2]"
                >
                  + {Math.max(0, categories.length - 9)} More Categories
                </Link>
              </div>
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href="/menu"
                  className="inline-flex items-center gap-2.5 border border-[#D6C5B5] bg-[#FAF7F2] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#23261A] hover:bg-[#D6C5B5] transition-colors"
                >
                  <UtensilsCrossed className="h-4 w-4 text-[#4C5039]" />
                  <span>Build Your Food Menu</span>
                </Link>
                <Link
                  href="/packages"
                  className="inline-flex items-center gap-2 border border-[#D6C5B5]/50 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF7F2] hover:bg-[#383B29] transition-colors"
                >
                  <span>Explore Packages</span>
                </Link>
              </div>
            </GsapReveal>

            <GsapReveal delay={0.12} className="lg:col-span-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="relative aspect-[4/3] overflow-hidden border border-[#98845E]/50">
                  <Image
                    src="/images/service-catering.jpg"
                    alt="Copper chafing buffet display by A.S Event Management"
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <div className="relative aspect-[4/3] overflow-hidden border border-[#98845E]/50 mt-6">
                  <Image
                    src="/images/food-biriyani.jpg"
                    alt="Thalassery Malabar Dum Biriyani served in copper handi"
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </GsapReveal>
          </div>
        </div>
      </section>

      {/* 5. Why Choose Us */}
      <section className="py-20 lg:py-28 bg-[#FAF7F2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <GsapReveal>
            <SectionHeading
              eyebrow="Why Choose Us"
              title="Crafted with Integrity, Warmth & Attention to Detail"
              subtitle="Every detail—from flower freshness to buffet temperature—is overseen personally so hosts can enjoy their own celebration."
            />
          </GsapReveal>

          <GsapStaggerGroup className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_CHOOSE_US.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  data-stagger
                  className="editorial-card p-7"
                >
                  <div className="inline-flex h-11 w-11 items-center justify-center border border-[#98845E]/50 bg-[#EFE8DF] text-[#4C5039]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-serif text-2xl font-medium text-[#23261A]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#5A5E4B]">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </GsapStaggerGroup>
        </div>
      </section>

      {/* 6. Event Planning Process */}
      <section className="py-20 lg:py-24 bg-[#EFE8DF]/65 border-y border-[#98845E]/25">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <GsapReveal>
            <SectionHeading
              eyebrow="How It Works"
              title="A Calm Five-Step Planning Journey"
              subtitle="Designed so you can explore menus, share requirements, and coordinate effortlessly via web or WhatsApp."
            />
          </GsapReveal>

          <GsapStaggerGroup className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {PLANNING_PROCESS.map((item) => (
              <div
                key={item.step}
                data-stagger
                className="border border-[#98845E]/35 bg-white p-6 flex flex-col justify-between"
              >
                <div>
                  <span className="font-mono text-xs font-semibold tracking-[0.22em] text-[#98845E]">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-3 font-serif text-xl font-medium text-[#23261A]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-[#5A5E4B]">
                    {item.description}
                  </p>
                </div>
                <div className="mt-5 h-[1px] w-10 bg-[#98845E]/50" />
              </div>
            ))}
          </GsapStaggerGroup>
        </div>
      </section>

      {/* 7. Featured Events / Gallery with Lightbox */}
      <section className="py-20 lg:py-28 bg-[#FAF7F2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <GsapReveal>
            <SectionHeading
              eyebrow="Featured Portfolio"
              title="Moments, Stages & Culinary Presentations"
              subtitle="Click any scene to inspect the styling details in our full-screen gallery lightbox."
            />
          </GsapReveal>

          <div className="mt-12">
            <GalleryLightboxGrid items={gallery} showFilters limit={6} />
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/gallery"
              className="inline-flex items-center gap-2 border border-[#98845E] bg-white px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#4C5039] hover:bg-[#4C5039] hover:text-[#FAF7F2] transition-colors"
            >
              <span>Open Full Event Gallery</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 8. Testimonials Slider */}
      <section className="py-20 lg:py-24 bg-[#EFE8DF]/75 border-y border-[#98845E]/25">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <GsapReveal>
            <SectionHeading
              eyebrow="Client Voices"
              title="Words from Our Celebrations"
              subtitle="Showcase reviews managed via the A.S Event Management Admin Dashboard."
            />
          </GsapReveal>

          <div className="mt-12">
            <TestimonialsSlider items={testimonials} />
          </div>
        </div>
      </section>

      {/* 9. FAQ Section */}
      <section className="py-20 lg:py-24 bg-[#FAF7F2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <GsapReveal>
            <SectionHeading
              eyebrow="Common Questions"
              title="Planning, Customization & Booking Enquiries"
            />
          </GsapReveal>
          <div className="mt-12">
            <FaqAccordion />
          </div>
        </div>
      </section>

      {/* 10. Closing Call to Action */}
      <section className="relative overflow-hidden bg-[#383B29] py-20 lg:py-24 text-[#FAF7F2]">
        <div className="pointer-events-none absolute inset-4 sm:inset-8 border border-[#98845E]/35" />
        <div className="relative mx-auto max-w-4xl px-6 text-center">
          <GsapReveal>
            <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#D6C5B5]">
              {BRAND.tagline}
            </span>
            <h2 className="mt-4 font-serif text-3xl sm:text-5xl font-medium leading-tight">
              Ready to Plan Your Upcoming Celebration?
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-sm sm:text-base leading-relaxed text-[#D6C5B5]/90">
              Select your favorite dishes from our interactive catering menu, share your event
              vision, and connect directly with Sidhiqe in {BRAND.location} via WhatsApp or
              our booking enquiry desk.
            </p>
            <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/booking"
                className="inline-flex min-w-[220px] items-center justify-center gap-2.5 border border-[#D6C5B5] bg-[#FAF7F2] px-7 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#23261A] hover:bg-[#D6C5B5] transition-colors"
              >
                <CalendarCheck className="h-4 w-4 text-[#4C5039]" />
                <span>Start Your Booking Enquiry</span>
              </Link>
              <a
                href={quickWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-w-[220px] items-center justify-center gap-2.5 border border-[#98845E] bg-[#4C5039] px-7 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF7F2] hover:bg-[#98845E] transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp {BRAND.whatsappPrimary}</span>
              </a>
            </div>
          </GsapReveal>
        </div>
      </section>
    </>
  );
}

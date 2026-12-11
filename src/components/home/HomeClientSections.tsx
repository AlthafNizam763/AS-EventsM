"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  CalendarCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Quote,
  Star,
} from "lucide-react";
import { BRAND, FAQS } from "@/lib/brand";
import type { Testimonial } from "@/lib/types";

gsap.registerPlugin(ScrollTrigger);

const HERO_SLIDES = [
  {
    src: "/images/hero-wedding.jpg",
    alt: "A.S Event Management luxury wedding pavilion with olive velvet drapes and warm chandeliers",
  },
  {
    src: "/images/service-stage.jpg",
    alt: "Bespoke Kerala wedding and engagement floral stage decoration",
  },
  {
    src: "/images/about-planning.jpg",
    alt: "Editorial wedding tablescape in warm beige linen, olive napkins, and brushed gold cutlery",
  },
];

export function HeroSection({ headline }: { headline: string }) {
  const [slideIdx, setSlideIdx] = useState(0);
  const heroRef = useRef<HTMLElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const el = heroRef.current;
    const bg = bgRef.current;
    if (!el || !bg) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-hero-reveal]",
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: "power3.out",
          delay: 0.1,
        }
      );

      gsap.to(bg, {
        yPercent: 14,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative flex min-h-[94vh] items-center justify-center overflow-hidden bg-[#23261A] pt-28 pb-20 text-[#FAF7F2]"
    >
      {/* Background image transitions with parallax container */}
      <div
        ref={bgRef}
        className="pointer-events-none absolute -inset-y-12 inset-x-0"
      >
        <AnimatePresence mode="sync">
          <motion.div
            key={HERO_SLIDES[slideIdx].src}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.4, ease: "easeInOut" }}
            className="absolute inset-0"
          >
            <Image
              src={HERO_SLIDES[slideIdx].src}
              alt={HERO_SLIDES[slideIdx].alt}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-b from-[#23261A]/75 via-[#23261A]/55 to-[#23261A]/85" />
      </div>

      {/* Subtle architectural frame border */}
      <div className="pointer-events-none absolute inset-4 sm:inset-8 border border-[#D6C5B5]/25" />

      <div className="relative z-10 mx-auto max-w-5xl px-6 text-center">
        <div
          data-hero-reveal
          className="mx-auto mb-5 inline-flex flex-col items-center border border-[#D6C5B5]/35 bg-[#23261A]/55 px-7 py-4 backdrop-blur-xs"
        >
          <Image
            src="/images/as-logo.png"
            alt={`${BRAND.name} official logo`}
            width={200}
            height={116}
            priority
            className="h-auto w-36 sm:w-44 object-contain drop-shadow-sm"
          />
        </div>

        <div
          data-hero-reveal
          className="inline-flex items-center gap-3 border border-[#D6C5B5]/45 bg-[#23261A]/45 px-5 py-1.5 backdrop-blur-xs"
        >
          <span className="h-[1px] w-5 bg-[#D6C5B5]" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#D6C5B5]">
            {BRAND.name}
          </span>
          <span className="h-[1px] w-5 bg-[#D6C5B5]" />
        </div>

        <p
          data-hero-reveal
          className="mt-5 font-serif text-lg sm:text-xl italic tracking-[0.06em] text-[#D6C5B5]"
        >
          {BRAND.tagline}
        </p>

        <h1
          data-hero-reveal
          className="mt-4 font-serif text-4xl sm:text-6xl lg:text-[4.25rem] font-medium leading-[1.08] tracking-tight text-[#FAF7F2]"
        >
          {headline}
        </h1>

        <p
          data-hero-reveal
          className="mx-auto mt-6 max-w-2xl text-sm sm:text-base leading-relaxed text-[#FAF7F2]/85"
        >
          Bespoke weddings, engagement receptions, stage architecture, corporate galas, and
          authentic Kerala &amp; multi-cuisine catering crafted with poise in{" "}
          <span className="text-[#D6C5B5] font-medium">{BRAND.location}</span>.
        </p>

        <div
          data-hero-reveal
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
            <Link
              href="/services"
              className="inline-flex min-w-[220px] items-center justify-center gap-2.5 border border-[#D6C5B5] bg-[#FAF7F2]/10 px-7 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#FAF7F2] backdrop-blur-xs hover:bg-[#FAF7F2] hover:text-[#23261A] transition-colors"
            >
              <span>Explore Our Services</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>

          <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
            <Link
              href="/booking"
              className="inline-flex min-w-[220px] items-center justify-center gap-2.5 border border-[#98845E] bg-[#4C5039] px-7 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#FAF7F2] hover:bg-[#98845E] transition-colors"
            >
              <CalendarCheck className="h-4 w-4 text-[#D6C5B5]" />
              <span>Book Your Event</span>
            </Link>
          </motion.div>
        </div>

        {/* Slide indicators */}
        <div className="mt-12 flex items-center justify-center gap-2.5">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.src}
              type="button"
              onClick={() => setSlideIdx(idx)}
              aria-label={`Show hero scene ${idx + 1}`}
              className={`h-1.5 transition-all ${
                idx === slideIdx
                  ? "w-8 bg-[#D6C5B5]"
                  : "w-2.5 bg-[#FAF7F2]/35 hover:bg-[#FAF7F2]/65"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export function TestimonialsSlider({ items }: { items: Testimonial[] }) {
  const [index, setIndex] = useState(0);

  if (!items.length) return null;
  const active = items[index % items.length];

  return (
    <div className="mx-auto max-w-4xl">
      <div className="double-gold-frame bg-white p-8 sm:p-12 text-center">
        <Quote className="mx-auto h-8 w-8 text-[#98845E]/70" />

        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35 }}
            className="mt-6"
          >
            <div className="mb-4 flex items-center justify-center gap-1">
              {Array.from({ length: active.rating }).map((_, idx) => (
                <Star
                  key={idx}
                  className="h-4 w-4 fill-[#98845E] text-[#98845E]"
                />
              ))}
            </div>

            <blockquote className="font-serif text-xl sm:text-2xl italic leading-relaxed text-[#23261A]">
              &ldquo;{active.quote}&rdquo;
            </blockquote>

            <div className="mt-7">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#4C5039]">
                {active.clientName}
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#5A5E4B]">
                <span>{active.eventType}</span>
                {active.location && (
                  <>
                    <span>•</span>
                    <MapPin className="h-3 w-3 text-[#98845E]" />
                    <span>{active.location}</span>
                  </>
                )}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>

        {items.length > 1 && (
          <div className="mt-8 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() =>
                setIndex((prev) => (prev - 1 + items.length) % items.length)
              }
              aria-label="Previous testimonial"
              className="border border-[#98845E]/40 p-2.5 text-[#4C5039] hover:bg-[#4C5039] hover:text-[#FAF7F2] transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-1.5">
              {items.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`View testimonial ${i + 1}`}
                  className={`h-1.5 transition-all ${
                    i === index ? "w-6 bg-[#4C5039]" : "w-2 bg-[#D6C5B5]"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % items.length)}
              aria-label="Next testimonial"
              className="border border-[#98845E]/40 p-2.5 text-[#4C5039] hover:bg-[#4C5039] hover:text-[#FAF7F2] transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function FaqAccordion() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-3xl divide-y divide-[#98845E]/30 border-y border-[#98845E]/30">
      {FAQS.map((faq, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={faq.question} className="py-5">
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 text-left"
            >
              <span className="font-serif text-xl font-medium text-[#23261A]">
                {faq.question}
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-[#98845E] transition-transform duration-300 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <p className="pt-3 text-sm leading-relaxed text-[#5A5E4B]">
                    {faq.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

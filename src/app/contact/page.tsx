import type { Metadata } from "next";
import { MapPin, MessageCircle, Phone, UserCheck, Clock } from "lucide-react";
import { getSiteSettings } from "@/lib/db";
import { BRAND, buildTelHref, buildWhatsAppUrl } from "@/lib/brand";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { GsapReveal } from "@/components/animations/GsapReveal";
import { ContactForm } from "@/components/contact/ContactForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact A.S Event Management in Ayoor, Kollam, Kerala. Reach proprietor Sidhiqe via WhatsApp 9633146330 or call 9656266318 / 8606224151.",
};

export default function ContactPage() {
  const settings = getSiteSettings();
  const mapQuery = settings.map_query || BRAND.mapQuery;
  const mapEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(
    mapQuery
  )}&output=embed`;

  const waDirectUrl = buildWhatsAppUrl(
    "Hello A.S Event Management! I would like to speak with Sidhiqe regarding an event enquiry."
  );

  return (
    <div className="pt-28 sm:pt-36 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <GsapReveal>
          <SectionHeading
            eyebrow="Contact & Consultation"
            title="Speak With A.S Event Management"
            subtitle="Reach out for availability checks, custom stage concepts, or customized catering proposals across Ayoor, Kollam, and Kerala."
          />
        </GsapReveal>

        <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Business Information */}
          <GsapReveal className="lg:col-span-5 space-y-6">
            <div className="double-gold-frame bg-[#4C5039] p-8 text-[#FAF7F2] space-y-6">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D6C5B5]">
                  Business Details
                </span>
                <h2 className="mt-1 font-serif text-3xl font-medium">
                  {BRAND.name}
                </h2>
                <p className="mt-1 text-xs italic text-[#D6C5B5]">
                  {BRAND.tagline}
                </p>
              </div>

              <div className="space-y-4 border-t border-[#98845E]/35 pt-5 text-sm">
                <div className="flex items-start gap-3">
                  <UserCheck className="h-4 w-4 shrink-0 text-[#D6C5B5] mt-1" />
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em] text-[#D6C5B5]">
                      Proprietor
                    </p>
                    <p className="font-medium text-[#FAF7F2]">{BRAND.proprietor}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 shrink-0 text-[#D6C5B5] mt-1" />
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em] text-[#D6C5B5]">
                      Location
                    </p>
                    <p className="font-medium text-[#FAF7F2]">{BRAND.location}</p>
                    <p className="text-xs text-[#D6C5B5]/80 mt-0.5">
                      Serving Kollam district &amp; celebrations across South Kerala
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="h-4 w-4 shrink-0 text-[#D6C5B5] mt-1" />
                  <div className="space-y-1.5">
                    <p className="text-xs uppercase tracking-[0.16em] text-[#D6C5B5]">
                      Direct Contact Numbers
                    </p>
                    {BRAND.phoneNumbers.map((num, idx) => (
                      <a
                        key={num}
                        href={buildTelHref(num)}
                        className="flex items-center gap-2 text-[#FAF7F2] hover:text-[#D6C5B5] transition-colors"
                      >
                        <span className="font-mono">{num}</span>
                        <span className="text-[11px] text-[#D6C5B5]/80">
                          {idx === 0 ? "(Primary WhatsApp & Call)" : "(Click to Call)"}
                        </span>
                      </a>
                    ))}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="h-4 w-4 shrink-0 text-[#D6C5B5] mt-1" />
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em] text-[#D6C5B5]">
                      Consultation Hours
                    </p>
                    <p className="text-xs text-[#FAF7F2]/90">
                      Daily • Event consultations by phone, WhatsApp, or appointment
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <a
                  href={waDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 border border-[#D6C5B5] bg-[#256D46] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-[#1E5939] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Chat on WhatsApp</span>
                </a>
                <a
                  href={buildTelHref(BRAND.whatsappPrimary)}
                  className="inline-flex items-center justify-center gap-2 border border-[#D6C5B5]/60 px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF7F2] hover:bg-[#383B29] transition-colors"
                >
                  <Phone className="h-4 w-4" />
                  <span>Call Now</span>
                </a>
              </div>
            </div>
          </GsapReveal>

          {/* Contact Form */}
          <GsapReveal delay={0.1} className="lg:col-span-7">
            <ContactForm />
          </GsapReveal>
        </div>

        {/* Google Map Integration */}
        <GsapReveal className="mt-14 border border-[#98845E]/40 bg-white p-3">
          <div className="flex items-center justify-between px-3 py-2.5 border-b border-[#98845E]/25 mb-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#4C5039]">
              <MapPin className="h-4 w-4 text-[#98845E]" />
              <span>Service Hub: {mapQuery}</span>
            </div>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                mapQuery
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-[#98845E] hover:underline"
            >
              Open in Google Maps
            </a>
          </div>
          <div className="relative aspect-[16/7] min-h-[280px] w-full bg-[#EFE8DF]">
            <iframe
              title={`Map of ${BRAND.name} in ${mapQuery}`}
              src={mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full w-full border-0"
            />
          </div>
        </GsapReveal>
      </div>
    </div>
  );
}

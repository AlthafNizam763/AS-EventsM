import React, { Suspense } from "react";
import type { Metadata } from "next";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { GsapReveal } from "@/components/animations/GsapReveal";
import { BookingSystemClient } from "@/components/booking/BookingSystemClient";

export const metadata: Metadata = {
  title: "Book Your Event",
  description:
    "Submit your event booking enquiry, carry over your custom food menu selections, and connect directly via WhatsApp with A.S Event Management.",
};

export default function BookingPage() {
  return (
    <div className="pt-28 sm:pt-36 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <GsapReveal className="mb-12">
          <SectionHeading
            eyebrow="Event Booking Desk"
            title="Plan &amp; Enquire for Your Celebration"
            subtitle="Complete your event details below. Any dishes or suggestions selected on the Food Menu page are automatically included in your summary and WhatsApp brief."
          />
        </GsapReveal>

        <Suspense
          fallback={
            <div className="border border-[#98845E]/30 bg-white p-12 text-center text-sm text-[#5A5E4B]">
              Preparing your booking summary...
            </div>
          }
        >
          <BookingSystemClient />
        </Suspense>
      </div>
    </div>
  );
}

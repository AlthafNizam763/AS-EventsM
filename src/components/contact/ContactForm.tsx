"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Loader2, MessageCircle, Send } from "lucide-react";
import { EVENT_TYPES, buildWhatsAppUrl } from "@/lib/brand";

const contactSchema = z.object({
  customerName: z.string().trim().min(2, "Please enter your name"),
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^[+\d\s-]{8,18}$/, "Enter a valid phone or WhatsApp number"),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .optional()
    .or(z.literal("")),
  eventType: z.string().min(2, "Please choose an event type"),
  eventDate: z.string().trim().min(2, "Please share an approximate date"),
  eventLocation: z.string().trim().min(2, "Please enter location"),
  message: z.string().trim().min(5, "Please share a short message"),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactForm() {
  const [submitted, setSubmitted] = useState<{
    referenceCode: string;
    whatsappUrl: string;
  } | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      eventType: "Wedding Event",
      eventLocation: "Ayoor, Kollam",
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    setServerError(null);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: values.customerName,
          whatsappNumber: values.whatsappNumber,
          email: values.email || "",
          eventType: values.eventType,
          eventDate: values.eventDate,
          eventLocation: values.eventLocation,
          guestCount: 100,
          cateringOption: "General Contact Enquiry",
          additionalRequirements: values.message,
          source: "contact",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || "Could not submit your message.");
        return;
      }
      const waMsg = [
        "Hello A.S Event Management!",
        "",
        `Contact Enquiry (${data.referenceCode})`,
        `Name: ${values.customerName}`,
        `Phone: ${values.whatsappNumber}`,
        `Event Type: ${values.eventType}`,
        `Preferred Date: ${values.eventDate}`,
        `Location: ${values.eventLocation}`,
        "",
        `Message: ${values.message}`,
      ].join("\n");

      setSubmitted({
        referenceCode: data.referenceCode,
        whatsappUrl: buildWhatsAppUrl(waMsg),
      });
      reset();
    } catch {
      setServerError("Network error while sending message. Please try again.");
    }
  };

  if (submitted) {
    return (
      <div className="double-gold-frame bg-white p-8 space-y-5">
        <div className="inline-flex h-12 w-12 items-center justify-center border border-[#98845E] bg-[#EFE8DF] text-[#4C5039]">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#98845E]">
            Ref: {submitted.referenceCode}
          </span>
          <h3 className="mt-1 font-serif text-3xl font-medium text-[#23261A]">
            Thank You for Reaching Out
          </h3>
          <p className="mt-2 text-sm text-[#5A5E4B]">
            Your contact enquiry has been logged for Sidhiqe and our coordination desk. For
            immediate conversation, continue directly on WhatsApp below.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          <a
            href={submitted.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border border-[#256D46] bg-[#256D46] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-[#1E5939] transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Send on WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => setSubmitted(null)}
            className="border border-[#98845E]/50 px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#4C5039] hover:bg-[#EFE8DF]"
          >
            Send Another Message
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="editorial-card p-7 sm:p-9 space-y-5"
      noValidate
    >
      <div>
        <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#98845E]">
          Write to Us
        </span>
        <h2 className="mt-1 font-serif text-3xl font-medium text-[#23261A]">
          Send a Direct Enquiry
        </h2>
      </div>

      {serverError && (
        <div className="border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
          {serverError}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#4C5039] mb-1.5">
            Your Name *
          </label>
          <input
            type="text"
            placeholder="Full name"
            {...register("customerName")}
            className="w-full border border-[#98845E]/40 bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#4C5039] focus:outline-none"
          />
          {errors.customerName && (
            <p className="mt-1 text-xs text-red-700">{errors.customerName.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#4C5039] mb-1.5">
            WhatsApp / Phone *
          </label>
          <input
            type="tel"
            placeholder="e.g. 9633146330"
            {...register("whatsappNumber")}
            className="w-full border border-[#98845E]/40 bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#4C5039] focus:outline-none"
          />
          {errors.whatsappNumber && (
            <p className="mt-1 text-xs text-red-700">
              {errors.whatsappNumber.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#4C5039] mb-1.5">
            Email Address (Optional)
          </label>
          <input
            type="email"
            placeholder="you@example.com"
            {...register("email")}
            className="w-full border border-[#98845E]/40 bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#4C5039] focus:outline-none"
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-700">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#4C5039] mb-1.5">
            Event Type *
          </label>
          <select
            {...register("eventType")}
            className="w-full border border-[#98845E]/40 bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#4C5039] focus:outline-none"
          >
            {EVENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#4C5039] mb-1.5">
            Preferred Event Date *
          </label>
          <input
            type="date"
            {...register("eventDate")}
            className="w-full border border-[#98845E]/40 bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#4C5039] focus:outline-none"
          />
          {errors.eventDate && (
            <p className="mt-1 text-xs text-red-700">{errors.eventDate.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#4C5039] mb-1.5">
            Event Location *
          </label>
          <input
            type="text"
            placeholder="Venue / Town"
            {...register("eventLocation")}
            className="w-full border border-[#98845E]/40 bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#4C5039] focus:outline-none"
          />
          {errors.eventLocation && (
            <p className="mt-1 text-xs text-red-700">
              {errors.eventLocation.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#4C5039] mb-1.5">
          Your Message / Requirements *
        </label>
        <textarea
          rows={4}
          placeholder="Tell us about your event, estimated guests, or questions..."
          {...register("message")}
          className="w-full border border-[#98845E]/40 bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#4C5039] focus:outline-none"
        />
        {errors.message && (
          <p className="mt-1 text-xs text-red-700">{errors.message.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex w-full items-center justify-center gap-2 border border-[#98845E] bg-[#4C5039] px-6 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF7F2] hover:bg-[#383B29] disabled:opacity-60 transition-colors"
      >
        {isSubmitting ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Send className="h-4 w-4" />
        )}
        <span>{isSubmitting ? "Sending..." : "Submit Contact Enquiry"}</span>
      </button>
    </form>
  );
}

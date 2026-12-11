"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  Sparkles,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import { useMenuSelection } from "@/components/providers/MenuSelectionProvider";
import {
  BRAND,
  CATERING_OPTIONS,
  EVENT_TYPES,
  buildWhatsAppBookingMessage,
} from "@/lib/brand";

const bookingSchema = z.object({
  customerName: z.string().trim().min(2, "Please enter your full name").max(120),
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^[+\d\s-]{8,18}$/, "Please enter a valid WhatsApp or phone number"),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .optional()
    .or(z.literal("")),
  eventType: z.string().trim().min(2, "Please choose an event type"),
  eventDate: z.string().trim().min(2, "Please select an event date"),
  eventLocation: z.string().trim().min(2, "Please enter event location / venue"),
  guestCount: z.coerce
    .number()
    .int()
    .min(1, "Please enter expected guests")
    .max(50000),
  cateringOption: z.string().trim().min(2, "Please select a catering option"),
  decorationRequirements: z.string().trim().max(1200).optional(),
  additionalRequirements: z.string().trim().max(1500).optional(),
  estimatedBudget: z.string().trim().max(120).optional(),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

export function BookingSystemClient() {
  const searchParams = useSearchParams();
  const typeParam = searchParams.get("type");
  const packageParam = searchParams.get("package");

  const {
    selectedItems,
    suggestions,
    selectedPackageName,
    updateQuantity,
    removeItem,
    addSuggestion,
    removeSuggestion,
    pricedEstimatedTotal,
    hasPricedItems,
    hasUnpricedItems,
    clearMenu,
    clearSuggestions,
  } = useMenuSelection();

  const [step, setStep] = useState<"form" | "review" | "submitted">("form");
  const [reviewData, setReviewData] = useState<BookingFormValues | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submissionResult, setSubmissionResult] = useState<{
    referenceCode: string;
    whatsappMessage: string;
    whatsappUrl: string;
  } | null>(null);

  // Quick inline suggestion input inside booking
  const [inlineSugName, setInlineSugName] = useState("");
  const [inlineSugNotes, setInlineSugNotes] = useState("");

  const defaultEventType = useMemo(() => {
    if (typeParam) {
      const match = EVENT_TYPES.find((t) =>
        t.toLowerCase().includes(typeParam.toLowerCase().replace("s", ""))
      );
      if (match) return match;
      return typeParam;
    }
    return "Wedding Event";
  }, [typeParam]);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema) as never,
    defaultValues: {
      eventType: defaultEventType,
      guestCount: 250,
      cateringOption:
        packageParam || selectedPackageName || CATERING_OPTIONS[0],
      eventLocation: "Ayoor, Kollam",
    },
  });

  useEffect(() => {
    if (packageParam) {
      setValue("cateringOption", packageParam);
    } else if (selectedPackageName) {
      setValue("cateringOption", selectedPackageName);
    }
  }, [packageParam, selectedPackageName, setValue]);

  const handleReviewStep = (values: BookingFormValues) => {
    setReviewData(values);
    setStep("review");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAddInlineSuggestion = () => {
    const trimmed = inlineSugName.trim();
    if (trimmed.length < 2) return;
    addSuggestion({
      name: trimmed,
      category: "Custom Request",
      preparationNotes: inlineSugNotes.trim() || undefined,
    });
    setInlineSugName("");
    setInlineSugNotes("");
  };

  const submitEnquiry = async (openWhatsAppAfter: boolean) => {
    if (!reviewData) return;
    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...reviewData,
          selectedMenu: selectedItems,
          foodSuggestions: suggestions,
          source:
            reviewData.eventType === "Custom Event" ? "custom_event" : "booking",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Unable to submit booking enquiry.");
        return;
      }

      setSubmissionResult({
        referenceCode: data.referenceCode,
        whatsappMessage: data.whatsappMessage,
        whatsappUrl: data.whatsappUrl,
      });
      setStep("submitted");
      clearMenu();
      clearSuggestions();

      if (openWhatsAppAfter && data.whatsappUrl) {
        window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
      }
    } catch {
      setSubmitError(
        "Network error while saving enquiry. You can still message us directly on WhatsApp."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const previewWaMessage = useMemo(() => {
    if (!reviewData) return "";
    return buildWhatsAppBookingMessage({
      customerName: reviewData.customerName,
      whatsappNumber: reviewData.whatsappNumber,
      eventType: reviewData.eventType,
      eventDate: reviewData.eventDate,
      eventLocation: reviewData.eventLocation,
      guestCount: reviewData.guestCount,
      cateringOption: reviewData.cateringOption,
      selectedFoodItems: selectedItems.map((i) => ({
        name: i.name,
        quantity: i.quantity,
      })),
      foodSuggestions: suggestions.map((s) => ({
        name: s.name,
        category: s.category,
        notes: [s.description, s.preparationNotes].filter(Boolean).join(" | "),
      })),
      decorationRequirements: reviewData.decorationRequirements,
      estimatedBudget: reviewData.estimatedBudget,
      additionalRequirements: reviewData.additionalRequirements,
    });
  }, [reviewData, selectedItems, suggestions]);

  const cateringSelectOptions = useMemo(() => {
    const base = [...CATERING_OPTIONS] as string[];
    const extra = packageParam || selectedPackageName;
    if (extra && !base.includes(extra)) {
      base.unshift(extra);
    }
    return base;
  }, [packageParam, selectedPackageName]);

  const eventTypeSelectOptions = useMemo(() => {
    const base = [...EVENT_TYPES] as string[];
    if (defaultEventType && !base.includes(defaultEventType)) {
      base.unshift(defaultEventType);
    }
    return base;
  }, [defaultEventType]);

  return (
    <div className="space-y-8">
      {/* Progress Steps Bar */}
      <div className="mx-auto max-w-3xl border border-[#98845E]/35 bg-white p-4">
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div
            className={`py-2 font-semibold uppercase tracking-[0.14em] border-b-2 ${
              step === "form"
                ? "border-[#4C5039] text-[#4C5039]"
                : "border-[#98845E]/30 text-[#5A5E4B]"
            }`}
          >
            1. Event &amp; Menu
          </div>
          <div
            className={`py-2 font-semibold uppercase tracking-[0.14em] border-b-2 ${
              step === "review"
                ? "border-[#4C5039] text-[#4C5039]"
                : "border-[#98845E]/30 text-[#5A5E4B]"
            }`}
          >
            2. Review Summary
          </div>
          <div
            className={`py-2 font-semibold uppercase tracking-[0.14em] border-b-2 ${
              step === "submitted"
                ? "border-[#4C5039] text-[#4C5039]"
                : "border-[#98845E]/30 text-[#5A5E4B]"
            }`}
          >
            3. WhatsApp &amp; Confirm
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === "form" && (
          <motion.div
            key="booking-form"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start"
          >
            {/* Left: Main Booking Form */}
            <form
              onSubmit={handleSubmit(handleReviewStep)}
              className="lg:col-span-7 editorial-card p-6 sm:p-9 space-y-6"
              noValidate
            >
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#98845E]">
                  Event Enquiry Form
                </span>
                <h2 className="mt-1 font-serif text-3xl font-medium text-[#23261A]">
                  Tell Us About Your Celebration
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#4C5039] mb-1.5">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    placeholder="Your full name"
                    {...register("customerName")}
                    className="w-full border border-[#98845E]/40 bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#4C5039] focus:outline-none"
                  />
                  {errors.customerName && (
                    <p className="mt-1 text-xs text-red-700">
                      {errors.customerName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#4C5039] mb-1.5">
                    WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    placeholder="10-digit WhatsApp number"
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
                    placeholder="name@example.com"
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
                    {eventTypeSelectOptions.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#4C5039] mb-1.5">
                    Event Date *
                  </label>
                  <input
                    type="date"
                    {...register("eventDate")}
                    className="w-full border border-[#98845E]/40 bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#4C5039] focus:outline-none"
                  />
                  {errors.eventDate && (
                    <p className="mt-1 text-xs text-red-700">
                      {errors.eventDate.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#4C5039] mb-1.5">
                    Expected Guests *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50000}
                    {...register("guestCount")}
                    className="w-full border border-[#98845E]/40 bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#4C5039] focus:outline-none"
                  />
                  {errors.guestCount && (
                    <p className="mt-1 text-xs text-red-700">
                      {errors.guestCount.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#4C5039] mb-1.5">
                    Estimated Budget (Opt.)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., ₹2L – ₹4L"
                    {...register("estimatedBudget")}
                    className="w-full border border-[#98845E]/40 bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#4C5039] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#4C5039] mb-1.5">
                    Event Location / Venue *
                  </label>
                  <input
                    type="text"
                    placeholder="Auditorium, hall, or town"
                    {...register("eventLocation")}
                    className="w-full border border-[#98845E]/40 bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#4C5039] focus:outline-none"
                  />
                  {errors.eventLocation && (
                    <p className="mt-1 text-xs text-red-700">
                      {errors.eventLocation.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#4C5039] mb-1.5">
                    Preferred Catering Option *
                  </label>
                  <select
                    {...register("cateringOption")}
                    className="w-full border border-[#98845E]/40 bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#4C5039] focus:outline-none"
                  >
                    {cateringSelectOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#4C5039] mb-1.5">
                  Decoration &amp; Stage Requirements
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe floral palette, stage size, entrance decor, lighting, or seating preferences..."
                  {...register("decorationRequirements")}
                  className="w-full border border-[#98845E]/40 bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#4C5039] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#4C5039] mb-1.5">
                  Additional Requirements / Custom Event Notes
                </label>
                <textarea
                  rows={3}
                  placeholder="Timings, vegetarian counter setup, photography coordination, or anything else we should know..."
                  {...register("additionalRequirements")}
                  className="w-full border border-[#98845E]/40 bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#4C5039] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 border border-[#98845E] bg-[#4C5039] px-6 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF7F2] hover:bg-[#383B29] transition-colors"
              >
                <ClipboardCheck className="h-4 w-4 text-[#D6C5B5]" />
                <span>Review Booking Summary</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Right: Carried-over Selected Food Menu & Suggestions */}
            <aside className="lg:col-span-5 border border-[#98845E]/45 bg-white p-6 sm:p-7 space-y-6">
              <div className="flex items-start justify-between gap-4 border-b border-[#98845E]/25 pb-4">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#98845E]">
                    Carried From Menu
                  </span>
                  <h3 className="font-serif text-2xl font-medium text-[#23261A]">
                    Selected Food Menu ({selectedItems.length})
                  </h3>
                </div>
                <Link
                  href="/menu"
                  className="inline-flex items-center gap-1.5 border border-[#98845E]/50 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4C5039] hover:bg-[#EFE8DF]"
                >
                  <UtensilsCrossed className="h-3 w-3" />
                  <span>Edit Menu</span>
                </Link>
              </div>

              {selectedItems.length === 0 ? (
                <div className="border border-dashed border-[#98845E]/40 bg-[#FAF7F2] p-5 text-center space-y-2">
                  <p className="text-sm text-[#5A5E4B]">
                    No individual dishes selected yet.
                  </p>
                  <Link
                    href="/menu"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#4C5039] underline"
                  >
                    <span>Browse 15 Food Categories</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
                  {selectedItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 border border-[#98845E]/25 bg-[#FAF7F2] p-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#23261A] truncate">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-[#5A5E4B]">
                          {item.categoryName}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="border border-[#98845E]/40 bg-white p-1 text-[#4C5039]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-6 text-center font-mono text-xs">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="border border-[#98845E]/40 bg-white p-1 text-[#4C5039]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="ml-1 p-1 text-[#5A5E4B] hover:text-red-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {hasPricedItems && (
                <div className="flex items-center justify-between border-t border-[#98845E]/20 pt-3 text-xs">
                  <span className="text-[#5A5E4B]">Estimated Priced Items</span>
                  <span className="font-serif text-lg font-semibold text-[#4C5039]">
                    ₹{pricedEstimatedTotal.toLocaleString("en-IN")}
                    {hasUnpricedItems ? " + Custom Quote" : ""}
                  </span>
                </div>
              )}

              {/* Special Food Suggestions Section */}
              <div className="border-t border-[#98845E]/30 pt-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#4C5039]">
                    <Sparkles className="h-3.5 w-3.5 text-[#98845E]" />
                    <span>Special Food Suggestions ({suggestions.length})</span>
                  </span>
                </div>

                {suggestions.length > 0 && (
                  <div className="space-y-2">
                    {suggestions.map((s) => (
                      <div
                        key={s.id}
                        className="flex items-start justify-between gap-2 border border-[#98845E]/30 bg-[#EFE8DF]/65 p-2.5 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#23261A]">{s.name}</p>
                          <p className="text-[#5A5E4B]">{s.category}</p>
                          {s.preparationNotes && (
                            <p className="italic text-[#4C5039]">
                              {s.preparationNotes}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeSuggestion(s.id)}
                          className="text-[#5A5E4B] hover:text-red-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="space-y-2 pt-1">
                  <input
                    type="text"
                    value={inlineSugName}
                    onChange={(e) => setInlineSugName(e.target.value)}
                    placeholder="Suggest an unavailable dish..."
                    className="w-full border border-[#98845E]/35 bg-[#FAF7F2] px-3 py-2 text-xs focus:border-[#4C5039] focus:outline-none"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={inlineSugNotes}
                      onChange={(e) => setInlineSugNotes(e.target.value)}
                      placeholder="Prep note (optional)"
                      className="flex-1 border border-[#98845E]/35 bg-[#FAF7F2] px-3 py-2 text-xs focus:border-[#4C5039] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddInlineSuggestion}
                      className="border border-[#98845E] bg-[#EFE8DF] px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#4C5039] hover:bg-[#4C5039] hover:text-[#FAF7F2] transition-colors"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            </aside>
          </motion.div>
        )}

        {step === "review" && reviewData && (
          <motion.div
            key="booking-review"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="mx-auto max-w-4xl double-gold-frame bg-white p-7 sm:p-10 space-y-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#98845E]/30 pb-5">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#98845E]">
                  Final Review
                </span>
                <h2 className="mt-1 font-serif text-3xl font-medium text-[#23261A]">
                  Confirm Your Event Enquiry Summary
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setStep("form")}
                className="inline-flex items-center gap-1.5 border border-[#98845E]/50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#4C5039] hover:bg-[#EFE8DF]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Edit Details</span>
              </button>
            </div>

            {submitError && (
              <div className="border border-red-300 bg-red-50 p-4 text-sm text-red-800">
                {submitError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              <div className="border border-[#98845E]/25 bg-[#FAF7F2] p-5 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#98845E]">
                  Contact Information
                </h3>
                <p>
                  <strong className="text-[#23261A]">Name:</strong>{" "}
                  {reviewData.customerName}
                </p>
                <p>
                  <strong className="text-[#23261A]">WhatsApp:</strong>{" "}
                  {reviewData.whatsappNumber}
                </p>
                {reviewData.email && (
                  <p>
                    <strong className="text-[#23261A]">Email:</strong>{" "}
                    {reviewData.email}
                  </p>
                )}
              </div>

              <div className="border border-[#98845E]/25 bg-[#FAF7F2] p-5 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#98845E]">
                  Event Schedule &amp; Scope
                </h3>
                <p>
                  <strong className="text-[#23261A]">Event Type:</strong>{" "}
                  {reviewData.eventType}
                </p>
                <p>
                  <strong className="text-[#23261A]">Event Date:</strong>{" "}
                  {reviewData.eventDate}
                </p>
                <p>
                  <strong className="text-[#23261A]">Location:</strong>{" "}
                  {reviewData.eventLocation}
                </p>
                <p>
                  <strong className="text-[#23261A]">Expected Guests:</strong>{" "}
                  {reviewData.guestCount}
                </p>
                <p>
                  <strong className="text-[#23261A]">Catering Option:</strong>{" "}
                  {reviewData.cateringOption}
                </p>
                {reviewData.estimatedBudget && (
                  <p>
                    <strong className="text-[#23261A]">Estimated Budget:</strong>{" "}
                    {reviewData.estimatedBudget}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              <div className="border border-[#98845E]/25 bg-[#FAF7F2] p-5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#98845E] mb-3">
                  Selected Food Menu ({selectedItems.length})
                </h3>
                {selectedItems.length > 0 ? (
                  <ul className="space-y-1.5 text-[#23261A]">
                    {selectedItems.map((i) => (
                      <li key={i.id}>
                        • {i.name} {i.quantity > 1 ? `(Qty: ${i.quantity})` : ""}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[#5A5E4B]">
                    No individual dishes added (open to package consultation).
                  </p>
                )}
              </div>

              <div className="border border-[#98845E]/25 bg-[#FAF7F2] p-5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#98845E] mb-3">
                  Special Food Suggestions ({suggestions.length})
                </h3>
                {suggestions.length > 0 ? (
                  <ul className="space-y-1.5 text-[#23261A]">
                    {suggestions.map((s) => (
                      <li key={s.id}>
                        • {s.name} [{s.category}]
                        {s.preparationNotes ? ` — ${s.preparationNotes}` : ""}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[#5A5E4B]">None added.</p>
                )}
              </div>
            </div>

            {(reviewData.decorationRequirements ||
              reviewData.additionalRequirements) && (
              <div className="border border-[#98845E]/25 bg-[#FAF7F2] p-5 text-sm space-y-2">
                {reviewData.decorationRequirements && (
                  <p>
                    <strong className="text-[#23261A]">Decoration Notes:</strong>{" "}
                    {reviewData.decorationRequirements}
                  </p>
                )}
                {reviewData.additionalRequirements && (
                  <p>
                    <strong className="text-[#23261A]">Additional Notes:</strong>{" "}
                    {reviewData.additionalRequirements}
                  </p>
                )}
              </div>
            )}

            {/* Honest disclaimer distinguishing enquiry from confirmation */}
            <div className="border border-[#98845E]/40 bg-[#EFE8DF]/75 p-4 text-xs text-[#4C5039] leading-relaxed">
              <strong>Important Note:</strong> Submitting this form registers an official{" "}
              <em>booking enquiry</em>—it does not guarantee confirmed date availability
              until {BRAND.proprietor} and our team review your date, venue, and catering
              requirements with you directly.
            </div>

            {/* Preview WhatsApp Message */}
            <details className="border border-[#98845E]/30 bg-[#FAF7F2] p-4">
              <summary className="cursor-pointer text-xs font-semibold uppercase tracking-[0.16em] text-[#4C5039]">
                Preview Generated WhatsApp Message
              </summary>
              <pre className="mt-3 whitespace-pre-wrap font-sans text-xs text-[#5A5E4B] bg-white p-4 border border-[#98845E]/20">
                {previewWaMessage}
              </pre>
            </details>

            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => submitEnquiry(true)}
                className="flex-1 inline-flex items-center justify-center gap-2 border border-[#256D46] bg-[#256D46] px-6 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#1E5939] disabled:opacity-60 transition-colors"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <MessageCircle className="h-4 w-4" />
                )}
                <span>Submit &amp; Book via WhatsApp</span>
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => submitEnquiry(false)}
                className="flex-1 inline-flex items-center justify-center gap-2 border border-[#98845E] bg-[#4C5039] px-6 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF7F2] hover:bg-[#383B29] disabled:opacity-60 transition-colors"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CalendarCheck className="h-4 w-4 text-[#D6C5B5]" />
                )}
                <span>Submit Booking Enquiry Only</span>
              </button>
            </div>
          </motion.div>
        )}

        {step === "submitted" && submissionResult && (
          <motion.div
            key="booking-submitted"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mx-auto max-w-3xl double-gold-frame bg-white p-8 sm:p-12 text-center space-y-6"
          >
            <div className="mx-auto inline-flex h-14 w-14 items-center justify-center border border-[#98845E] bg-[#EFE8DF] text-[#4C5039]">
              <CheckCircle2 className="h-7 w-7" />
            </div>

            <div>
              <span className="inline-block border border-[#98845E]/50 bg-[#FAF7F2] px-4 py-1 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#4C5039]">
                Enquiry Reference: {submissionResult.referenceCode}
              </span>
              <h2 className="mt-4 font-serif text-3xl sm:text-4xl font-medium text-[#23261A]">
                Your Event Enquiry Has Been Recorded
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#5A5E4B]">
                Thank you for choosing {BRAND.name}. To review and send your prefilled
                menu and event summary directly to {BRAND.proprietor} on WhatsApp, click
                below.
              </p>
            </div>

            <div className="text-left border border-[#98845E]/30 bg-[#FAF7F2] p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#98845E] mb-2">
                Ready-to-Send WhatsApp Message
              </p>
              <pre className="whitespace-pre-wrap font-sans text-xs text-[#23261A] leading-relaxed">
                {submissionResult.whatsappMessage}
              </pre>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <a
                href={submissionResult.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-w-[240px] items-center justify-center gap-2 border border-[#256D46] bg-[#256D46] px-7 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#1E5939] transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Book via WhatsApp ({BRAND.whatsappPrimary})</span>
              </a>

              <Link
                href="/"
                className="inline-flex min-w-[180px] items-center justify-center border border-[#98845E]/50 px-6 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#4C5039] hover:bg-[#EFE8DF] transition-colors"
              >
                Return Home
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowRight,
  Check,
  ChefHat,
  MessageCircle,
  Minus,
  Plus,
  Search,
  Sparkles,
  Trash2,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useMenuSelection } from "@/components/providers/MenuSelectionProvider";
import { buildWhatsAppUrl } from "@/lib/brand";
import type { FoodCategory, FoodItem } from "@/lib/types";

const suggestionSchema = z.object({
  name: z.string().trim().min(2, "Please enter the dish name").max(120),
  category: z.string().trim().min(2, "Please choose a category"),
  description: z.string().trim().max(300).optional(),
  preparationNotes: z.string().trim().max(300).optional(),
});

type SuggestionValues = z.infer<typeof suggestionSchema>;

interface InteractiveMenuClientProps {
  categories: FoodCategory[];
  items: FoodItem[];
}

export function InteractiveMenuClient({
  categories,
  items,
}: InteractiveMenuClientProps) {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "all";

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState("");
  const [dietFilter, setDietFilter] = useState<"all" | "veg" | "nonveg">("all");
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const {
    selectedItems,
    suggestions,
    addItem,
    removeItem,
    updateQuantity,
    getQuantity,
    clearMenu,
    addSuggestion,
    removeSuggestion,
    totalSelectedCount,
    totalUnitsCount,
    pricedEstimatedTotal,
    hasPricedItems,
    hasUnpricedItems,
  } = useMenuSelection();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SuggestionValues>({
    resolver: zodResolver(suggestionSchema),
    defaultValues: {
      category: categories[0]?.name || "Special Kerala Dishes",
    },
  });

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCategory !== "all" && item.categorySlug !== selectedCategory) {
        return false;
      }
      if (dietFilter === "veg" && !item.isVeg) return false;
      if (dietFilter === "nonveg" && item.isVeg) return false;
      if (q) {
        const hay = `${item.name} ${item.description} ${item.categoryName ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, selectedCategory, dietFilter, searchQuery]);

  const onSuggestSubmit = (values: SuggestionValues) => {
    addSuggestion({
      name: values.name,
      category: values.category,
      description: values.description || undefined,
      preparationNotes: values.preparationNotes || undefined,
    });
    reset({
      name: "",
      category: values.category,
      description: "",
      preparationNotes: "",
    });
    setSuggestOpen(false);
  };

  const quickMenuWaHref = useMemo(() => {
    const lines = [
      "Hello A.S Event Management!",
      "",
      "I have curated the following food menu selections and would like to enquire about availability & pricing:",
      "",
      "Selected Food Menu:",
      ...(selectedItems.length
        ? selectedItems.map(
            (i) => `- ${i.name}${i.quantity > 1 ? ` (Qty: ${i.quantity})` : ""}`
          )
        : ["- Open to curated menu recommendations"]),
      "",
      "Special Food Suggestions:",
      ...(suggestions.length
        ? suggestions.map(
            (s) =>
              `- ${s.name} [${s.category}]${
                s.preparationNotes ? ` — ${s.preparationNotes}` : ""
              }`
          )
        : ["None"]),
      "",
      "Thank you!",
    ];
    return buildWhatsAppUrl(lines.join("\n"));
  }, [selectedItems, suggestions]);

  const SelectionPanelContent = (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between border-b border-[#98845E]/30 pb-4">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#98845E]">
            Your Catering Tray
          </span>
          <h2 className="font-serif text-2xl font-medium text-[#23261A]">
            My Selected Menu
          </h2>
        </div>
        {(selectedItems.length > 0 || suggestions.length > 0) && (
          <button
            type="button"
            onClick={clearMenu}
            className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#98845E] hover:text-red-700 transition-colors"
          >
            Clear Dishes
          </button>
        )}
      </div>

      {/* Selected Dishes List */}
      <div className="flex-1 overflow-y-auto py-4 space-y-3 max-h-[380px] pr-1">
        {selectedItems.length === 0 && suggestions.length === 0 ? (
          <div className="border border-dashed border-[#98845E]/40 bg-[#FAF7F2] p-6 text-center">
            <UtensilsCrossed className="mx-auto h-6 w-6 text-[#98845E]/70" />
            <p className="mt-2.5 text-sm font-medium text-[#23261A]">
              Your menu selection is empty
            </p>
            <p className="mt-1 text-xs text-[#5A5E4B]">
              Click &ldquo;Add to Menu&rdquo; on any dish or suggest a custom food item to
              carry it straight into your booking request.
            </p>
          </div>
        ) : (
          <>
            <AnimatePresence initial={false}>
              {selectedItems.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="flex items-start justify-between gap-3 border border-[#98845E]/25 bg-[#FAF7F2] p-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#23261A] truncate">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[#5A5E4B]">
                      {item.categoryName}
                      {typeof item.price === "number"
                        ? ` • ₹${item.price.toLocaleString("en-IN")}${
                            item.unitLabel ? ` ${item.unitLabel}` : ""
                          }`
                        : " • Price on Enquiry"}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      aria-label={`Decrease quantity for ${item.name}`}
                      className="border border-[#98845E]/40 bg-white p-1 text-[#4C5039] hover:bg-[#EFE8DF]"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-6 text-center font-mono text-xs font-medium">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      aria-label={`Increase quantity for ${item.name}`}
                      className="border border-[#98845E]/40 bg-white p-1 text-[#4C5039] hover:bg-[#EFE8DF]"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="ml-1 p-1 text-[#5A5E4B] hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {suggestions.length > 0 && (
              <div className="pt-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#98845E] mb-2">
                  Custom Food Suggestions ({suggestions.length})
                </p>
                <div className="space-y-2">
                  {suggestions.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-start justify-between gap-2 border border-[#98845E]/35 bg-[#EFE8DF]/70 p-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#23261A]">
                          {s.name}
                        </p>
                        <p className="text-[11px] text-[#5A5E4B]">{s.category}</p>
                        {s.preparationNotes && (
                          <p className="mt-1 text-[11px] italic text-[#4C5039]">
                            Prep: {s.preparationNotes}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeSuggestion(s.id)}
                        aria-label={`Remove suggestion ${s.name}`}
                        className="p-1 text-[#5A5E4B] hover:text-red-700"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Pricing Summary & Actions */}
      <div className="border-t border-[#98845E]/30 pt-4 space-y-3">
        <div className="flex items-center justify-between text-xs text-[#5A5E4B]">
          <span>Selected Dishes</span>
          <span className="font-mono font-semibold text-[#23261A]">
            {totalSelectedCount} items ({totalUnitsCount} qty)
          </span>
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className="text-[#5A5E4B]">Estimated Pricing</span>
          {hasPricedItems ? (
            <span className="font-serif text-lg font-semibold text-[#4C5039]">
              ₹{pricedEstimatedTotal.toLocaleString("en-IN")}
              {hasUnpricedItems ? " + Custom Quote" : ""}
            </span>
          ) : (
            <span className="font-medium text-[#4C5039]">Custom Quote on Enquiry</span>
          )}
        </div>

        <div className="flex flex-col gap-2.5 pt-1">
          <Link
            href="/booking"
            className="inline-flex w-full items-center justify-center gap-2 border border-[#98845E] bg-[#4C5039] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF7F2] hover:bg-[#383B29] transition-colors"
          >
            <span>Proceed to Event Booking</span>
            <ArrowRight className="h-4 w-4" />
          </Link>

          <a
            href={quickMenuWaHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 border border-[#256D46]/50 bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#256D46] hover:bg-[#256D46] hover:text-white transition-colors"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>Share Menu via WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      {/* Search, Diet Filter & Suggest Button Bar */}
      <div className="mb-8 border border-[#98845E]/35 bg-white p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98845E]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dishes, biriyani, sadya, starters, juices..."
              className="w-full border border-[#98845E]/35 bg-[#FAF7F2] py-2.5 pl-10 pr-4 text-sm focus:border-[#4C5039] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {(
              [
                { id: "all", label: "All Dishes" },
                { id: "veg", label: "Vegetarian" },
                { id: "nonveg", label: "Non-Veg" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDietFilter(opt.id)}
                className={`border px-3.5 py-2 text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
                  dietFilter === opt.id
                    ? "border-[#98845E] bg-[#4C5039] text-[#FAF7F2]"
                    : "border-[#98845E]/35 bg-[#FAF7F2] text-[#4C5039] hover:bg-[#EFE8DF]"
                }`}
              >
                {opt.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setSuggestOpen(true)}
              className="inline-flex items-center gap-2 border border-[#98845E] bg-[#EFE8DF] px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#4C5039] hover:bg-[#98845E] hover:text-[#FAF7F2] transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Suggest a Food Item</span>
            </button>
          </div>
        </div>

        {/* 15 Category Horizontal Scroll / Wrap Pills */}
        <div className="mt-4 pt-4 border-t border-[#98845E]/20 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              selectedCategory === "all"
                ? "border-[#4C5039] bg-[#4C5039] text-[#FAF7F2]"
                : "border-[#98845E]/30 bg-[#FAF7F2] text-[#4C5039] hover:border-[#98845E]"
            }`}
          >
            All Categories ({items.length})
          </button>
          {categories.map((cat) => {
            const active = selectedCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-[#4C5039] bg-[#4C5039] text-[#FAF7F2]"
                    : "border-[#98845E]/30 bg-[#FAF7F2] text-[#4C5039] hover:border-[#98845E]"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Dishes Grid + Sticky Desktop Selection Panel */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-8">
          {filteredItems.length === 0 ? (
            <div className="border border-[#98845E]/35 bg-white p-12 text-center space-y-4">
              <ChefHat className="mx-auto h-8 w-8 text-[#98845E]" />
              <h3 className="font-serif text-2xl font-medium text-[#23261A]">
                No Matching Dishes Found
              </h3>
              <p className="text-sm text-[#5A5E4B] max-w-md mx-auto">
                Looking for a specific Kerala specialty or family favorite? Suggest it directly
                for custom preparation.
              </p>
              <button
                type="button"
                onClick={() => setSuggestOpen(true)}
                className="inline-flex items-center gap-2 border border-[#98845E] bg-[#4C5039] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF7F2]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Suggest a Food Item</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {filteredItems.map((item) => {
                const qty = getQuantity(item.id);
                const selected = qty > 0;
                return (
                  <motion.article
                    key={item.id}
                    layout
                    className={`editorial-card flex flex-col justify-between overflow-hidden ${
                      selected ? "ring-1 ring-[#4C5039]" : ""
                    }`}
                  >
                    <div>
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFE8DF]">
                        <Image
                          src={item.imageUrl}
                          alt={item.name}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover"
                        />
                        <div className="absolute left-3 top-3 flex items-center gap-2">
                          <span className="border border-[#98845E]/70 bg-[#FAF7F2]/95 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4C5039]">
                            {item.categoryName}
                          </span>
                        </div>
                        <span
                          title={item.isVeg ? "Vegetarian" : "Non-Vegetarian"}
                          className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center border border-[#98845E]/60 bg-[#FAF7F2]"
                        >
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${
                              item.isVeg ? "bg-emerald-700" : "bg-amber-800"
                            }`}
                          />
                        </span>
                      </div>

                      <div className="p-5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-serif text-xl font-medium text-[#23261A]">
                            {item.name}
                          </h3>
                        </div>
                        <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#5A5E4B]">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-[#98845E]/20 px-5 py-4 bg-[#FAF7F2]/60">
                      <div>
                        {typeof item.price === "number" ? (
                          <span className="font-serif text-lg font-semibold text-[#4C5039]">
                            ₹{item.price.toLocaleString("en-IN")}
                            {item.unitLabel && (
                              <span className="ml-1 font-sans text-[11px] font-normal text-[#5A5E4B]">
                                {item.unitLabel}
                              </span>
                            )}
                          </span>
                        ) : (
                          <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#98845E]">
                            Price on Enquiry
                          </span>
                        )}
                      </div>

                      {selected ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, qty - 1)}
                            aria-label={`Decrease ${item.name}`}
                            className="border border-[#98845E]/50 bg-white p-2 text-[#4C5039] hover:bg-[#EFE8DF]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-7 text-center font-mono text-xs font-semibold text-[#23261A]">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, qty + 1)}
                            aria-label={`Increase ${item.name}`}
                            className="border border-[#98845E]/50 bg-white p-2 text-[#4C5039] hover:bg-[#EFE8DF]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                          <span className="ml-1 inline-flex h-8 items-center bg-[#4C5039] px-2.5 text-[10px] font-semibold uppercase tracking-wider text-[#FAF7F2]">
                            <Check className="h-3 w-3 mr-1" />
                            Added
                          </span>
                        </div>
                      ) : (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => addItem(item)}
                          className="inline-flex items-center gap-1.5 border border-[#98845E] bg-[#4C5039] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF7F2] hover:bg-[#383B29] transition-colors"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add to Menu</span>
                        </motion.button>
                      )}
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>

        {/* Desktop Sticky My Selected Menu */}
        <aside className="hidden lg:block lg:col-span-4 sticky top-28 border border-[#98845E]/50 bg-white p-6 shadow-sm">
          {SelectionPanelContent}
        </aside>
      </div>

      {/* Mobile Floating "My Selected Menu" Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[#98845E]/60 bg-[#FAF7F2] px-4 py-3 shadow-lg">
        <div className="flex items-center justify-between gap-3 max-w-xl mx-auto">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="flex h-9 w-9 items-center justify-center border border-[#98845E] bg-[#4C5039] text-[#FAF7F2]">
              <UtensilsCrossed className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4C5039]">
                My Selected Menu
              </p>
              <p className="text-xs text-[#5A5E4B]">
                {totalSelectedCount} dishes • {suggestions.length} suggestions
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="border border-[#98845E]/50 px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#4C5039]"
            >
              Review
            </button>
            <Link
              href="/booking"
              className="border border-[#98845E] bg-[#4C5039] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF7F2]"
            >
              Book
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Selected Menu Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden fixed inset-0 z-50 bg-[#23261A]/75 flex items-end"
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-h-[85vh] bg-white p-6 overflow-y-auto border-t-2 border-[#98845E]"
            >
              <div className="flex justify-end mb-2">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close selected menu"
                  className="border border-[#98845E]/40 p-1.5 text-[#4C5039]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {SelectionPanelContent}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Suggest a Food Item Modal */}
      <AnimatePresence>
        {suggestOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSuggestOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#23261A]/75 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label="Suggest a Food Item"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg double-gold-frame bg-white p-6 sm:p-8 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#98845E]/25 pb-4">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#98845E]">
                    Custom Culinary Request
                  </span>
                  <h3 className="mt-1 font-serif text-2xl font-medium text-[#23261A]">
                    Suggest a Food Item
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSuggestOpen(false)}
                  aria-label="Close modal"
                  className="border border-[#98845E]/40 p-1.5 text-[#4C5039] hover:bg-[#EFE8DF]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form
                onSubmit={handleSubmit(onSuggestSubmit)}
                className="mt-5 space-y-4"
                noValidate
              >
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#4C5039] mb-1.5">
                    Food Item Name *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Kozhikode Mutton Biriyani / Pathiri & Mutton Stew"
                    {...register("name")}
                    className="w-full border border-[#98845E]/40 bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#4C5039] focus:outline-none"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-red-700">{errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#4C5039] mb-1.5">
                    Food Category *
                  </label>
                  <select
                    {...register("category")}
                    className="w-full border border-[#98845E]/40 bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#4C5039] focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.slug} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                    <option value="Other / Custom Dish">Other / Custom Dish</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#4C5039] mb-1.5">
                    Optional Description
                  </label>
                  <input
                    type="text"
                    placeholder="Style, regional variation, or accompaniment"
                    {...register("description")}
                    className="w-full border border-[#98845E]/40 bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#4C5039] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#4C5039] mb-1.5">
                    Special Preparation Requirements
                  </label>
                  <textarea
                    rows={3}
                    placeholder="e.g., Mild spice, less oil, coconut oil only, live counter service..."
                    {...register("preparationNotes")}
                    className="w-full border border-[#98845E]/40 bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#4C5039] focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSuggestOpen(false)}
                    className="border border-[#98845E]/40 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#4C5039]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="border border-[#98845E] bg-[#4C5039] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF7F2] hover:bg-[#383B29]"
                  >
                    Add Suggestion to Booking
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

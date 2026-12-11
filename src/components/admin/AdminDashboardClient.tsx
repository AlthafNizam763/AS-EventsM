"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  CalendarCheck,
  ChefHat,
  ExternalLink,
  ImagePlus,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageSquareQuote,
  Package,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
  UtensilsCrossed,
} from "lucide-react";
import { ASLogo } from "@/components/brand/ASLogo";
import type {
  CateringPackage,
  EnquiryRecord,
  EnquiryStatus,
  FoodCategory,
  FoodItem,
  GalleryItem,
  ServiceItem,
  Testimonial,
} from "@/lib/types";

type AdminTab = "overview" | "enquiries" | "food" | "events";

interface OverviewData {
  stats: {
    totalEnquiries: number;
    bookingRequests: number;
    pendingCount: number;
    confirmedCount: number;
    foodItemCount: number;
    categoryCount: number;
    packageCount: number;
    galleryCount: number;
  };
  popularEventCategories: Array<{ name: string; count: number }>;
  recentEnquiries: EnquiryRecord[];
}

const STATUS_OPTIONS: EnquiryStatus[] = [
  "Pending",
  "Contacted",
  "Confirmed",
  "Completed",
  "Cancelled",
];

const STATUS_BADGE: Record<EnquiryStatus, string> = {
  Pending: "bg-amber-100 text-amber-900 border-amber-300",
  Contacted: "bg-sky-100 text-sky-900 border-sky-300",
  Confirmed: "bg-emerald-100 text-emerald-900 border-emerald-300",
  Completed: "bg-[#EFE8DF] text-[#4C5039] border-[#98845E]",
  Cancelled: "bg-red-100 text-red-900 border-red-300",
};

export function AdminDashboardClient({
  initialAuthenticated,
}: {
  initialAuthenticated: boolean;
}) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>("overview");
  const [loading, setLoading] = useState(false);

  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [categories, setCategories] = useState<FoodCategory[]>([]);
  const [foodItems, setFoodItems] = useState<FoodItem[]>([]);
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);

  // New Food Form State
  const [newFood, setNewFood] = useState({
    name: "",
    categorySlug: "welcome-drinks",
    description: "",
    imageUrl: "/images/service-catering.jpg",
    price: "",
    unitLabel: "per plate",
    isVeg: true,
  });
  const [newCategoryName, setNewCategoryName] = useState("");
  const [editingPriceId, setEditingPriceId] = useState<number | null>(null);
  const [editingPriceValue, setEditingPriceValue] = useState("");

  // New Gallery / Package / Testimonial State
  const [newGallery, setNewGallery] = useState({
    title: "",
    category: "Weddings",
    location: "Ayoor, Kollam",
    description: "",
    imageUrl: "/images/hero-wedding.jpg",
  });
  const [newPkg, setNewPkg] = useState({
    name: "",
    category: "Weddings",
    description: "",
    pricePerPerson: "",
    minGuests: "100",
    highlightsText: "",
    imageUrl: "/images/service-catering.jpg",
  });
  const [newTestimonial, setNewTestimonial] = useState({
    clientName: "",
    eventType: "Wedding Reception",
    location: "Kollam, Kerala",
    quote: "",
    rating: "5",
  });

  const [uploadingImage, setUploadingImage] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3500);
  };

  const loadAllAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [ovRes, enqRes, foodRes, contentRes] = await Promise.all([
        fetch("/api/admin/overview"),
        fetch("/api/admin/enquiries"),
        fetch("/api/admin/food"),
        fetch("/api/admin/content"),
      ]);
      if (ovRes.status === 401) {
        setAuthenticated(false);
        return;
      }
      const [ov, enq, food, content] = await Promise.all([
        ovRes.json(),
        enqRes.json(),
        foodRes.json(),
        contentRes.json(),
      ]);
      setOverview(ov);
      setEnquiries(enq.enquiries || []);
      setCategories(food.categories || []);
      setFoodItems(food.items || []);
      setPackages(content.packages || []);
      setServices(content.services || []);
      setGallery(content.gallery || []);
      setTestimonials(content.testimonials || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    let cancelled = false;
    (async () => {
      try {
        const [ovRes, enqRes, foodRes, contentRes] = await Promise.all([
          fetch("/api/admin/overview"),
          fetch("/api/admin/enquiries"),
          fetch("/api/admin/food"),
          fetch("/api/admin/content"),
        ]);
        if (cancelled) return;
        if (ovRes.status === 401) {
          setAuthError("Session could not be verified. Please sign in again.");
          setAuthenticated(false);
          return;
        }
        const [ov, enq, food, content] = await Promise.all([
          ovRes.json(),
          enqRes.json(),
          foodRes.json(),
          contentRes.json(),
        ]);
        if (cancelled) return;
        setOverview(ov);
        setEnquiries(enq.enquiries || []);
        setCategories(food.categories || []);
        setFoodItems(food.items || []);
        setPackages(content.packages || []);
        setServices(content.services || []);
        setGallery(content.gallery || []);
        setTestimonials(content.testimonials || []);
      } catch {
        // Ignore transient load error
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authenticated]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Invalid credentials");
        return;
      }
      setAuthenticated(true);
      setPassword("");
    } catch {
      setAuthError("Unable to reach authentication service.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthenticated(false);
  };

  const handleUploadImage = async (
    file: File,
    onSuccess: (url: string) => void
  ) => {
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Image upload failed");
        return;
      }
      onSuccess(data.url);
      showToast("Image uploaded successfully.");
    } finally {
      setUploadingImage(false);
    }
  };

  const updateEnquiryStatus = async (
    id: number,
    status: EnquiryStatus,
    adminNotes?: string
  ) => {
    await fetch("/api/admin/enquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status, adminNotes }),
    });
    showToast(`Enquiry status updated to ${status}`);
    loadAllAdminData();
  };

  const deleteEnquiry = async (id: number) => {
    await fetch(`/api/admin/enquiries?id=${id}`, { method: "DELETE" });
    showToast("Enquiry deleted.");
    loadAllAdminData();
  };

  const createFoodItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFood.name.trim()) return;
    const priceNum =
      newFood.price.trim() === "" ? null : Number(newFood.price.trim());
    const res = await fetch("/api/admin/food", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "item",
        name: newFood.name,
        categorySlug: newFood.categorySlug,
        description: newFood.description,
        imageUrl: newFood.imageUrl,
        price: Number.isFinite(priceNum) ? priceNum : null,
        unitLabel: newFood.unitLabel || null,
        isVeg: newFood.isVeg,
        isAvailable: true,
      }),
    });
    if (res.ok) {
      setNewFood({
        name: "",
        categorySlug: newFood.categorySlug,
        description: "",
        imageUrl: "/images/service-catering.jpg",
        price: "",
        unitLabel: "per plate",
        isVeg: true,
      });
      showToast("Food item added.");
      loadAllAdminData();
    }
  };

  const createFoodCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    const res = await fetch("/api/admin/food", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "category",
        name: newCategoryName,
        sortOrder: categories.length + 1,
      }),
    });
    if (res.ok) {
      setNewCategoryName("");
      showToast("Food category added.");
      loadAllAdminData();
    }
  };

  const toggleFoodAvailability = async (item: FoodItem) => {
    await fetch("/api/admin/food", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: item.id,
        isAvailable: !item.isAvailable,
        price: item.price,
      }),
    });
    loadAllAdminData();
  };

  const saveFoodPrice = async (item: FoodItem) => {
    const val =
      editingPriceValue.trim() === "" ? null : Number(editingPriceValue.trim());
    await fetch("/api/admin/food", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: item.id,
        price: val !== null && Number.isFinite(val) ? val : null,
      }),
    });
    setEditingPriceId(null);
    showToast("Price updated.");
    loadAllAdminData();
  };

  const deleteFoodItem = async (id: number) => {
    await fetch(`/api/admin/food?id=${id}`, { method: "DELETE" });
    showToast("Food item removed.");
    loadAllAdminData();
  };

  const createGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGallery.title.trim()) return;
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity: "gallery", ...newGallery }),
    });
    if (res.ok) {
      setNewGallery({
        title: "",
        category: "Weddings",
        location: "Ayoor, Kollam",
        description: "",
        imageUrl: "/images/hero-wedding.jpg",
      });
      showToast("Gallery image published.");
      loadAllAdminData();
    }
  };

  const createPackage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPkg.name.trim()) return;
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity: "package", ...newPkg }),
    });
    if (res.ok) {
      setNewPkg({
        name: "",
        category: "Weddings",
        description: "",
        pricePerPerson: "",
        minGuests: "100",
        highlightsText: "",
        imageUrl: "/images/service-catering.jpg",
      });
      showToast("Package saved.");
      loadAllAdminData();
    }
  };

  const createTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTestimonial.clientName.trim() || !newTestimonial.quote.trim()) return;
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity: "testimonial", ...newTestimonial }),
    });
    if (res.ok) {
      setNewTestimonial({
        clientName: "",
        eventType: "Wedding Reception",
        location: "Kollam, Kerala",
        quote: "",
        rating: "5",
      });
      showToast("Testimonial added.");
      loadAllAdminData();
    }
  };

  const deleteContent = async (
    entity: "package" | "gallery" | "testimonial" | "service",
    id: number
  ) => {
    await fetch(`/api/admin/content?entity=${entity}&id=${id}`, {
      method: "DELETE",
    });
    showToast("Item deleted.");
    loadAllAdminData();
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-4">
        <div className="w-full max-w-md double-gold-frame bg-white p-8 sm:p-10 space-y-6 shadow-xl">
          <div className="text-center space-y-3">
            <ASLogo className="justify-center" />
            <div className="inline-flex items-center gap-1.5 border border-[#98845E]/40 bg-[#EFE8DF] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#4C5039]">
              <Lock className="h-3 w-3" />
              <span>Protected Admin Portal</span>
            </div>
            <h1 className="font-serif text-3xl font-medium text-[#23261A]">
              Administrator Sign In
            </h1>
          </div>

          {authError && (
            <div className="border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#4C5039] mb-1.5">
                Admin Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter administrator password"
                className="w-full border border-[#98845E]/50 bg-[#FAF7F2] px-4 py-3 text-sm focus:border-[#4C5039] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full border border-[#98845E] bg-[#4C5039] py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF7F2] hover:bg-[#383B29] transition-colors"
            >
              {loggingIn ? "Verifying..." : "Access Dashboard"}
            </button>
          </form>

          <div className="border-t border-[#98845E]/25 pt-4 text-center space-y-2">
            <p className="text-[11px] text-[#5A5E4B]">
              Configurable via <code className="font-mono">ADMIN_PASSWORD</code>{" "}
              environment variable.
            </p>
            <Link
              href="/"
              className="inline-block text-xs font-medium text-[#4C5039] underline"
            >
              Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#23261A]">
      {/* Top Admin Header */}
      <header className="border-b border-[#98845E]/35 bg-[#383B29] text-[#FAF7F2]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 py-4">
          <div className="flex items-center gap-4">
            <ASLogo variant="light" compact />
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#D6C5B5]">
                A.S Event Management
              </p>
              <h1 className="font-serif text-xl sm:text-2xl font-medium">
                Operations &amp; Menu Admin
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={loadAllAdminData}
              className="inline-flex items-center gap-1.5 border border-[#D6C5B5]/40 px-3 py-2 text-xs uppercase tracking-[0.14em] text-[#D6C5B5] hover:text-white"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 border border-[#D6C5B5]/40 px-3 py-2 text-xs uppercase tracking-[0.14em] text-[#D6C5B5] hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">View Site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 border border-[#98845E] bg-[#4C5039] px-3.5 py-2 text-xs uppercase tracking-[0.14em] text-[#FAF7F2] hover:bg-[#98845E]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-wrap gap-1 border-t border-[#98845E]/25">
          {(
            [
              { id: "overview", label: "Dashboard Overview", icon: LayoutDashboard },
              {
                id: "enquiries",
                label: `Enquiries (${enquiries.length})`,
                icon: CalendarCheck,
              },
              {
                id: "food",
                label: `Food Menu (${foodItems.length})`,
                icon: UtensilsCrossed,
              },
              { id: "events", label: "Packages, Gallery & Reviews", icon: Package },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-3 text-xs font-semibold uppercase tracking-[0.15em] border-b-2 transition-colors ${
                  active
                    ? "border-[#D6C5B5] text-[#FAF7F2] bg-[#4C5039]/60"
                    : "border-transparent text-[#D6C5B5]/75 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 border border-[#98845E] bg-[#4C5039] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF7F2] shadow-lg">
          {toast}
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-8">
        {/* TAB 1: OVERVIEW */}
        {tab === "overview" && overview && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                { label: "Total Enquiries", val: overview.stats.totalEnquiries },
                { label: "Booking Requests", val: overview.stats.bookingRequests },
                { label: "Pending Review", val: overview.stats.pendingCount },
                { label: "Confirmed Events", val: overview.stats.confirmedCount },
              ].map((card) => (
                <div
                  key={card.label}
                  className="border border-[#98845E]/35 bg-white p-6"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#98845E]">
                    {card.label}
                  </p>
                  <p className="mt-2 font-serif text-4xl font-semibold text-[#4C5039]">
                    {card.val}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8 border border-[#98845E]/35 bg-white p-6">
                <div className="flex items-center justify-between border-b border-[#98845E]/25 pb-3 mb-4">
                  <h2 className="font-serif text-2xl font-medium">
                    Recent Booking &amp; Contact Enquiries
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab("enquiries")}
                    className="text-xs font-semibold uppercase tracking-[0.14em] text-[#98845E] hover:underline"
                  >
                    Manage All
                  </button>
                </div>

                {overview.recentEnquiries.length === 0 ? (
                  <p className="text-sm text-[#5A5E4B] py-6">
                    No customer enquiries yet. New submissions from Booking and Contact pages
                    will appear here automatically.
                  </p>
                ) : (
                  <div className="divide-y divide-[#98845E]/20">
                    {overview.recentEnquiries.map((e) => (
                      <div
                        key={e.id}
                        className="py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm"
                      >
                        <div>
                          <p className="font-medium text-[#23261A]">
                            {e.customerName}{" "}
                            <span className="font-mono text-xs text-[#98845E]">
                              ({e.referenceCode})
                            </span>
                          </p>
                          <p className="text-xs text-[#5A5E4B]">
                            {e.eventType} • {e.eventDate} • {e.guestCount} guests
                          </p>
                        </div>
                        <span
                          className={`border px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                            STATUS_BADGE[e.status]
                          }`}
                        >
                          {e.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-4 border border-[#98845E]/35 bg-white p-6 space-y-5">
                <h2 className="font-serif text-2xl font-medium border-b border-[#98845E]/25 pb-3">
                  Popular Event Categories
                </h2>
                {overview.popularEventCategories.length === 0 ? (
                  <p className="text-xs text-[#5A5E4B]">
                    Category breakdown populates as enquiries arrive.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {overview.popularEventCategories.map((cat) => (
                      <div
                        key={cat.name}
                        className="flex items-center justify-between text-sm"
                      >
                        <span>{cat.name}</span>
                        <span className="font-mono font-semibold text-[#4C5039]">
                          {cat.count}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="border-t border-[#98845E]/25 pt-4 text-xs text-[#5A5E4B] space-y-1.5">
                  <p>
                    Active Menu Dishes:{" "}
                    <strong className="text-[#23261A]">
                      {overview.stats.foodItemCount}
                    </strong>{" "}
                    ({overview.stats.categoryCount} categories)
                  </p>
                  <p>
                    Published Packages:{" "}
                    <strong className="text-[#23261A]">
                      {overview.stats.packageCount}
                    </strong>
                  </p>
                  <p>
                    Gallery Photos:{" "}
                    <strong className="text-[#23261A]">
                      {overview.stats.galleryCount}
                    </strong>
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ENQUIRY MANAGEMENT */}
        {tab === "enquiries" && (
          <div className="space-y-4">
            <h2 className="font-serif text-3xl font-medium">
              Customer Enquiries &amp; Booking Requests
            </h2>

            {enquiries.length === 0 ? (
              <div className="border border-[#98845E]/35 bg-white p-12 text-center text-sm text-[#5A5E4B]">
                No booking enquiries submitted yet.
              </div>
            ) : (
              <div className="space-y-5">
                {enquiries.map((enq) => (
                  <article
                    key={enq.id}
                    className="border border-[#98845E]/40 bg-white p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#98845E]/20 pb-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-mono text-xs font-semibold text-[#98845E]">
                            {enq.referenceCode}
                          </span>
                          <span
                            className={`border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                              STATUS_BADGE[enq.status]
                            }`}
                          >
                            {enq.status}
                          </span>
                          <span className="border border-[#98845E]/30 bg-[#FAF7F2] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#5A5E4B]">
                            {enq.source}
                          </span>
                        </div>
                        <h3 className="mt-1 font-serif text-2xl font-medium">
                          {enq.customerName}
                        </h3>
                        <p className="text-xs text-[#5A5E4B]">
                          WhatsApp: <strong>{enq.whatsappNumber}</strong>
                          {enq.email ? ` • ${enq.email}` : ""} • Submitted:{" "}
                          {enq.createdAt}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={enq.status}
                          onChange={(e) =>
                            updateEnquiryStatus(
                              enq.id,
                              e.target.value as EnquiryStatus
                            )
                          }
                          aria-label={`Update status for ${enq.referenceCode}`}
                          className="border border-[#98845E]/50 bg-[#FAF7F2] px-3 py-2 text-xs font-semibold uppercase"
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => deleteEnquiry(enq.id)}
                          aria-label="Delete enquiry"
                          className="border border-red-200 p-2 text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                      <div>
                        <span className="uppercase tracking-wider text-[#98845E]">
                          Event Type
                        </span>
                        <p className="font-medium text-sm">{enq.eventType}</p>
                      </div>
                      <div>
                        <span className="uppercase tracking-wider text-[#98845E]">
                          Event Date &amp; Guests
                        </span>
                        <p className="font-medium text-sm">
                          {enq.eventDate} • {enq.guestCount} guests
                        </p>
                      </div>
                      <div>
                        <span className="uppercase tracking-wider text-[#98845E]">
                          Location
                        </span>
                        <p className="font-medium text-sm">{enq.eventLocation}</p>
                      </div>
                      <div>
                        <span className="uppercase tracking-wider text-[#98845E]">
                          Catering / Budget
                        </span>
                        <p className="font-medium text-sm">
                          {enq.cateringOption}
                          {enq.estimatedBudget ? ` (${enq.estimatedBudget})` : ""}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="border border-[#98845E]/20 bg-[#FAF7F2] p-4">
                        <p className="font-semibold uppercase tracking-wider text-[#4C5039] mb-2">
                          Selected Food Menu ({enq.selectedMenu.length})
                        </p>
                        {enq.selectedMenu.length ? (
                          <ul className="space-y-1">
                            {enq.selectedMenu.map((m, idx) => (
                              <li key={`${m.id}-${idx}`}>
                                • {m.name}{" "}
                                {m.quantity > 1 ? `(Qty: ${m.quantity})` : ""}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-[#5A5E4B]">No dishes selected.</p>
                        )}
                      </div>

                      <div className="border border-[#98845E]/20 bg-[#FAF7F2] p-4">
                        <p className="font-semibold uppercase tracking-wider text-[#4C5039] mb-2">
                          Custom Food Suggestions ({enq.foodSuggestions.length})
                        </p>
                        {enq.foodSuggestions.length ? (
                          <ul className="space-y-1">
                            {enq.foodSuggestions.map((s) => (
                              <li key={s.id}>
                                • <strong>{s.name}</strong> [{s.category}]
                                {s.preparationNotes ? ` — ${s.preparationNotes}` : ""}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-[#5A5E4B]">None suggested.</p>
                        )}
                      </div>
                    </div>

                    {(enq.decorationRequirements || enq.additionalRequirements) && (
                      <div className="text-xs text-[#5A5E4B] space-y-1 border-t border-[#98845E]/15 pt-3">
                        {enq.decorationRequirements && (
                          <p>
                            <strong className="text-[#23261A]">Decoration:</strong>{" "}
                            {enq.decorationRequirements}
                          </p>
                        )}
                        {enq.additionalRequirements && (
                          <p>
                            <strong className="text-[#23261A]">Notes:</strong>{" "}
                            {enq.additionalRequirements}
                          </p>
                        )}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: FOOD MENU MANAGEMENT */}
        {tab === "food" && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Add Food Item */}
              <form
                onSubmit={createFoodItem}
                className="lg:col-span-8 border border-[#98845E]/40 bg-white p-6 space-y-4"
              >
                <h2 className="font-serif text-2xl font-medium flex items-center gap-2">
                  <ChefHat className="h-5 w-5 text-[#98845E]" />
                  <span>Add New Food Item</span>
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    placeholder="Dish name *"
                    value={newFood.name}
                    onChange={(e) =>
                      setNewFood((f) => ({ ...f, name: e.target.value }))
                    }
                    className="border border-[#98845E]/40 bg-[#FAF7F2] px-3.5 py-2.5 text-sm"
                  />
                  <select
                    value={newFood.categorySlug}
                    onChange={(e) =>
                      setNewFood((f) => ({ ...f, categorySlug: e.target.value }))
                    }
                    className="border border-[#98845E]/40 bg-[#FAF7F2] px-3.5 py-2.5 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    type="number"
                    min={0}
                    placeholder="Price ₹ (blank = On Enquiry)"
                    value={newFood.price}
                    onChange={(e) =>
                      setNewFood((f) => ({ ...f, price: e.target.value }))
                    }
                    className="border border-[#98845E]/40 bg-[#FAF7F2] px-3.5 py-2.5 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Unit (e.g., per plate)"
                    value={newFood.unitLabel}
                    onChange={(e) =>
                      setNewFood((f) => ({ ...f, unitLabel: e.target.value }))
                    }
                    className="border border-[#98845E]/40 bg-[#FAF7F2] px-3.5 py-2.5 text-sm"
                  />
                  <label className="flex items-center gap-2 border border-[#98845E]/40 bg-[#FAF7F2] px-3.5 py-2.5 text-sm">
                    <input
                      type="checkbox"
                      checked={newFood.isVeg}
                      onChange={(e) =>
                        setNewFood((f) => ({ ...f, isVeg: e.target.checked }))
                      }
                    />
                    <span>Vegetarian Dish</span>
                  </label>
                </div>

                <textarea
                  rows={2}
                  placeholder="Short description..."
                  value={newFood.description}
                  onChange={(e) =>
                    setNewFood((f) => ({ ...f, description: e.target.value }))
                  }
                  className="w-full border border-[#98845E]/40 bg-[#FAF7F2] px-3.5 py-2.5 text-sm"
                />

                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="text"
                    value={newFood.imageUrl}
                    onChange={(e) =>
                      setNewFood((f) => ({ ...f, imageUrl: e.target.value }))
                    }
                    placeholder="Image path or URL"
                    className="flex-1 border border-[#98845E]/40 bg-[#FAF7F2] px-3.5 py-2 text-xs"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 border border-[#98845E]/60 bg-[#EFE8DF] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-[#4C5039]">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploadingImage ? "Uploading..." : "Upload Image"}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          handleUploadImage(file, (url) =>
                            setNewFood((f) => ({ ...f, imageUrl: url }))
                          );
                        }
                      }}
                    />
                  </label>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 border border-[#98845E] bg-[#4C5039] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF7F2]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Dish</span>
                  </button>
                </div>
              </form>

              {/* Add Category */}
              <form
                onSubmit={createFoodCategory}
                className="lg:col-span-4 border border-[#98845E]/40 bg-white p-6 space-y-4"
              >
                <h2 className="font-serif text-2xl font-medium">
                  Food Categories ({categories.length})
                </h2>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="New category name..."
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    className="flex-1 border border-[#98845E]/40 bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="border border-[#98845E] bg-[#4C5039] px-4 py-2 text-xs font-semibold uppercase text-white"
                  >
                    Add
                  </button>
                </div>
                <div className="max-h-48 overflow-y-auto divide-y divide-[#98845E]/20 text-xs">
                  {categories.map((c) => (
                    <div
                      key={c.id}
                      className="py-2 flex items-center justify-between"
                    >
                      <span>{c.name}</span>
                      <span className="font-mono text-[#98845E]">#{c.sortOrder}</span>
                    </div>
                  ))}
                </div>
              </form>
            </div>

            {/* All Food Items Table/List */}
            <div className="border border-[#98845E]/40 bg-white overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#98845E]/30 bg-[#EFE8DF] text-[11px] uppercase tracking-[0.16em] text-[#4C5039]">
                  <tr>
                    <th className="p-4">Dish</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#98845E]/20">
                  {foodItems.map((item) => (
                    <tr key={item.id} className="hover:bg-[#FAF7F2]">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-16 shrink-0 overflow-hidden border border-[#98845E]/30">
                            <Image
                              src={item.imageUrl}
                              alt={item.name}
                              fill
                              sizes="64px"
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-medium text-[#23261A]">{item.name}</p>
                            <p className="text-xs text-[#5A5E4B]">
                              {item.isVeg ? "Veg" : "Non-Veg"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-xs text-[#5A5E4B]">
                        {item.categoryName}
                      </td>
                      <td className="p-4">
                        {editingPriceId === item.id ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              value={editingPriceValue}
                              onChange={(e) => setEditingPriceValue(e.target.value)}
                              placeholder="Blank = Enquiry"
                              className="w-24 border border-[#98845E] px-2 py-1 text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => saveFoodPrice(item)}
                              className="bg-[#4C5039] px-2.5 py-1 text-[11px] text-white"
                            >
                              Save
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPriceId(item.id);
                              setEditingPriceValue(
                                item.price !== null ? String(item.price) : ""
                              );
                            }}
                            className="text-xs font-medium text-[#4C5039] underline"
                          >
                            {item.price !== null
                              ? `₹${item.price} (${item.unitLabel || "unit"})`
                              : "On Enquiry (Set ₹)"}
                          </button>
                        )}
                      </td>
                      <td className="p-4">
                        <button
                          type="button"
                          onClick={() => toggleFoodAvailability(item)}
                          className={`border px-2.5 py-1 text-[11px] font-semibold uppercase ${
                            item.isAvailable
                              ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                              : "border-stone-300 bg-stone-100 text-stone-600"
                          }`}
                        >
                          {item.isAvailable ? "Enabled" : "Disabled"}
                        </button>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          type="button"
                          onClick={() => deleteFoodItem(item.id)}
                          aria-label={`Delete ${item.name}`}
                          className="border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: PACKAGES, GALLERY, SERVICES & TESTIMONIALS */}
        {tab === "events" && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* Gallery Manager */}
            <div className="border border-[#98845E]/40 bg-white p-6 space-y-5">
              <h2 className="font-serif text-2xl font-medium flex items-center gap-2">
                <ImagePlus className="h-5 w-5 text-[#98845E]" />
                <span>Event Gallery ({gallery.length})</span>
              </h2>
              <form onSubmit={createGalleryItem} className="space-y-3 border-b border-[#98845E]/20 pb-5">
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Photo title *"
                    value={newGallery.title}
                    onChange={(e) =>
                      setNewGallery((g) => ({ ...g, title: e.target.value }))
                    }
                    className="border border-[#98845E]/40 bg-[#FAF7F2] px-3 py-2 text-xs"
                  />
                  <select
                    value={newGallery.category}
                    onChange={(e) =>
                      setNewGallery((g) => ({ ...g, category: e.target.value }))
                    }
                    className="border border-[#98845E]/40 bg-[#FAF7F2] px-3 py-2 text-xs"
                  >
                    {["Weddings", "Engagements", "Birthdays", "Corporate", "Catering", "Stage Decor"].map(
                      (c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      )
                    )}
                  </select>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newGallery.imageUrl}
                    onChange={(e) =>
                      setNewGallery((g) => ({ ...g, imageUrl: e.target.value }))
                    }
                    placeholder="Image URL"
                    className="flex-1 border border-[#98845E]/40 bg-[#FAF7F2] px-3 py-2 text-xs"
                  />
                  <label className="cursor-pointer border border-[#98845E]/60 bg-[#EFE8DF] px-3 py-2 text-xs font-semibold">
                    Upload
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          handleUploadImage(file, (url) =>
                            setNewGallery((g) => ({ ...g, imageUrl: url }))
                          );
                        }
                      }}
                    />
                  </label>
                </div>
                <button
                  type="submit"
                  className="border border-[#98845E] bg-[#4C5039] px-4 py-2 text-xs font-semibold uppercase text-white"
                >
                  Add Gallery Photo
                </button>
              </form>

              <div className="space-y-2.5 max-h-64 overflow-y-auto">
                {gallery.map((g) => (
                  <div
                    key={g.id}
                    className="flex items-center justify-between gap-3 border border-[#98845E]/20 p-2.5 text-xs"
                  >
                    <div>
                      <p className="font-medium">{g.title}</p>
                      <p className="text-[#5A5E4B]">
                        {g.category} • {g.location}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteContent("gallery", g.id)}
                      className="text-red-700 p-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Package Manager */}
            <div className="border border-[#98845E]/40 bg-white p-6 space-y-5">
              <h2 className="font-serif text-2xl font-medium flex items-center gap-2">
                <Package className="h-5 w-5 text-[#98845E]" />
                <span>Catering &amp; Event Packages ({packages.length})</span>
              </h2>
              <form onSubmit={createPackage} className="space-y-3 border-b border-[#98845E]/20 pb-5">
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Package name *"
                    value={newPkg.name}
                    onChange={(e) =>
                      setNewPkg((p) => ({ ...p, name: e.target.value }))
                    }
                    className="border border-[#98845E]/40 bg-[#FAF7F2] px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Category (e.g., Weddings)"
                    value={newPkg.category}
                    onChange={(e) =>
                      setNewPkg((p) => ({ ...p, category: e.target.value }))
                    }
                    className="border border-[#98845E]/40 bg-[#FAF7F2] px-3 py-2 text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    placeholder="Price / guest (blank = Quote)"
                    value={newPkg.pricePerPerson}
                    onChange={(e) =>
                      setNewPkg((p) => ({ ...p, pricePerPerson: e.target.value }))
                    }
                    className="border border-[#98845E]/40 bg-[#FAF7F2] px-3 py-2 text-xs"
                  />
                  <input
                    type="number"
                    placeholder="Min guests"
                    value={newPkg.minGuests}
                    onChange={(e) =>
                      setNewPkg((p) => ({ ...p, minGuests: e.target.value }))
                    }
                    className="border border-[#98845E]/40 bg-[#FAF7F2] px-3 py-2 text-xs"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Highlights (one per line)"
                  value={newPkg.highlightsText}
                  onChange={(e) =>
                    setNewPkg((p) => ({ ...p, highlightsText: e.target.value }))
                  }
                  className="w-full border border-[#98845E]/40 bg-[#FAF7F2] px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="border border-[#98845E] bg-[#4C5039] px-4 py-2 text-xs font-semibold uppercase text-white"
                >
                  Save Package
                </button>
              </form>

              <div className="space-y-2.5 max-h-64 overflow-y-auto">
                {packages.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-3 border border-[#98845E]/20 p-2.5 text-xs"
                  >
                    <div>
                      <p className="font-medium">{p.name}</p>
                      <p className="text-[#5A5E4B]">
                        {p.category} •{" "}
                        {p.pricePerPerson
                          ? `₹${p.pricePerPerson}/guest`
                          : "Custom Quote"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteContent("package", p.id)}
                      className="text-red-700 p-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Testimonials Manager */}
            <div className="border border-[#98845E]/40 bg-white p-6 space-y-5">
              <h2 className="font-serif text-2xl font-medium flex items-center gap-2">
                <MessageSquareQuote className="h-5 w-5 text-[#98845E]" />
                <span>Testimonials ({testimonials.length})</span>
              </h2>
              <form onSubmit={createTestimonial} className="space-y-3 border-b border-[#98845E]/20 pb-5">
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Client name *"
                    value={newTestimonial.clientName}
                    onChange={(e) =>
                      setNewTestimonial((t) => ({
                        ...t,
                        clientName: e.target.value,
                      }))
                    }
                    className="border border-[#98845E]/40 bg-[#FAF7F2] px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Event type"
                    value={newTestimonial.eventType}
                    onChange={(e) =>
                      setNewTestimonial((t) => ({
                        ...t,
                        eventType: e.target.value,
                      }))
                    }
                    className="border border-[#98845E]/40 bg-[#FAF7F2] px-3 py-2 text-xs"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  placeholder="Verified client quote *"
                  value={newTestimonial.quote}
                  onChange={(e) =>
                    setNewTestimonial((t) => ({ ...t, quote: e.target.value }))
                  }
                  className="w-full border border-[#98845E]/40 bg-[#FAF7F2] px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="border border-[#98845E] bg-[#4C5039] px-4 py-2 text-xs font-semibold uppercase text-white"
                >
                  Publish Testimonial
                </button>
              </form>

              <div className="space-y-2.5 max-h-60 overflow-y-auto">
                {testimonials.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-start justify-between gap-3 border border-[#98845E]/20 p-3 text-xs"
                  >
                    <div>
                      <p className="font-medium">
                        {t.clientName} ({t.eventType})
                      </p>
                      <p className="text-[#5A5E4B] mt-1">{t.quote}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteContent("testimonial", t.id)}
                      className="text-red-700 p-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Services Status Overview */}
            <div className="border border-[#98845E]/40 bg-white p-6 space-y-4">
              <h2 className="font-serif text-2xl font-medium flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#98845E]" />
                <span>Service Categories ({services.length})</span>
              </h2>
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {services.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between border border-[#98845E]/20 p-3 text-xs"
                  >
                    <div>
                      <p className="font-medium text-sm">{s.title}</p>
                      <p className="text-[#5A5E4B]">{s.tagline}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch("/api/admin/content", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            entity: "service",
                            id: s.id,
                            isActive: !s.isActive,
                          }),
                        });
                        loadAllAdminData();
                      }}
                      className={`border px-2.5 py-1 text-[10px] font-semibold uppercase ${
                        s.isActive
                          ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                          : "border-stone-300 bg-stone-100 text-stone-600"
                      }`}
                    >
                      {s.isActive ? "Active" : "Hidden"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  getEnquiries,
  getFoodCategories,
  getFoodItems,
  getGalleryItems,
  getPackages,
  getServices,
  getTestimonials,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const enquiries = getEnquiries();
  const foodItems = getFoodItems({ includeUnavailable: true });
  const categories = getFoodCategories();
  const packages = getPackages({ includeInactive: true });
  const services = getServices({ includeInactive: true });
  const gallery = getGalleryItems();
  const testimonials = getTestimonials({ includeInactive: true });

  const statusCounts: Record<string, number> = {
    Pending: 0,
    Contacted: 0,
    Confirmed: 0,
    Completed: 0,
    Cancelled: 0,
  };
  const categoryFrequency: Record<string, number> = {};

  for (const enq of enquiries) {
    statusCounts[enq.status] = (statusCounts[enq.status] ?? 0) + 1;
    categoryFrequency[enq.eventType] =
      (categoryFrequency[enq.eventType] ?? 0) + 1;
  }

  const popularEventCategories = Object.entries(categoryFrequency)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  return NextResponse.json({
    stats: {
      totalEnquiries: enquiries.length,
      bookingRequests: enquiries.filter((e) => e.source !== "contact").length,
      pendingCount: statusCounts.Pending,
      confirmedCount: statusCounts.Confirmed,
      foodItemCount: foodItems.length,
      categoryCount: categories.length,
      packageCount: packages.length,
      galleryCount: gallery.length,
    },
    statusCounts,
    popularEventCategories,
    recentEnquiries: enquiries.slice(0, 6),
    servicesCount: services.length,
    testimonialsCount: testimonials.length,
  });
}

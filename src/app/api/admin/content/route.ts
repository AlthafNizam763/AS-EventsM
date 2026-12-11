import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  getDb,
  getGalleryItems,
  getPackages,
  getServices,
  getTestimonials,
  slugify,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({
    services: getServices({ includeInactive: true }),
    packages: getPackages({ includeInactive: true }),
    gallery: getGalleryItems(),
    testimonials: getTestimonials({ includeInactive: true }),
  });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const db = getDb();
    const entity = body?.entity;

    if (entity === "package") {
      const slug = `${slugify(body.name || "package")}-${Date.now().toString().slice(-4)}`;
      const highlights = Array.isArray(body.highlights)
        ? body.highlights
        : String(body.highlightsText || "")
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean);
      const priceVal =
        body.pricePerPerson === null || body.pricePerPerson === "" || body.pricePerPerson === undefined
          ? null
          : Number(body.pricePerPerson);
      const minGuests =
        body.minGuests === null || body.minGuests === "" || body.minGuests === undefined
          ? null
          : Number(body.minGuests);

      const info = db
        .prepare(
          `INSERT INTO packages (slug, name, category, description, highlights_json, price_per_person, min_guests, image_url, is_featured, is_active)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
        )
        .run(
          slug,
          String(body.name || "").trim(),
          String(body.category || "Catering").trim(),
          String(body.description || "").trim(),
          JSON.stringify(highlights),
          Number.isFinite(priceVal) ? priceVal : null,
          Number.isFinite(minGuests) ? minGuests : null,
          String(body.imageUrl || "/images/service-catering.jpg"),
          body.isFeatured ? 1 : 0
        );
      return NextResponse.json({ id: Number(info.lastInsertRowid) }, { status: 201 });
    }

    if (entity === "gallery") {
      const info = db
        .prepare(
          `INSERT INTO gallery_items (title, category, location, description, image_url, is_featured)
           VALUES (?, ?, ?, ?, ?, ?)`
        )
        .run(
          String(body.title || "").trim(),
          String(body.category || "Weddings").trim(),
          String(body.location || "Ayoor, Kollam").trim(),
          String(body.description || "").trim(),
          String(body.imageUrl || "/images/hero-wedding.jpg"),
          body.isFeatured ? 1 : 0
        );
      return NextResponse.json({ id: Number(info.lastInsertRowid) }, { status: 201 });
    }

    if (entity === "testimonial") {
      const info = db
        .prepare(
          `INSERT INTO testimonials (client_name, event_type, location, quote, rating, is_active)
           VALUES (?, ?, ?, ?, ?, 1)`
        )
        .run(
          String(body.clientName || "").trim(),
          String(body.eventType || "Wedding").trim(),
          String(body.location || "Kollam, Kerala").trim(),
          String(body.quote || "").trim(),
          Math.min(5, Math.max(1, Number(body.rating || 5)))
        );
      return NextResponse.json({ id: Number(info.lastInsertRowid) }, { status: 201 });
    }

    if (entity === "service") {
      const slug = `${slugify(body.title || "service")}-${Date.now().toString().slice(-4)}`;
      const highlights = Array.isArray(body.highlights)
        ? body.highlights
        : String(body.highlightsText || "")
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean);
      const info = db
        .prepare(
          `INSERT INTO services (slug, title, tagline, description, highlights_json, image_url, sort_order, is_active)
           VALUES (?, ?, ?, ?, ?, ?, ?, 1)`
        )
        .run(
          slug,
          String(body.title || "").trim(),
          String(body.tagline || "").trim(),
          String(body.description || "").trim(),
          JSON.stringify(highlights),
          String(body.imageUrl || "/images/hero-wedding.jpg"),
          Number(body.sortOrder ?? 10)
        );
      return NextResponse.json({ id: Number(info.lastInsertRowid) }, { status: 201 });
    }

    return NextResponse.json({ error: "Unknown entity" }, { status: 400 });
  } catch (error) {
    console.error("Content creation failed:", error);
    return NextResponse.json({ error: "Failed to create content" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const db = getDb();
    const entity = body?.entity;
    const id = Number(body?.id);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    if (entity === "package") {
      const priceVal =
        body.pricePerPerson === null || body.pricePerPerson === "" || body.pricePerPerson === undefined
          ? null
          : Number(body.pricePerPerson);
      const minGuests =
        body.minGuests === null || body.minGuests === "" || body.minGuests === undefined
          ? null
          : Number(body.minGuests);
      db.prepare(
        `UPDATE packages
         SET name = COALESCE(?, name),
             category = COALESCE(?, category),
             description = COALESCE(?, description),
             price_per_person = ?,
             min_guests = ?,
             is_active = COALESCE(?, is_active)
         WHERE id = ?`
      ).run(
        body.name ?? null,
        body.category ?? null,
        body.description ?? null,
        Number.isFinite(priceVal) ? priceVal : null,
        Number.isFinite(minGuests) ? minGuests : null,
        typeof body.isActive === "boolean" ? (body.isActive ? 1 : 0) : null,
        id
      );
      return NextResponse.json({ ok: true });
    }

    if (entity === "testimonial") {
      db.prepare(
        `UPDATE testimonials
         SET client_name = COALESCE(?, client_name),
             event_type = COALESCE(?, event_type),
             location = COALESCE(?, location),
             quote = COALESCE(?, quote),
             rating = COALESCE(?, rating),
             is_active = COALESCE(?, is_active)
         WHERE id = ?`
      ).run(
        body.clientName ?? null,
        body.eventType ?? null,
        body.location ?? null,
        body.quote ?? null,
        body.rating ?? null,
        typeof body.isActive === "boolean" ? (body.isActive ? 1 : 0) : null,
        id
      );
      return NextResponse.json({ ok: true });
    }

    if (entity === "service") {
      db.prepare(
        `UPDATE services
         SET title = COALESCE(?, title),
             tagline = COALESCE(?, tagline),
             description = COALESCE(?, description),
             is_active = COALESCE(?, is_active)
         WHERE id = ?`
      ).run(
        body.title ?? null,
        body.tagline ?? null,
        body.description ?? null,
        typeof body.isActive === "boolean" ? (body.isActive ? 1 : 0) : null,
        id
      );
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Unknown entity" }, { status: 400 });
  } catch (error) {
    console.error("Content update failed:", error);
    return NextResponse.json({ error: "Failed to update content" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const entity = searchParams.get("entity");
  const id = Number(searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }
  const db = getDb();
  const tableMap: Record<string, string> = {
    package: "packages",
    gallery: "gallery_items",
    testimonial: "testimonials",
    service: "services",
  };
  const table = entity ? tableMap[entity] : undefined;
  if (!table) {
    return NextResponse.json({ error: "Invalid entity" }, { status: 400 });
  }
  db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(id);
  return NextResponse.json({ ok: true });
}

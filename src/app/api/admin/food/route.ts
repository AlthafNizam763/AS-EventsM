import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/auth";
import { getDb, getFoodCategories, getFoodItems, slugify } from "@/lib/db";

export const dynamic = "force-dynamic";

const foodItemSchema = z.object({
  type: z.literal("item").optional().default("item"),
  name: z.string().trim().min(2).max(140),
  categorySlug: z.string().trim().min(2).max(120),
  description: z.string().trim().max(500).optional().default(""),
  imageUrl: z.string().trim().min(1).default("/images/service-catering.jpg"),
  price: z.number().nonnegative().nullable().optional().default(null),
  unitLabel: z.string().trim().max(40).nullable().optional().default("per plate"),
  isVeg: z.boolean().optional().default(true),
  isFeatured: z.boolean().optional().default(false),
  isAvailable: z.boolean().optional().default(true),
});

const categorySchema = z.object({
  type: z.literal("category"),
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(300).optional().default(""),
  sortOrder: z.number().int().min(0).max(500).optional().default(99),
});

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({
    categories: getFoodCategories(),
    items: getFoodItems({ includeUnavailable: true }),
  });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const db = getDb();

    if (body?.type === "category") {
      const parsedCat = categorySchema.safeParse(body);
      if (!parsedCat.success) {
        return NextResponse.json({ error: "Invalid category payload" }, { status: 400 });
      }
      const baseSlug = slugify(parsedCat.data.name) || `cat-${Date.now()}`;
      const info = db
        .prepare(
          "INSERT INTO food_categories (slug, name, description, sort_order) VALUES (?, ?, ?, ?)"
        )
        .run(baseSlug, parsedCat.data.name, parsedCat.data.description, parsedCat.data.sortOrder);
      return NextResponse.json({ id: Number(info.lastInsertRowid), slug: baseSlug }, { status: 201 });
    }

    const parsed = foodItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid food item data", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const baseSlug = slugify(d.name) || "dish";
    const uniqueSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

    const info = db
      .prepare(
        `INSERT INTO food_items (name, slug, category_slug, description, image_url, price, unit_label, is_veg, is_featured, is_available)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        d.name,
        uniqueSlug,
        d.categorySlug,
        d.description,
        d.imageUrl,
        d.price,
        d.unitLabel,
        d.isVeg ? 1 : 0,
        d.isFeatured ? 1 : 0,
        d.isAvailable ? 1 : 0
      );

    return NextResponse.json({ id: Number(info.lastInsertRowid) }, { status: 201 });
  } catch (error) {
    console.error("Error adding food item/category:", error);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const id = Number(body?.id);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Invalid item ID" }, { status: 400 });
    }

    const db = getDb();
    if (body?.type === "category") {
      db.prepare("UPDATE food_categories SET name = ?, description = ?, sort_order = ? WHERE id = ?").run(
        String(body.name || "").trim(),
        String(body.description || "").trim(),
        Number(body.sortOrder ?? 0),
        id
      );
      return NextResponse.json({ ok: true });
    }

    const priceVal =
      body.price === null || body.price === "" || body.price === undefined
        ? null
        : Number(body.price);

    db.prepare(
      `UPDATE food_items
       SET name = COALESCE(?, name),
           category_slug = COALESCE(?, category_slug),
           description = COALESCE(?, description),
           image_url = COALESCE(?, image_url),
           price = ?,
           unit_label = COALESCE(?, unit_label),
           is_veg = COALESCE(?, is_veg),
           is_featured = COALESCE(?, is_featured),
           is_available = COALESCE(?, is_available)
       WHERE id = ?`
    ).run(
      body.name ?? null,
      body.categorySlug ?? null,
      body.description ?? null,
      body.imageUrl ?? null,
      Number.isFinite(priceVal) ? priceVal : null,
      body.unitLabel ?? null,
      typeof body.isVeg === "boolean" ? (body.isVeg ? 1 : 0) : null,
      typeof body.isFeatured === "boolean" ? (body.isFeatured ? 1 : 0) : null,
      typeof body.isAvailable === "boolean" ? (body.isAvailable ? 1 : 0) : null,
      id
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error updating food item:", error);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  const type = searchParams.get("type") || "item";
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }
  const db = getDb();
  if (type === "category") {
    db.prepare("DELETE FROM food_categories WHERE id = ?").run(id);
  } else {
    db.prepare("DELETE FROM food_items WHERE id = ?").run(id);
  }
  return NextResponse.json({ ok: true });
}

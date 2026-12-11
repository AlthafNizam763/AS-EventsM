import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { buildWhatsAppBookingMessage, buildWhatsAppUrl } from "@/lib/brand";
import { getDb } from "@/lib/db";

const selectedMenuSchema = z.object({
  id: z.number(),
  name: z.string().min(1),
  categorySlug: z.string().optional().default(""),
  categoryName: z.string().optional().default(""),
  imageUrl: z.string().optional().default(""),
  price: z.number().nullable().optional().default(null),
  unitLabel: z.string().nullable().optional().default(null),
  isVeg: z.boolean().optional().default(true),
  quantity: z.number().int().min(1).max(10000).default(1),
});

const foodSuggestionSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(150),
  category: z.string().max(100).optional().default("Custom Dish"),
  description: z.string().max(400).optional().default(""),
  preparationNotes: z.string().max(400).optional().default(""),
});

const enquirySchema = z.object({
  customerName: z.string().trim().min(2, "Please enter your name").max(120),
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^[+\d\s-]{8,18}$/, "Please enter a valid phone or WhatsApp number"),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .optional()
    .or(z.literal("")),
  eventType: z.string().trim().min(2, "Please select an event type").max(100),
  eventDate: z.string().trim().min(2, "Please select a preferred date").max(60),
  eventLocation: z.string().trim().min(2, "Please enter event location").max(180),
  guestCount: z.coerce
    .number()
    .int()
    .min(1, "Guest count must be at least 1")
    .max(50000)
    .default(100),
  cateringOption: z.string().trim().max(150).optional().default(""),
  selectedMenu: z.array(selectedMenuSchema).optional().default([]),
  foodSuggestions: z.array(foodSuggestionSchema).optional().default([]),
  decorationRequirements: z.string().trim().max(1200).optional().default(""),
  additionalRequirements: z.string().trim().max(1500).optional().default(""),
  estimatedBudget: z.string().trim().max(120).optional().default(""),
  source: z
    .enum(["booking", "contact", "custom_event", "package"])
    .optional()
    .default("booking"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = enquirySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
    const year = new Date().getFullYear();
    const referenceCode = `AS-${year}-${suffix}`;

    const db = getDb();
    const stmt = db.prepare(`
      INSERT INTO enquiries (
        reference_code, customer_name, whatsapp_number, email, event_type, event_date,
        event_location, guest_count, catering_option, selected_menu_json, food_suggestions_json,
        decoration_requirements, additional_requirements, estimated_budget, status, source
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?)
    `);

    const info = stmt.run(
      referenceCode,
      data.customerName,
      data.whatsappNumber,
      data.email || null,
      data.eventType,
      data.eventDate,
      data.eventLocation,
      data.guestCount,
      data.cateringOption || "Custom Consultation",
      JSON.stringify(data.selectedMenu),
      JSON.stringify(data.foodSuggestions),
      data.decorationRequirements || null,
      data.additionalRequirements || null,
      data.estimatedBudget || null,
      data.source
    );

    const whatsappText = buildWhatsAppBookingMessage({
      referenceCode,
      customerName: data.customerName,
      whatsappNumber: data.whatsappNumber,
      eventType: data.eventType,
      eventDate: data.eventDate,
      eventLocation: data.eventLocation,
      guestCount: data.guestCount,
      cateringOption: data.cateringOption,
      selectedFoodItems: data.selectedMenu.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        categoryName: item.categoryName,
      })),
      foodSuggestions: data.foodSuggestions.map((s) => ({
        name: s.name,
        category: s.category,
        notes: [s.description, s.preparationNotes].filter(Boolean).join(" | "),
      })),
      decorationRequirements: data.decorationRequirements,
      estimatedBudget: data.estimatedBudget,
      additionalRequirements: data.additionalRequirements,
    });

    return NextResponse.json(
      {
        id: Number(info.lastInsertRowid),
        referenceCode,
        whatsappMessage: whatsappText,
        whatsappUrl: buildWhatsAppUrl(whatsappText),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error submitting enquiry:", error);
    return NextResponse.json(
      { error: "Could not save booking enquiry. Please try again." },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { getFoodCategories, getFoodItems } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const categories = getFoodCategories();
    const items = getFoodItems({ includeUnavailable: false });
    return NextResponse.json({ categories, items });
  } catch (error) {
    console.error("Error fetching menu:", error);
    return NextResponse.json(
      { error: "Unable to load menu items" },
      { status: 500 }
    );
  }
}

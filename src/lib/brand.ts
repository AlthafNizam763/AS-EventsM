export const BRAND = {
  name: "A.S Event Management",
  shortName: "A.S Events",
  tagline: "Creating Moments, Crafting Memories.",
  proprietor: "Sidhiqe",
  location: "Ayoor, Kollam, Kerala",
  region: "Kollam & South Kerala",
  whatsappPrimary: "9633146330",
  whatsappUrlBase: "https://wa.me/9633146330",
  phoneNumbers: ["9633146330", "9656266318", "8606224151"],
  mapQuery: "Ayoor, Kollam, Kerala",
  colors: {
    olive: "#4C5039",
    oliveDark: "#383B29",
    beige: "#D6C5B5",
    beigeSoft: "#EDE5DC",
    gold: "#98845E",
    ivory: "#FAF7F2",
    ink: "#23261A",
  },
} as const;

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Food Menu", href: "/menu" },
  { label: "Packages", href: "/packages" },
  { label: "Gallery", href: "/gallery" },
  { label: "Contact", href: "/contact" },
] as const;

export const EVENT_TYPES = [
  "Wedding Event",
  "Engagement Function",
  "Birthday Celebration",
  "Corporate Event",
  "Private Function",
  "Catering Only",
  "Stage Decoration",
  "Custom Event",
] as const;

export const CATERING_OPTIONS = [
  "Full Event + Custom Catering",
  "Traditional Kerala Sadya / Feast",
  "Malabar & Multi-Cuisine Buffet",
  "Custom Selected Food Menu",
  "Light Refreshments & High Tea",
  "Stage & Venue Decor Only",
] as const;

export const PLANNING_PROCESS = [
  {
    step: "01",
    title: "Share Your Requirements",
    description:
      "Tell us your celebration date, venue in Ayoor, Kollam or across Kerala, guest count, and vision.",
  },
  {
    step: "02",
    title: "Choose Your Package",
    description:
      "Explore tailored planning, stage artistry, and hospitality options suited to your occasion.",
  },
  {
    step: "03",
    title: "Customize Your Menu",
    description:
      "Curate dishes from our 15 culinary categories or suggest family favorites for bespoke preparation.",
  },
  {
    step: "04",
    title: "Confirm Your Booking",
    description:
      "Review your enquiry summary with Sidhiqe and our coordinators to lock in dates and arrangements.",
  },
  {
    step: "05",
    title: "Celebrate Your Special Day",
    description:
      "Be present with your loved ones while our team orchestrates every cue, course, and floral detail.",
  },
] as const;

export const FAQS = [
  {
    question: "How far in advance should we enquire for a wedding or major event?",
    answer:
      "We recommend reaching out as soon as your venue and date are shortlisted so our planning and catering teams can review availability. We also accommodate intimate functions and urgent enquiries whenever our calendar permits.",
  },
  {
    question: "Can we customize the catering menu or add traditional dishes not listed?",
    answer:
      "Yes. Our interactive Food Menu lets you pick dishes across 15 categories and also submit custom food suggestions with special preparation notes—such as authentic regional recipes, spice preferences, or dietary accommodations.",
  },
  {
    question: "Does submitting the website booking form immediately confirm my event?",
    answer:
      "Submitting the form records a formal booking enquiry and lets you share your summary via WhatsApp. Final booking confirmation is completed after our team reviews venue logistics, guest count, menu availability, and advance terms with you directly.",
  },
  {
    question: "Do you handle events outside Ayoor and Kollam?",
    answer:
      "Yes. While A.S Event Management is based in Ayoor, Kollam, Kerala, we plan, decorate, and cater weddings, corporate galas, and private celebrations across neighboring districts in Kerala.",
  },
  {
    question: "How do package pricing and advance payments work?",
    answer:
      "Because every celebration varies by guest count, seasonal florals, stage scale, and culinary selections, we prepare transparent tailored quotes after reviewing your enquiry. Advance schedules are shared clearly before confirmation.",
  },
] as const;

export function buildTelHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return `tel:+91${digits}`;
}

export interface WhatsAppMessageInput {
  customerName: string;
  whatsappNumber: string;
  eventType: string;
  eventDate: string;
  eventLocation: string;
  guestCount: number | string;
  cateringOption?: string;
  selectedFoodItems: Array<{ name: string; quantity?: number; categoryName?: string }>;
  foodSuggestions?: Array<{ name: string; category?: string; notes?: string }>;
  decorationRequirements?: string;
  estimatedBudget?: string;
  additionalRequirements?: string;
  referenceCode?: string;
}

export function buildWhatsAppBookingMessage(input: WhatsAppMessageInput): string {
  const lines: string[] = [
    "Hello A.S Event Management!",
    "",
    "I would like to enquire about booking an event.",
    "",
  ];

  if (input.referenceCode) {
    lines.push(`Enquiry Ref: ${input.referenceCode}`);
  }
  lines.push(`Customer Name: ${input.customerName}`);
  lines.push(`Contact Number: ${input.whatsappNumber}`);
  lines.push(`Event Type: ${input.eventType}`);
  lines.push(`Event Date: ${input.eventDate}`);
  lines.push(`Location: ${input.eventLocation}`);
  lines.push(`Expected Guests: ${input.guestCount}`);

  if (input.cateringOption) {
    lines.push(`Preferred Catering Option: ${input.cateringOption}`);
  }

  lines.push("");
  lines.push("Selected Food Menu:");
  if (input.selectedFoodItems.length > 0) {
    for (const item of input.selectedFoodItems) {
      const qtyPart = item.quantity && item.quantity > 1 ? ` (Qty: ${item.quantity})` : "";
      lines.push(`- ${item.name}${qtyPart}`);
    }
  } else {
    lines.push("- No specific items selected yet (open to package suggestions)");
  }

  lines.push("");
  lines.push("Special Food Suggestions:");
  if (input.foodSuggestions && input.foodSuggestions.length > 0) {
    for (const s of input.foodSuggestions) {
      const cat = s.category ? ` [${s.category}]` : "";
      const note = s.notes ? ` — ${s.notes}` : "";
      lines.push(`- ${s.name}${cat}${note}`);
    }
  } else {
    lines.push("None");
  }

  if (input.decorationRequirements?.trim()) {
    lines.push("");
    lines.push(`Decoration Requirements:\n${input.decorationRequirements.trim()}`);
  }

  if (input.estimatedBudget?.trim()) {
    lines.push("");
    lines.push(`Estimated Budget: ${input.estimatedBudget.trim()}`);
  }

  lines.push("");
  lines.push("Additional Requirements:");
  lines.push(input.additionalRequirements?.trim() || "None specified");

  lines.push("");
  lines.push("Please contact me with the available packages and pricing.");
  lines.push("");
  lines.push("Thank you!");

  return lines.join("\n");
}

export function buildWhatsAppUrl(message: string): string {
  return `${BRAND.whatsappUrlBase}?text=${encodeURIComponent(message)}`;
}

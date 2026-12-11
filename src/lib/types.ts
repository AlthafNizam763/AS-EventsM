export type EnquiryStatus =
  | "Pending"
  | "Contacted"
  | "Confirmed"
  | "Completed"
  | "Cancelled";

export interface FoodCategory {
  id: number;
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
}

export interface FoodItem {
  id: number;
  name: string;
  slug: string;
  categorySlug: string;
  categoryName?: string;
  description: string;
  imageUrl: string;
  price: number | null;
  unitLabel: string | null;
  isVeg: boolean;
  isFeatured: boolean;
  isAvailable: boolean;
}

export interface SelectedMenuItem {
  id: number;
  name: string;
  categorySlug: string;
  categoryName: string;
  imageUrl: string;
  price: number | null;
  unitLabel: string | null;
  isVeg: boolean;
  quantity: number;
}

export interface FoodSuggestion {
  id: string;
  name: string;
  category: string;
  description?: string;
  preparationNotes?: string;
}

export interface ServiceItem {
  id: number;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  highlights: string[];
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
}

export interface CateringPackage {
  id: number;
  slug: string;
  name: string;
  category: string;
  description: string;
  highlights: string[];
  pricePerPerson: number | null;
  minGuests: number | null;
  imageUrl: string;
  isFeatured: boolean;
  isActive: boolean;
}

export interface GalleryItem {
  id: number;
  title: string;
  category: string;
  location: string;
  description: string;
  imageUrl: string;
  isFeatured: boolean;
}

export interface Testimonial {
  id: number;
  clientName: string;
  eventType: string;
  location: string;
  quote: string;
  rating: number;
  isActive: boolean;
}

export interface EnquiryRecord {
  id: number;
  referenceCode: string;
  customerName: string;
  whatsappNumber: string;
  email: string | null;
  eventType: string;
  eventDate: string;
  eventLocation: string;
  guestCount: number;
  cateringOption: string;
  selectedMenu: SelectedMenuItem[];
  foodSuggestions: FoodSuggestion[];
  decorationRequirements: string | null;
  additionalRequirements: string | null;
  estimatedBudget: string | null;
  status: EnquiryStatus;
  source: "booking" | "contact" | "custom_event" | "package";
  adminNotes: string | null;
  createdAt: string;
}

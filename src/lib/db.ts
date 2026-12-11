import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import type {
  CateringPackage,
  EnquiryRecord,
  EnquiryStatus,
  FoodCategory,
  FoodItem,
  GalleryItem,
  ServiceItem,
  Testimonial,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "as-events.db");

let dbInstance: DatabaseSync | null = null;
let initialized = false;

export function getDb(): DatabaseSync {
  if (!dbInstance) {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    dbInstance = new DatabaseSync(DB_PATH);
    dbInstance.exec("PRAGMA journal_mode = WAL;");
    dbInstance.exec("PRAGMA foreign_keys = ON;");
  }
  if (!initialized) {
    initializeSchema(dbInstance);
    seedDatabaseIfEmpty(dbInstance);
    initialized = true;
  }
  return dbInstance;
}

function initializeSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS food_categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS food_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      category_slug TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL,
      price REAL,
      unit_label TEXT,
      is_veg INTEGER NOT NULL DEFAULT 1,
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_available INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (category_slug) REFERENCES food_categories(slug) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      tagline TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      highlights_json TEXT NOT NULL DEFAULT '[]',
      image_url TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS packages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      highlights_json TEXT NOT NULL DEFAULT '[]',
      price_per_person REAL,
      min_guests INTEGER,
      image_url TEXT NOT NULL,
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS gallery_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      location TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL,
      is_featured INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_name TEXT NOT NULL,
      event_type TEXT NOT NULL,
      location TEXT NOT NULL DEFAULT '',
      quote TEXT NOT NULL,
      rating INTEGER NOT NULL DEFAULT 5,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference_code TEXT NOT NULL UNIQUE,
      customer_name TEXT NOT NULL,
      whatsapp_number TEXT NOT NULL,
      email TEXT,
      event_type TEXT NOT NULL,
      event_date TEXT NOT NULL,
      event_location TEXT NOT NULL,
      guest_count INTEGER NOT NULL DEFAULT 50,
      catering_option TEXT NOT NULL DEFAULT '',
      selected_menu_json TEXT NOT NULL DEFAULT '[]',
      food_suggestions_json TEXT NOT NULL DEFAULT '[]',
      decoration_requirements TEXT,
      additional_requirements TEXT,
      estimated_budget TEXT,
      status TEXT NOT NULL DEFAULT 'Pending',
      source TEXT NOT NULL DEFAULT 'booking',
      admin_notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
}

function seedDatabaseIfEmpty(db: DatabaseSync) {
  const catCount = db
    .prepare("SELECT COUNT(*) as count FROM food_categories")
    .get() as { count: number };

  if (catCount.count === 0) {
    const categories: Array<[string, string, string, number]> = [
      ["welcome-drinks", "Welcome Drinks", "Refreshing first-impression pours served on guest arrival.", 1],
      ["fresh-juices", "Fresh Juices", "Seasonal pressed tropical and orchard fruit blends.", 2],
      ["mocktails", "Mocktails", "Handcrafted zero-proof botanicals and chilled infusions.", 3],
      ["starters", "Starters", "Crisp, smoky, and spiced pass-around appetizers.", 4],
      ["vegetarian-dishes", "Vegetarian Dishes", "Rich garden-fresh curries, stir-fries, and festive sides.", 5],
      ["non-vegetarian-dishes", "Non-Vegetarian Dishes", "Slow-braised meats, coastal seafood, and aromatic roasts.", 6],
      ["biriyani-rice-varieties", "Biriyani & Rice Varieties", "Fragrant dum biriyanis, ghee rice, and festive pulao.", 7],
      ["main-course", "Main Course", "Signature accompaniments crafted for grand buffet dining.", 8],
      ["breads", "Breads", "Flaky Malabar parottas, appams, and tandoor-baked flatbreads.", 9],
      ["desserts", "Desserts", "Traditional payasams, puddings, and warm festive classics.", 10],
      ["ice-creams", "Ice Creams", "Artisanal scoops, kulfis, and live sundae counters.", 11],
      ["cakes-sweets", "Cakes & Sweets", "Celebration cakes, halwa, and hand-rolled Indian mithai.", 12],
      ["snacks", "Snacks", "Evening tea-time savories and Kerala crunch bites.", 13],
      ["special-kerala-dishes", "Special Kerala Dishes", "Heritage Sadya delicacies and Kollam coastal specialties.", 14],
      ["special-catering-packages", "Special Catering Packages", "Curated multi-course feast combinations for effortless hosting.", 15],
    ];

    const insertCat = db.prepare(
      "INSERT INTO food_categories (slug, name, description, sort_order) VALUES (?, ?, ?, ?)"
    );
    for (const row of categories) {
      insertCat.run(...row);
    }

    const items: Array<[string, string, string, string, string, number | null, string | null, number, number]> = [
      // 1. Welcome Drinks
      ["Mint Lime Cooler", "mint-lime-cooler", "welcome-drinks", "Chilled Kerala lime infused with crushed garden mint and sabja seeds.", "/images/food-drinks.jpg", null, "per glass", 1, 1],
      ["Ginger Passion Fizz", "ginger-passion-fizz", "welcome-drinks", "Sparkling passionfruit nectar balanced with fresh ginger zest.", "/images/food-drinks.jpg", null, "per glass", 1, 0],
      ["Rose & Cardamom Milk", "rose-cardamom-milk", "welcome-drinks", "Velvety chilled milk steeped with Damascus rose petals and green cardamom.", "/images/food-drinks.jpg", null, "per glass", 1, 0],

      // 2. Fresh Juices
      ["Fresh Watermelon & Mint", "fresh-watermelon-mint", "fresh-juices", "Cold-pressed sweet red watermelon finished with a whisper of lime.", "/images/food-drinks.jpg", null, "per glass", 1, 0],
      ["Pineapple & Pepper Crush", "pineapple-pepper-crush", "fresh-juices", "Ripe Kerala pineapple pressed fresh with subtle crushed black pepper.", "/images/food-drinks.jpg", null, "per glass", 1, 0],
      ["Tender Coconut & Mango", "tender-coconut-mango", "fresh-juices", "Elaneer blended with Alphonso mango pulp for coastal celebrations.", "/images/food-drinks.jpg", null, "per glass", 1, 1],

      // 3. Mocktails
      ["Blue Lagoon Citrus", "blue-lagoon-citrus", "mocktails", "Zesty curaçao-style citrus spritzer topped with lemon twist.", "/images/food-drinks.jpg", null, "per glass", 1, 0],
      ["Pomegranate Rosemary Spritz", "pomegranate-rosemary-spritz", "mocktails", "Ruby pomegranate reduction shaken with sparkling tonic and rosemary.", "/images/food-drinks.jpg", null, "per glass", 1, 1],
      ["Cucumber Elderflower Tonic", "cucumber-elderflower-tonic", "mocktails", "Crisp garden cucumber ribboned into chilled floral tonic.", "/images/food-drinks.jpg", null, "per glass", 1, 0],

      // 4. Starters
      ["Pepper Chicken Bites", "pepper-chicken-bites", "starters", "Pan-tossed boneless chicken glazed with Tellicherry black pepper and curry leaves.", "/images/food-starters.jpg", null, "per plate", 0, 1],
      ["Paneer Tikka Skewers", "paneer-tikka-skewers", "starters", "Char-grilled cottage cheese marinated in saffron yogurt and bell peppers.", "/images/food-starters.jpg", null, "per plate", 1, 1],
      ["Crispy Cauliflower Manchurian", "crispy-cauliflower-manchurian", "starters", "Golden florets tossed in aromatic garlic-scallion glaze.", "/images/food-starters.jpg", null, "per plate", 1, 0],
      ["Kollam Crispy Prawns", "kollam-crispy-prawns", "starters", "Lightly spiced coastal prawns flash-fried with crisp curry leaf crumble.", "/images/food-starters.jpg", null, "per plate", 0, 0],

      // 5. Vegetarian Dishes
      ["Paneer Butter Masala", "paneer-butter-masala", "vegetarian-dishes", "Soft paneer simmered in slow-cooked tomato-cashew makhani gravy.", "/images/service-catering.jpg", null, "per serving", 1, 1],
      ["Vegetable Kurma", "vegetable-kurma", "vegetarian-dishes", "Garden vegetables braised in mildly spiced coconut and fennel gravy.", "/images/service-catering.jpg", null, "per serving", 1, 0],
      ["Kadai Mushroom Masala", "kadai-mushroom-masala", "vegetarian-dishes", "Button mushrooms tossed with roasted coriander seeds and capsicum.", "/images/service-catering.jpg", null, "per serving", 1, 0],

      // 6. Non-Vegetarian Dishes
      ["Malabar Chicken Roast", "malabar-chicken-roast", "non-vegetarian-dishes", "Slow-caramelized shallots, ginger, and roasted spices coating tender chicken.", "/images/service-catering.jpg", null, "per serving", 0, 1],
      ["Kuttanadan Duck Roast", "kuttanadan-duck-roast", "non-vegetarian-dishes", "Rich heritage duck roast infused with crushed pepper and coconut oil.", "/images/service-catering.jpg", null, "per serving", 0, 0],
      ["Kerala Beef Ularthiyathu", "kerala-beef-ularthiyathu", "non-vegetarian-dishes", "Traditional slow-roasted beef slivers finished with coconut slices and curry leaves.", "/images/service-catering.jpg", null, "per serving", 0, 1],
      ["Butter Chicken Royale", "butter-chicken-royale", "non-vegetarian-dishes", "Tandoor-charred chicken tikka folded into velvety spiced tomato cream.", "/images/service-catering.jpg", null, "per serving", 0, 0],

      // 7. Biriyani & Rice Varieties
      ["Thalassery Chicken Dum Biriyani", "thalassery-chicken-dum-biriyani", "biriyani-rice-varieties", "Kaima short-grain rice slow-steamed with spiced chicken, fried shallots, and cashews.", "/images/food-biriyani.jpg", null, "per plate", 0, 1],
      ["Malabar Mutton Dum Biriyani", "malabar-mutton-dum-biriyani", "biriyani-rice-varieties", "Succulent goat cuts layered with saffron rice, mint, and ghee.", "/images/food-biriyani.jpg", null, "per plate", 0, 1],
      ["Aromatic Ghee Rice (Neychoru)", "aromatic-ghee-rice", "biriyani-rice-varieties", "Fragrant jeerakasala rice tempered with whole spices, raisins, and golden cashews.", "/images/food-biriyani.jpg", null, "per plate", 1, 0],
      ["Royal Vegetable Pulao", "royal-vegetable-pulao", "biriyani-rice-varieties", "Basmati rice gently cooked with green peas, carrots, and saffron strands.", "/images/food-biriyani.jpg", null, "per plate", 1, 0],

      // 8. Main Course
      ["Nadan Chicken Curry", "nadan-chicken-curry", "main-course", "Homestyle Kerala chicken simmered in roasted coconut milk and curry leaves.", "/images/service-catering.jpg", null, "per serving", 0, 0],
      ["Dal Makhani Slow-Simmered", "dal-makhani", "main-course", "Overnight black lentils finished with cream and roasted cumin.", "/images/service-catering.jpg", null, "per serving", 1, 0],
      ["Fish Molee (Meen Moilee)", "fish-molee", "main-course", "Delicate seer fish poached in golden turmeric and thin coconut milk.", "/images/food-kerala.jpg", null, "per serving", 0, 1],

      // 9. Breads
      ["Flaky Malabar Parotta", "flaky-malabar-parotta", "breads", "Hand-tossed layered flatbread griddled crisp on iron tawa.", "/images/service-catering.jpg", null, "per piece", 1, 1],
      ["Lace-Edged Vellayappam", "vellayappam", "breads", "Soft-centered fermented rice hoppers with delicate crisp edges.", "/images/food-kerala.jpg", null, "per piece", 1, 1],
      ["Butter Garlic Naan", "butter-garlic-naan", "breads", "Clay-oven leavened flatbread brushed with roasted garlic butter.", "/images/service-catering.jpg", null, "per piece", 1, 0],
      ["Idiyappam (String Hoppers)", "idiyappam", "breads", "Steamed delicate rice noodle nests ideal with stews and roasts.", "/images/food-kerala.jpg", null, "per piece", 1, 0],

      // 10. Desserts
      ["Palada Pradhaman", "palada-pradhaman", "desserts", "Classic Kerala pink-hued rice ada simmered gently in milk and sugar.", "/images/food-kerala.jpg", null, "per bowl", 1, 1],
      ["Ada Pradhaman (Jaggery)", "ada-pradhaman", "desserts", "Rich coconut milk and palm jaggery payasam garnished with fried coconut bits.", "/images/food-kerala.jpg", null, "per bowl", 1, 1],
      ["Warm Gulab Jamun", "warm-gulab-jamun", "desserts", "Golden khoya dumplings steeped in saffron-cardamom syrup.", "/images/about-planning.jpg", null, "per serving", 1, 0],

      // 11. Ice Creams
      ["Vanilla Bean & Berry Compote", "vanilla-bean-berry", "ice-creams", "Creamy Madagascar-style vanilla topped with warm berry reduction.", "/images/about-planning.jpg", null, "per scoop", 1, 0],
      ["Roasted Pistachio Kulfi", "roasted-pistachio-kulfi", "ice-creams", "Dense slow-reduced milk kulfi studded with cardamom and pistachios.", "/images/about-planning.jpg", null, "per stick", 1, 1],
      ["Tender Coconut Gelato", "tender-coconut-gelato", "ice-creams", "Chilled tropical coconut cream folded with delicate tender coconut flecks.", "/images/food-drinks.jpg", null, "per scoop", 1, 0],

      // 12. Cakes & Sweets
      ["Custom Celebration Tier Cake", "custom-celebration-cake", "cakes-sweets", "Bespoke multi-tier sponge cake finished in buttercream or ivory fondant.", "/images/about-planning.jpg", null, "per kg", 1, 1],
      ["Kozhikodan Black Halwa", "kozhikodan-halwa", "cakes-sweets", "Glossy coconut-oil heritage halwa studded with toasted cashews.", "/images/food-kerala.jpg", null, "per portion", 1, 0],
      ["Assorted Kaju Katli & Laddoo", "assorted-mithai", "cakes-sweets", "Festive platter of cashew fudge and saffron boondi laddoo.", "/images/service-catering.jpg", null, "per plate", 1, 0],

      // 13. Snacks
      ["Pazham Pori & Chai Counter", "pazham-pori-chai", "snacks", "Golden battered ripe Nendran plantain fritters served with cardamom tea.", "/images/food-starters.jpg", null, "per serving", 1, 1],
      ["Unnakkaya (Stuffed Plantain)", "unnakkaya", "snacks", "Malabar sweet plantain spindle filled with coconut, cardamom, and nuts.", "/images/food-starters.jpg", null, "per piece", 1, 0],
      ["Crisp Parippu Vada", "parippu-vada", "snacks", "Savory lentil fritters spiced with shallots, green chili, and curry leaves.", "/images/food-starters.jpg", null, "per piece", 1, 0],

      // 14. Special Kerala Dishes
      ["Traditional Kerala Sadya (22+ Items)", "traditional-kerala-sadya", "special-kerala-dishes", "Complete banana-leaf feast with Avial, Thoran, Olan, Kalan, Sambar, and two Payasams.", "/images/food-kerala.jpg", null, "per leaf", 1, 1],
      ["Karimeen Pollichathu", "karimeen-pollichathu", "special-kerala-dishes", "Pearl spot fish marinated in tangy masala and seared in banana leaf.", "/images/food-kerala.jpg", null, "per piece", 0, 1],
      ["Kollam Style Fish Curry", "kollam-fish-curry", "special-kerala-dishes", "Earthenware-simmered red chili and kudampuli coastal fish curry.", "/images/food-kerala.jpg", null, "per serving", 0, 0],

      // 15. Special Catering Packages
      ["Grand Wedding Feast Platter", "grand-wedding-feast-platter", "special-catering-packages", "Welcome drink, live starter counter, biriyani & sadya dual spread, and dessert bar.", "/images/hero-wedding.jpg", null, "per guest", 0, 1],
      ["Intimate Celebration High Tea", "intimate-celebration-high-tea", "special-catering-packages", "Artisanal welcome drinks, Kerala snacks, live chaat or pasta, and mini desserts.", "/images/about-planning.jpg", null, "per guest", 1, 0],
      ["Executive Corporate Banquet", "executive-corporate-banquet", "special-catering-packages", "Curated multi-cuisine buffet with plated desserts and formal service staff.", "/images/service-corporate.jpg", null, "per guest", 0, 0],
    ];

    const insertItem = db.prepare(`
      INSERT INTO food_items
        (name, slug, category_slug, description, image_url, price, unit_label, is_veg, is_featured, is_available)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);
    for (const item of items) {
      insertItem.run(...item);
    }
  }

  const serviceCount = db
    .prepare("SELECT COUNT(*) as count FROM services")
    .get() as { count: number };

  if (serviceCount.count === 0) {
    const services: Array<[string, string, string, string, string[], string, number]> = [
      [
        "wedding-events",
        "Wedding Events",
        "Bespoke Nikkah, Hindu & Christian Ceremonies",
        "End-to-end wedding orchestration from architectural mandap and stage styling to guest hospitality, seating flow, and grand reception dining.",
        ["Complete Venue Styling", "Custom Floral Mandap & Stage", "Guest Hospitality & Coordination", "Signature Wedding Feasts"],
        "/images/hero-wedding.jpg",
        1,
      ],
      [
        "engagement-functions",
        "Engagement Functions",
        "Intimate Ring Ceremonies & Betrothals",
        "Refined floral arches, candlelit reception lounges, and curated buffet or seated dining crafted for the first milestone together.",
        ["Editorial Floral Backdrops", "Warm Ambient Lighting", "Curated Buffet & Mocktail Bar", "Seamless Timeline Flow"],
        "/images/service-stage.jpg",
        2,
      ],
      [
        "birthday-celebrations",
        "Birthday Celebrations",
        "Milestone Dinners & Family Gatherings",
        "Thoughtfully styled tablescapes, custom cake focal points, live snack counters, and joyful guest experiences for every age.",
        ["Themed Tablescapes", "Custom Celebration Cakes", "Live Snack & Dessert Counters", "Family-Friendly Coordination"],
        "/images/about-planning.jpg",
        3,
      ],
      [
        "corporate-events",
        "Corporate Events",
        "Galas, Conferences & Executive Hospitality",
        "Polished formal staging, crisp AV & seating layouts, and punctual multi-cuisine executive catering tailored to corporate standards.",
        ["Formal Banquet Layouts", "Stage & Branding Integration", "Executive Buffet & High Tea", "Dedicated Event Supervisors"],
        "/images/service-corporate.jpg",
        4,
      ],
      [
        "private-functions",
        "Private Functions",
        "Anniversaries, Housewarmings & Naming Ceremonies",
        "Warm, intimate gatherings at private residences or boutique venues with tailored linen styling and authentic home-style catering.",
        ["Home & Courtyard Setups", "Custom Guest Counts", "Traditional & Fusion Menus", "Discreet On-Site Staff"],
        "/images/about-planning.jpg",
        5,
      ],
      [
        "catering-services",
        "Catering Services",
        "Kerala Sadya, Malabar Biriyani & Multi-Cuisine",
        "Hygienically prepared, richly flavored cuisine across 15 curated categories—served with traditional warmth and elegant buffet presentation.",
        ["15 Culinary Categories", "Authentic Sadya & Dum Biriyani", "Custom Recipe Requests", "Uniformed Service Brigade"],
        "/images/service-catering.jpg",
        6,
      ],
      [
        "stage-decoration",
        "Stage Decoration",
        "Olive, Ivory & Gold Architectural Floral Artistry",
        "Signature stage craftsmanship balancing fresh botanical arrangements, draped fabrics, warm brass accents, and flattering photography lighting.",
        ["Bespoke Backdrop Architecture", "Fresh Flowers & Drapery", "Brass Uruli & Candle Styling", "Entrance & Walkway Decor"],
        "/images/service-stage.jpg",
        7,
      ],
      [
        "custom-events",
        "Custom Events",
        "Tailored Productions Beyond Standard Categories",
        "Have an outdoor courtyard dinner, cultural night, or multi-day celebration in mind? Share your brief and we design every detail from scratch.",
        ["Concept-to-Execution Design", "Flexible Modular Services", "Dedicated Consultation with Sidhiqe", "Custom Culinary Pairings"],
        "/images/hero-wedding.jpg",
        8,
      ],
    ];

    const insertService = db.prepare(`
      INSERT INTO services (slug, title, tagline, description, highlights_json, image_url, sort_order, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1)
    `);
    for (const s of services) {
      insertService.run(s[0], s[1], s[2], s[3], JSON.stringify(s[4]), s[5], s[6]);
    }
  }

  const pkgCount = db
    .prepare("SELECT COUNT(*) as count FROM packages")
    .get() as { count: number };

  if (pkgCount.count === 0) {
    const pkgs: Array<[string, string, string, string, string[], number | null, number | null, string, number]> = [
      [
        "royal-wedding-signature",
        "Royal Wedding & Reception Signature",
        "Weddings",
        "Comprehensive wedding stage artistry, entrance walkway styling, welcome hospitality, and multi-course Malabar & Sadya dining experience.",
        [
          "Bespoke floral stage & couple seating",
          "Welcome drinks & live starter stations",
          "Choice of Thalassery Biriyani or Kerala Sadya spread",
          "Dessert, ice cream & traditional payasam bar",
          "Dedicated on-site coordination team",
        ],
        null,
        200,
        "/images/hero-wedding.jpg",
        1,
      ],
      [
        "traditional-kerala-sadya-feast",
        "Heritage Kerala Sadya Catering",
        "Catering",
        "Authentic banana-leaf Sadya prepared by seasoned traditional chefs with balanced coastal flavors and warm brass presentation.",
        [
          "22+ classic Sadya accompaniments & pickles",
          "Two signature Payasams (Palada & Ada Pradhaman)",
          "Banana-leaf dining setup & uniformed servers",
          "Optional welcome drink & evening snacks add-on",
        ],
        null,
        100,
        "/images/service-catering.jpg",
        1,
      ],
      [
        "engagement-intimate-soiree",
        "Intimate Engagement & Celebration",
        "Engagements & Birthdays",
        "Designed for 75–200 guests featuring an olive-and-gold photo backdrop, ambient table lighting, and curated multi-cuisine buffet.",
        [
          "Botanical floral arch & warm spotlighting",
          "Welcome mocktail & starter pass-arounds",
          "Main course with biriyani, breads & curries",
          "Custom cake table styling",
        ],
        null,
        75,
        "/images/service-corporate.jpg",
        0,
      ],
      [
        "corporate-gala-hospitality",
        "Corporate Banquet & Conference Package",
        "Corporate",
        "Seamless formal dining and stage management for annual meetings, award nights, and institutional celebrations across Kollam.",
        [
          "Formal round-table olive & ivory linen setup",
          "Morning high-tea & working lunch or gala dinner",
          "Stage podium & warm architectural lighting",
          "Punctual buffet turnover & service supervision",
        ],
        null,
        50,
        "/images/service-corporate.jpg",
        0,
      ],
    ];

    const insertPkg = db.prepare(`
      INSERT INTO packages
        (slug, name, category, description, highlights_json, price_per_person, min_guests, image_url, is_featured, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);
    for (const p of pkgs) {
      insertPkg.run(p[0], p[1], p[2], p[3], JSON.stringify(p[4]), p[5], p[6], p[7], p[8]);
    }
  }

  const galleryCount = db
    .prepare("SELECT COUNT(*) as count FROM gallery_items")
    .get() as { count: number };

  if (galleryCount.count === 0) {
    const gallery: Array<[string, string, string, string, string, number]> = [
      ["Olive & Gold Reception Pavilion", "Weddings", "Ayoor, Kollam", "Draped velvet canopy with antique chandeliers and ivory floral arches.", "/images/hero-wedding.jpg", 1],
      ["Ivory & Jasmine Floral Arch", "Stage Decor", "Kollam, Kerala", "Symmetrical floral arch with brass uruli bowls and warm spotlighting.", "/images/service-stage.jpg", 1],
      ["Royal Copper Buffet Presentation", "Catering", "Kollam, Kerala", "Hammered brass and copper chafing vessels styled with warm candlelight.", "/images/service-catering.jpg", 1],
      ["Candlelit Olive & Beige Tablescape", "Birthdays", "Ayoor, Kollam", "Fine beige linen, olive napkins, brushed gold cutlery, and white roses.", "/images/about-planning.jpg", 1],
      ["Executive Banquet Ballroom", "Corporate", "Kollam, Kerala", "Symmetrical round-table layout in warm beige and olive linen accents.", "/images/service-corporate.jpg", 1],
      ["Traditional Banana-Leaf Sadya", "Catering", "South Kerala", "Authentic Kerala feast service with brass payasam katori and heritage flavors.", "/images/food-kerala.jpg", 0],
      ["Thalassery Malabar Dum Biriyani", "Catering", "Kollam, Kerala", "Slow-steamed copper handi biriyani garnished with saffron, cashews, and mint.", "/images/food-biriyani.jpg", 0],
      ["Engagement Mocktail & Welcome Bar", "Engagements", "Ayoor, Kollam", "Chilled botanical spritzers and seasonal coolers in cut crystal stemware.", "/images/food-drinks.jpg", 0],
    ];

    const insertGal = db.prepare(`
      INSERT INTO gallery_items (title, category, location, description, image_url, is_featured)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    for (const g of gallery) {
      insertGal.run(...g);
    }
  }

  const testCount = db
    .prepare("SELECT COUNT(*) as count FROM testimonials")
    .get() as { count: number };

  if (testCount.count === 0) {
    const testimonials: Array<[string, string, string, string, number]> = [
      [
        "Sample Review — Wedding Family",
        "Wedding & Reception",
        "Ayoor, Kollam",
        "Replace this sample review in the Admin Dashboard with verified client feedback. Highlight stage elegance, punctuality, and menu taste.",
        5,
      ],
      [
        "Sample Review — Engagement Host",
        "Engagement Ceremony",
        "Kottarakkara, Kollam",
        "Editable sample testimonial slot. Use the Admin Dashboard to publish genuine words from families and corporate hosts.",
        5,
      ],
      [
        "Sample Review — Corporate Coordinator",
        "Annual Banquet",
        "Kollam",
        "Editable sample testimonial slot for showcasing verified corporate event and catering feedback.",
        5,
      ],
    ];

    const insertTest = db.prepare(`
      INSERT INTO testimonials (client_name, event_type, location, quote, rating, is_active)
      VALUES (?, ?, ?, ?, ?, 1)
    `);
    for (const t of testimonials) {
      insertTest.run(...t);
    }
  }

  const settingsCount = db
    .prepare("SELECT COUNT(*) as count FROM site_settings")
    .get() as { count: number };

  if (settingsCount.count === 0) {
    const settings: Array<[string, string]> = [
      ["map_query", "Ayoor, Kollam, Kerala"],
      ["whatsapp_primary", "9633146330"],
      ["proprietor", "Sidhiqe"],
      ["hero_headline", "We Turn Your Special Moments Into Extraordinary Memories."],
    ];
    const insertSet = db.prepare(
      "INSERT INTO site_settings (key, value) VALUES (?, ?)"
    );
    for (const s of settings) {
      insertSet.run(...s);
    }
  }
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getFoodCategories(): FoodCategory[] {
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT id, slug, name, description, sort_order FROM food_categories ORDER BY sort_order ASC, id ASC"
    )
    .all() as Array<{
    id: number;
    slug: string;
    name: string;
    description: string;
    sort_order: number;
  }>;
  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    description: r.description,
    sortOrder: r.sort_order,
  }));
}

export function getFoodItems(options?: { includeUnavailable?: boolean }): FoodItem[] {
  const db = getDb();
  const whereClause = options?.includeUnavailable ? "" : "WHERE f.is_available = 1";
  const rows = db
    .prepare(
      `SELECT f.id, f.name, f.slug, f.category_slug, c.name as category_name, f.description, f.image_url,
              f.price, f.unit_label, f.is_veg, f.is_featured, f.is_available
       FROM food_items f
       LEFT JOIN food_categories c ON c.slug = f.category_slug
       ${whereClause}
       ORDER BY c.sort_order ASC, f.is_featured DESC, f.id ASC`
    )
    .all() as Array<{
    id: number;
    name: string;
    slug: string;
    category_slug: string;
    category_name: string | null;
    description: string;
    image_url: string;
    price: number | null;
    unit_label: string | null;
    is_veg: number;
    is_featured: number;
    is_available: number;
  }>;

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    slug: r.slug,
    categorySlug: r.category_slug,
    categoryName: r.category_name ?? r.category_slug,
    description: r.description,
    imageUrl: r.image_url,
    price: r.price,
    unitLabel: r.unit_label,
    isVeg: Boolean(r.is_veg),
    isFeatured: Boolean(r.is_featured),
    isAvailable: Boolean(r.is_available),
  }));
}

export function getServices(options?: { includeInactive?: boolean }): ServiceItem[] {
  const db = getDb();
  const whereClause = options?.includeInactive ? "" : "WHERE is_active = 1";
  const rows = db
    .prepare(
      `SELECT id, slug, title, tagline, description, highlights_json, image_url, sort_order, is_active
       FROM services ${whereClause} ORDER BY sort_order ASC, id ASC`
    )
    .all() as Array<{
    id: number;
    slug: string;
    title: string;
    tagline: string;
    description: string;
    highlights_json: string;
    image_url: string;
    sort_order: number;
    is_active: number;
  }>;

  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    tagline: r.tagline,
    description: r.description,
    highlights: safeParseJson<string[]>(r.highlights_json, []),
    imageUrl: r.image_url,
    sortOrder: r.sort_order,
    isActive: Boolean(r.is_active),
  }));
}

export function getPackages(options?: { includeInactive?: boolean }): CateringPackage[] {
  const db = getDb();
  const whereClause = options?.includeInactive ? "" : "WHERE is_active = 1";
  const rows = db
    .prepare(
      `SELECT id, slug, name, category, description, highlights_json, price_per_person, min_guests, image_url, is_featured, is_active
       FROM packages ${whereClause} ORDER BY is_featured DESC, id ASC`
    )
    .all() as Array<{
    id: number;
    slug: string;
    name: string;
    category: string;
    description: string;
    highlights_json: string;
    price_per_person: number | null;
    min_guests: number | null;
    image_url: string;
    is_featured: number;
    is_active: number;
  }>;

  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    category: r.category,
    description: r.description,
    highlights: safeParseJson<string[]>(r.highlights_json, []),
    pricePerPerson: r.price_per_person,
    minGuests: r.min_guests,
    imageUrl: r.image_url,
    isFeatured: Boolean(r.is_featured),
    isActive: Boolean(r.is_active),
  }));
}

export function getGalleryItems(): GalleryItem[] {
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT id, title, category, location, description, image_url, is_featured FROM gallery_items ORDER BY is_featured DESC, id DESC"
    )
    .all() as Array<{
    id: number;
    title: string;
    category: string;
    location: string;
    description: string;
    image_url: string;
    is_featured: number;
  }>;

  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    category: r.category,
    location: r.location,
    description: r.description,
    imageUrl: r.image_url,
    isFeatured: Boolean(r.is_featured),
  }));
}

export function getTestimonials(options?: { includeInactive?: boolean }): Testimonial[] {
  const db = getDb();
  const whereClause = options?.includeInactive ? "" : "WHERE is_active = 1";
  const rows = db
    .prepare(
      `SELECT id, client_name, event_type, location, quote, rating, is_active FROM testimonials ${whereClause} ORDER BY id DESC`
    )
    .all() as Array<{
    id: number;
    client_name: string;
    event_type: string;
    location: string;
    quote: string;
    rating: number;
    is_active: number;
  }>;

  return rows.map((r) => ({
    id: r.id,
    clientName: r.client_name,
    eventType: r.event_type,
    location: r.location,
    quote: r.quote,
    rating: r.rating,
    isActive: Boolean(r.is_active),
  }));
}

export function getEnquiries(): EnquiryRecord[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, reference_code, customer_name, whatsapp_number, email, event_type, event_date, event_location,
              guest_count, catering_option, selected_menu_json, food_suggestions_json, decoration_requirements,
              additional_requirements, estimated_budget, status, source, admin_notes, created_at
       FROM enquiries ORDER BY id DESC`
    )
    .all() as Array<{
    id: number;
    reference_code: string;
    customer_name: string;
    whatsapp_number: string;
    email: string | null;
    event_type: string;
    event_date: string;
    event_location: string;
    guest_count: number;
    catering_option: string;
    selected_menu_json: string;
    food_suggestions_json: string;
    decoration_requirements: string | null;
    additional_requirements: string | null;
    estimated_budget: string | null;
    status: EnquiryStatus;
    source: "booking" | "contact" | "custom_event" | "package";
    admin_notes: string | null;
    created_at: string;
  }>;

  return rows.map((r) => ({
    id: r.id,
    referenceCode: r.reference_code,
    customerName: r.customer_name,
    whatsappNumber: r.whatsapp_number,
    email: r.email,
    eventType: r.event_type,
    eventDate: r.event_date,
    eventLocation: r.event_location,
    guestCount: r.guest_count,
    cateringOption: r.catering_option,
    selectedMenu: safeParseJson(r.selected_menu_json, []),
    foodSuggestions: safeParseJson(r.food_suggestions_json, []),
    decorationRequirements: r.decoration_requirements,
    additionalRequirements: r.additional_requirements,
    estimatedBudget: r.estimated_budget,
    status: r.status,
    source: r.source,
    adminNotes: r.admin_notes,
    createdAt: r.created_at,
  }));
}

export function getSiteSettings(): Record<string, string> {
  const db = getDb();
  const rows = db
    .prepare("SELECT key, value FROM site_settings")
    .all() as Array<{ key: string; value: string }>;
  const map: Record<string, string> = {};
  for (const r of rows) {
    map[r.key] = r.value;
  }
  return map;
}

function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

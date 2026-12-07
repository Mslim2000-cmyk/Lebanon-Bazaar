import bcrypt from "bcrypt";
import { and, eq, inArray, like } from "drizzle-orm";
import { db } from "./db";
import { seedDatabase } from "./seed";
import { storage } from "./storage";
import {
  users,
  userRoles,
  categories,
  sellers,
  sellerBalances,
  products,
  orders,
  orderItems,
  adminActions,
} from "@shared/schema";

interface DemoSellerSpec {
  email: string;
  firstName: string;
  lastName: string;
  businessName: string;
  businessNameAr: string;
  bio: string;
  phone: string;
  location: string;
  deliveryAreas: string[];
  profileImage: string;
  coverImage: string;
  status: "approved" | "pending";
}

interface DemoProductSpec {
  sellerEmail: string;
  categorySlug: string;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  priceUsd: string;
  images: string[];
  isFeatured: boolean;
  isAvailable?: boolean;
}

const DEMO_SELLERS: DemoSellerSpec[] = [
  {
    email: "byblos.jewelry@souqartisan.lb",
    firstName: "Nadia",
    lastName: "Khoury",
    businessName: "Byblos Silver & Gold",
    businessNameAr: "المجوهرات الجبيلية",
    bio: "Third-generation goldsmiths crafting sterling silver filigree, hammered cuffs, and Mediterranean stone heirloom jewelry in the historic souk of Jbeil.",
    phone: "+961 9 540 218",
    location: "Byblos (Jbeil), Mount Lebanon",
    deliveryAreas: ["Beirut", "Jbeil", "Batroun", "Jounieh", "Mount Lebanon"],
    profileImage: "/images/artisans/workshop-jewelry.jpg",
    coverImage: "/images/products/jewelry-necklace.jpg",
    status: "approved",
  },
  {
    email: "rashaya.pottery@souqartisan.lb",
    firstName: "Karim",
    lastName: "Haddad",
    businessName: "Rashaya Heritage Pottery",
    businessNameAr: "فخار راشيا التراثي",
    bio: "Hand-thrown stoneware bowls, amphorae, and traditional glazed ceramics fired in small batches in the Bekaa highlands.",
    phone: "+961 8 590 412",
    location: "Rashaya, Bekaa",
    deliveryAreas: ["Beirut", "Zahle", "Rashaya", "Chouf", "Saida"],
    profileImage: "/images/artisans/workshop-pottery.jpg",
    coverImage: "/images/products/pottery-bowl.jpg",
    status: "approved",
  },
  {
    email: "chouf.textiles@souqartisan.lb",
    firstName: "Layla",
    lastName: "Joumaa",
    businessName: "Chouf Silk & Loom",
    businessNameAr: "حرير الشوف والنول",
    bio: "Traditional wooden-loom weaving, hand-embroidered table linens, and natural-dyed organic cotton textiles from Deir el Qamar.",
    phone: "+961 5 501 874",
    location: "Deir el Qamar, Chouf",
    deliveryAreas: ["Beirut", "Chouf", "Aley", "Mount Lebanon", "Saida"],
    profileImage: "/images/artisans/workshop-weaving.jpg",
    coverImage: "/images/products/textiles-weave.jpg",
    status: "approved",
  },
  {
    email: "sidon.decor@souqartisan.lb",
    firstName: "Tarek",
    lastName: "Bizri",
    businessName: "Sidon Brass & Inlay",
    businessNameAr: "نحاس وصدف صيدا",
    bio: "Master artisans preserving Levantine pierced brass lanterns, hand-hammered copper coffee pots, and geometric wood marquetry.",
    phone: "+961 7 723 190",
    location: "Old Souk, Saida",
    deliveryAreas: ["Saida", "Beirut", "Tyre", "Nabatieh", "Mount Lebanon"],
    profileImage: "/images/artisans/workshop-copper.jpg",
    coverImage: "/images/products/homedecor-lantern.jpg",
    status: "approved",
  },
  {
    email: "beirut.art@souqartisan.lb",
    firstName: "Mira",
    lastName: "Nassar",
    businessName: "Mar Mikhael Atelier",
    businessNameAr: "مرسم مار مخايل",
    bio: "Original oil paintings, archival prints, and heritage architectural studies celebrating Lebanon's cedar forests and coastal skylines.",
    phone: "+961 1 562 930",
    location: "Mar Mikhael, Beirut",
    deliveryAreas: ["Beirut", "Jounieh", "Jbeil", "Batroun", "Tripoli"],
    profileImage: "/images/products/art-beirut.jpg",
    coverImage: "/images/products/art-cedars.jpg",
    status: "approved",
  },
  {
    email: "tripoli.craft@souqartisan.lb",
    firstName: "Rami",
    lastName: "Sabbagh",
    businessName: "Tripoli Saddle & Olive",
    businessNameAr: "جلديات وخشب طرابلس",
    bio: "Full-grain vegetable-tanned leather satchels, hand-bound journals, and carved northern Lebanese olive wood tableware.",
    phone: "+961 6 614 385",
    location: "El Mina, Tripoli",
    deliveryAreas: ["Tripoli", "Batroun", "Jbeil", "Beirut", "Koura"],
    profileImage: "/images/artisans/workshop-leather.jpg",
    coverImage: "/images/products/leather-satchel.jpg",
    status: "approved",
  },
  {
    email: "sarafand.glass@souqartisan.lb",
    firstName: "Hassan",
    lastName: "Khalife",
    businessName: "Sarafand Blown Glass",
    businessNameAr: "زجاج الصرفند اليدوي",
    bio: "Keeping the 2,000-year-old Phoenician free-blown glassmaking craft alive using recycled Mediterranean glass and hand-cut mosaic lamps.",
    phone: "+961 7 440 721",
    location: "Sarafand, South Lebanon",
    deliveryAreas: ["Saida", "Tyre", "Beirut", "Mount Lebanon"],
    profileImage: "/images/artisans/workshop-glass.jpg",
    coverImage: "/images/products/glass-lantern.jpg",
    status: "approved",
  },
  {
    email: "batroun.botanicals@souqartisan.lb",
    firstName: "Yara",
    lastName: "Salameh",
    businessName: "Batroun Beeswax & Wood",
    businessNameAr: "شمع وخشب البترون",
    bio: "Hand-poured mountain beeswax candles and carved olive wood home accents crafted in small seasonal batches in Batroun.",
    phone: "+961 6 742 119",
    location: "Batroun, North Lebanon",
    deliveryAreas: ["Batroun", "Jbeil", "Tripoli", "Beirut"],
    profileImage: "/images/artisans/workshop-wood.jpg",
    coverImage: "/images/products/woodwork-olive.jpg",
    status: "pending",
  },
];

const DEMO_PRODUCTS: DemoProductSpec[] = [
  // Jewelry (3)
  {
    sellerEmail: "byblos.jewelry@souqartisan.lb",
    categorySlug: "jewelry",
    name: "Byblos Gold-Plated Cabochon Drop Earrings",
    nameAr: "أقراط جبيل مطلية بالذهب مع أحجار كريمة",
    description:
      "Hand-forged 18k gold-plated sterling silver drop earrings featuring twisted rope bezels and natural moonstone cabochons, crafted in our Jbeil studio.",
    descriptionAr:
      "أقراط مصنوعة يدوياً من الفضة المطلية بالذهب عيار ١٨ مع أحجار طبيعية في مشغلنا في جبيل.",
    priceUsd: "78.00",
    images: ["/images/products/jewelry-necklace.jpg", "/images/products/jewelry-earrings.jpg"],
    isFeatured: true,
  },
  {
    sellerEmail: "byblos.jewelry@souqartisan.lb",
    categorySlug: "jewelry",
    name: "Hammered Silver & Turquoise Bezel Ring",
    nameAr: "خاتم فضة مطروق يدوياً بحجر الفيروز",
    description:
      "Solid 925 sterling silver band with hand-hammered texture and a polished Mediterranean turquoise stone set in a classic raised bezel.",
    descriptionAr:
      "خاتم من الفضة الإسترلينية عيار ٩٢٥ بنقشة مطروقة يدوياً وحجر فيروز طبيعي.",
    priceUsd: "64.00",
    images: ["/images/products/jewelry-ring.jpg"],
    isFeatured: false,
  },
  {
    sellerEmail: "byblos.jewelry@souqartisan.lb",
    categorySlug: "jewelry",
    name: "Mediterranean Pearl & Sapphire Cascade Earrings",
    nameAr: "أقراط اللؤلؤ والياقوت الأزرق اليدوية",
    description:
      "Delicate hand-wrapped freshwater pearls paired with faceted deep-blue quartz teardrops on gold-filled chains for effortless evening elegance.",
    descriptionAr:
      "أقراط متدلية من اللؤلؤ الطبيعي والكريستال الأزرق مشغولة يدوياً بعناية فائقة.",
    priceUsd: "92.00",
    images: ["/images/products/jewelry-earrings.jpg"],
    isFeatured: false,
  },

  // Pottery & Ceramics (3)
  {
    sellerEmail: "rashaya.pottery@souqartisan.lb",
    categorySlug: "pottery",
    name: "Hand-Painted Heritage Ceramic Bowl",
    nameAr: "وعاء خزفي تراثي مرسوم يدوياً",
    description:
      "Wheel-thrown stoneware serving bowl hand-painted in warm ochre, cobalt, and emerald mineral glazes inspired by Levantine storytelling pottery.",
    descriptionAr:
      "وعاء تقديم من الفخار المشغول على الدولاب والمرسوم يدوياً بألوان معدنية دافئة.",
    priceUsd: "48.00",
    images: ["/images/products/pottery-bowl.jpg"],
    isFeatured: true,
  },
  {
    sellerEmail: "rashaya.pottery@souqartisan.lb",
    categorySlug: "pottery",
    name: "Incised Terracotta Mountain Amphora",
    nameAr: "جرة فخارية تقليدية من طين راشيا",
    description:
      "Authentic hand-coiled terracotta vessel featuring hand-carved geometric diamond bands, kiln-fired for natural earthy texture.",
    descriptionAr:
      "جرة طينية مصنوعة يدوياً بزخارف هندسية محفورة ومشوية في أفران راشيا التقليدية.",
    priceUsd: "68.00",
    images: ["/images/products/pottery-amphora.jpg"],
    isFeatured: false,
  },
  {
    sellerEmail: "rashaya.pottery@souqartisan.lb",
    categorySlug: "pottery",
    name: "Glazed Relief Decorative Ceramic Jar",
    nameAr: "مزهرية خزفية مزججة بنقوش بارزة",
    description:
      "Collector-grade ceramic vessel finished with layered mineral glazes and delicate raised relief motifs for entryway or dining display.",
    descriptionAr:
      "تحفة خزفية فاخرة مزينة بنقوش بارزة وتزجيج متعدد الطبقات لديكور المنزل.",
    priceUsd: "115.00",
    images: ["/images/products/pottery-pitcher.jpg"],
    isFeatured: false,
  },

  // Textiles & Weaving (2)
  {
    sellerEmail: "chouf.textiles@souqartisan.lb",
    categorySlug: "textiles",
    name: "Chouf Hand-Loomed Striped Woven Tapestry",
    nameAr: "نسيج شوف اليدوي المخطط بالألوان التراثية",
    description:
      "Tightly woven on a traditional wooden treadle loom using organic cotton and wool yarns accented with fine floral motif bands.",
    descriptionAr:
      "منسوج يدوياً على النول الخشبي التقليدي من القطن والصوف الطبيعي بزخارف نباتية دقيقة.",
    priceUsd: "85.00",
    images: ["/images/products/textiles-weave.jpg", "/images/artisans/workshop-weaving.jpg"],
    isFeatured: true,
  },
  {
    sellerEmail: "chouf.textiles@souqartisan.lb",
    categorySlug: "textiles",
    name: "Crimson & Gold Botanical Embroidered Runner",
    nameAr: "مفرش طاولة مطرز يدوياً بخيوط الحرير والذهب",
    description:
      "Rich crimson woven textile embellished with traditional couched silk and metallic-gold vine embroidery by Chouf needlework artisans.",
    descriptionAr:
      "مفرش طاولة فاخر باللون القرمزي مطرز يدوياً بزخارف أوراق العنب والخيوط الذهبية.",
    priceUsd: "74.00",
    images: ["/images/products/textiles-embroidery.jpg"],
    isFeatured: false,
  },

  // Home Decor (3)
  {
    sellerEmail: "sidon.decor@souqartisan.lb",
    categorySlug: "home-decor",
    name: "Sidon Pierced Brass Geometric Lantern",
    nameAr: "فانوس صيدا النحاسي المخرم يدوياً",
    description:
      "Hand-pierced solid brass hanging lantern that casts intricate starlight shadow patterns across walls and patios when illuminated.",
    descriptionAr:
      "فانوس نحاسي مخرم يدوياً في أسواق صيدا القديمة ينشر أنماطاً ضوئية ساحرة في المساء.",
    priceUsd: "110.00",
    images: ["/images/products/homedecor-lantern.jpg"],
    isFeatured: true,
  },
  {
    sellerEmail: "sidon.decor@souqartisan.lb",
    categorySlug: "home-decor",
    name: "Hand-Hammered Lebanese Copper Rakweh",
    nameAr: "ركوة قهوة نحاسية مطروقة يدوياً",
    description:
      "Artisan-forged heavy-gauge hammered copper coffee pot (rakweh) lined with food-safe pure tin and fitted with a pierced brass handle.",
    descriptionAr:
      "ركوة قهوة عربية تقليدية من النحاس المطروق يدوياً ومطلية بالقصدير الصحي مع مقبض مزخرف.",
    priceUsd: "42.00",
    images: ["/images/products/homedecor-copper.jpg"],
    isFeatured: true,
  },
  {
    sellerEmail: "sidon.decor@souqartisan.lb",
    categorySlug: "home-decor",
    name: "Walnut Marquetry Keepsake Jewelry Box",
    nameAr: "صندوق مجوهرات خشبي مطعم بالزخارف الهندسية",
    description:
      "Handcrafted walnut and fruitwood keepsake box featuring fine geometric diamond marquetry and a velvet-lined interior.",
    descriptionAr:
      "صندوق خشبي فاخر مصنوع يدوياً من خشب الجوز ومطعم بأنماط هندسية لحفظ المجوهرات.",
    priceUsd: "65.00",
    images: ["/images/products/homedecor-inlay.jpg"],
    isFeatured: false,
  },

  // Art & Paintings (2)
  {
    sellerEmail: "beirut.art@souqartisan.lb",
    categorySlug: "art",
    name: "Pilgrimage to the Cedars — Archival Canvas Edition",
    nameAr: "لوحة أرز لبنان التراثية — طبعة فنية مؤطرة",
    description:
      "Museum-grade giclée canvas print celebrating the iconic ancient Cedars of Lebanon against snow-dusted mountain ridges, hand-varnished in Beirut.",
    descriptionAr:
      "لوحة فنية عالية الجودة تجسد أرز لبنان الشامخ في أعالي الجبال، مجهزة ومطلية يدوياً في بيروت.",
    priceUsd: "145.00",
    images: ["/images/products/art-cedars.jpg"],
    isFeatured: true,
  },
  {
    sellerEmail: "beirut.art@souqartisan.lb",
    categorySlug: "art",
    name: "Historic View of Beirut & Mount Lebanon Print",
    nameAr: "لوحة بانوراما بيروت القديمة وجبل لبنان",
    description:
      "Fine-art archival reproduction of classic 19th-century Beirut coastal vistas with snow-capped Mount Sannine on textured cotton rag paper.",
    descriptionAr:
      "طبعة فنية فاخرة على ورق القطن الفاخر لمنظر تاريخي يجمع بين ساحل بيروت وقمم جبل لبنان.",
    priceUsd: "120.00",
    images: ["/images/products/art-beirut.jpg"],
    isFeatured: false,
  },

  // Leather Goods (2)
  {
    sellerEmail: "tripoli.craft@souqartisan.lb",
    categorySlug: "leather",
    name: "Crimson Saddle-Stitched Leather Satchel",
    nameAr: "حقيبة كتف جلدية فاخرة محاكة يدوياً",
    description:
      "Full-grain vegetable-tanned leather crossbody satchel crafted in Tripoli with solid metal buckles, reinforced gussets, and hand-burnished edges.",
    descriptionAr:
      "حقيبة يد وكتف من الجلد الطبيعي المدبوغ نباتياً والمخاط يدوياً بإبزيم معدني متين.",
    priceUsd: "165.00",
    images: ["/images/products/leather-satchel.jpg"],
    isFeatured: true,
  },
  {
    sellerEmail: "tripoli.craft@souqartisan.lb",
    categorySlug: "leather",
    name: "Hand-Bound Pebbled Leather Travel Journal",
    nameAr: "دفتر مذكرات مغلف بالجلد الطبيعي",
    description:
      "Compact pocket-sized travel notebook wrapped in supple stitched cognac leather with thick fountain-pen-friendly cream cotton pages.",
    descriptionAr:
      "دفتر ملاحظات عملي مغلف بالجلد الطبيعي المحاك يدوياً مع أوراق قطنية فاخرة.",
    priceUsd: "36.00",
    images: ["/images/products/leather-journal.jpg"],
    isFeatured: false,
  },

  // Woodwork (2)
  {
    sellerEmail: "tripoli.craft@souqartisan.lb",
    categorySlug: "woodwork",
    name: "Carved Lebanese Olive Wood Salad Bowl",
    nameAr: "وعاء سلطة منحوت من خشب الزيتون اللبناني",
    description:
      "Turned from sustainably pruned northern Lebanese olive wood, revealing dramatic natural grain patterns and finished with food-safe beeswax.",
    descriptionAr:
      "وعاء تقديم منحوت من خشب الزيتون اللبناني الطبيعي ومعالج بشمع العسل النقي.",
    priceUsd: "54.00",
    images: ["/images/products/woodwork-olive.jpg"],
    isFeatured: false,
  },
  {
    sellerEmail: "tripoli.craft@souqartisan.lb",
    categorySlug: "woodwork",
    name: "Hand-Turned Olive Wood Mortar & Pestle",
    nameAr: "هاون ومدقة يدوية من خشب الزيتون",
    description:
      "Heavy, solid-carved wooden mortar and pestle ideal for crushing garlic, pine nuts, and traditional Lebanese spices without absorbing odors.",
    descriptionAr:
      "هاون تقليدي متين منحوت من قطعة واحدة من الخشب الصلب لطحن الثوم والتوابل.",
    priceUsd: "38.00",
    images: ["/images/products/woodwork-carved.jpg"],
    isFeatured: false,
  },

  // Glass Art (2)
  {
    sellerEmail: "sarafand.glass@souqartisan.lb",
    categorySlug: "glass-art",
    name: "Sarafand Handblown Mosaic Chandelier Lamp",
    nameAr: "ثريا فسيفساء زجاجية يدوية من الصرفند",
    description:
      "Three-tier artisan chandelier featuring hundreds of hand-cut colored glass tesserae set onto blown-glass globes with antique bronze fittings.",
    descriptionAr:
      "ثريا ثلاثية من الفسيفساء الزجاجية الملونة المجمعة يدوياً بألوان دافئة وإطار برونزي.",
    priceUsd: "135.00",
    images: ["/images/products/glass-lantern.jpg"],
    isFeatured: true,
  },
  {
    sellerEmail: "sarafand.glass@souqartisan.lb",
    categorySlug: "glass-art",
    name: "Amber Free-Blown Phoenician Glass Vessel",
    nameAr: "آنية زجاجية فينيقية منفوخة يدوياً",
    description:
      "Individually mouth-blown in Sarafand using recycled glass heated in a wood-fired furnace, showcasing natural air-bubble textures and amber glow.",
    descriptionAr:
      "قطعة فنية منفوخة بالفم على الطريقة الفينيقية التقليدية في مشاغل الصرفند.",
    priceUsd: "58.00",
    images: ["/images/products/glass-carafe.jpg", "/images/artisans/workshop-glass.jpg"],
    isFeatured: false,
  },
];

async function ensureUser(params: {
  email: string;
  firstName: string;
  lastName: string;
  passwordHash: string;
  rolesToAssign: string[];
}) {
  const existing = await storage.getUserByEmail(params.email);
  let user = existing;
  if (!user) {
    user = await storage.createUser({
      email: params.email,
      passwordHash: params.passwordHash,
      firstName: params.firstName,
      lastName: params.lastName,
    });
  }
  for (const roleName of params.rolesToAssign) {
    await storage.assignRoleToUser(user.id, roleName);
  }
  return user;
}

async function cleanupSmokeTestData() {
  const testSellers = await db
    .select({ id: sellers.id })
    .from(sellers)
    .where(like(sellers.businessName, "test_audit_%"));

  const testSellerIds = testSellers.map((s) => s.id);

  const smokeOrders = await db
    .select({ id: orders.id })
    .from(orders)
    .where(like(orders.orderNumber, "SA-SMOKE-%"));

  const smokeOrderIds = smokeOrders.map((o) => o.id);

  if (smokeOrderIds.length > 0) {
    await db.delete(orderItems).where(inArray(orderItems.orderId, smokeOrderIds));
    await db.delete(orders).where(inArray(orders.id, smokeOrderIds));
  }

  if (testSellerIds.length > 0) {
    const testProds = await db
      .select({ id: products.id })
      .from(products)
      .where(inArray(products.sellerId, testSellerIds));
    const testProdIds = testProds.map((p) => p.id);

    if (testProdIds.length > 0) {
      await db.delete(orderItems).where(inArray(orderItems.productId, testProdIds));
      await db.delete(products).where(inArray(products.id, testProdIds));
    }

    await db.delete(orders).where(inArray(orders.sellerId, testSellerIds));
    await db.delete(sellerBalances).where(inArray(sellerBalances.sellerId, testSellerIds));
    await db.delete(sellers).where(inArray(sellers.id, testSellerIds));
  }

  const testProducts = await db
    .select({ id: products.id })
    .from(products)
    .where(like(products.name, "test_audit_%"));
  if (testProducts.length > 0) {
    const ids = testProducts.map((p) => p.id);
    await db.delete(orderItems).where(inArray(orderItems.productId, ids));
    await db.delete(products).where(inArray(products.id, ids));
  }

  const testUser = await storage.getUserByEmail("test@test.com");
  if (testUser) {
    await db.delete(userRoles).where(eq(userRoles.userId, testUser.id));
    await db.delete(users).where(eq(users.id, testUser.id));
  }
}

export async function seedDemoData() {
  console.log("1. Bootstrapping roles & categories...");
  await seedDatabase();

  console.log("2. Cleaning up smoke-test artifacts...");
  await cleanupSmokeTestData();

  const passwordHash = await bcrypt.hash("DemoPass123!", 10);

  // Ensure existing superadmin has admin role if present
  const existingAdmin = await storage.getUserByEmail("superadmin@almahata.com");
  let adminActorId = existingAdmin?.id;
  if (existingAdmin) {
    await storage.assignRoleToUser(existingAdmin.id, "admin");
    await storage.assignRoleToUser(existingAdmin.id, "buyer");
  }

  // Ensure a demo buyer & demo admin fallback if needed
  const demoBuyer = await ensureUser({
    email: "buyer@souqartisan.lb",
    firstName: "Zeina",
    lastName: "Mansour",
    passwordHash,
    rolesToAssign: ["buyer"],
  });

  if (!adminActorId) {
    const fallbackAdmin = await ensureUser({
      email: "admin@souqartisan.lb",
      firstName: "Platform",
      lastName: "Admin",
      passwordHash,
      rolesToAssign: ["buyer", "admin"],
    });
    adminActorId = fallbackAdmin.id;
  }

  console.log("3. Seeding Lebanese artisan workshops...");
  const sellerByEmail = new Map<string, typeof sellers.$inferSelect>();

  for (const spec of DEMO_SELLERS) {
    const rolesToAssign = spec.status === "approved" ? ["buyer", "seller"] : ["buyer"];
    const owner = await ensureUser({
      email: spec.email,
      firstName: spec.firstName,
      lastName: spec.lastName,
      passwordHash,
      rolesToAssign,
    });

    let [existingSeller] = await db
      .select()
      .from(sellers)
      .where(eq(sellers.ownerUserId, owner.id));

    if (!existingSeller) {
      const [inserted] = await db
        .insert(sellers)
        .values({
          ownerUserId: owner.id,
          businessName: spec.businessName,
          businessNameAr: spec.businessNameAr,
          bio: spec.bio,
          phone: spec.phone,
          location: spec.location,
          deliveryAreas: spec.deliveryAreas,
          profileImage: spec.profileImage,
          coverImage: spec.coverImage,
          status: spec.status,
          reviewedAt: spec.status === "approved" ? new Date() : null,
          reviewedBy: spec.status === "approved" ? adminActorId : null,
        })
        .returning();
      existingSeller = inserted;

      await db
        .insert(sellerBalances)
        .values({ sellerId: existingSeller.id })
        .onConflictDoNothing();

      if (spec.status === "approved") {
        await storage.logAdminAction({
          adminUserId: adminActorId,
          action: "seller_approved",
          targetType: "seller",
          targetId: existingSeller.id,
          metadata: { businessName: spec.businessName, status: "approved" },
        });
      }
    } else {
      const [updated] = await db
        .update(sellers)
        .set({
          businessName: spec.businessName,
          businessNameAr: spec.businessNameAr,
          bio: spec.bio,
          phone: spec.phone,
          location: spec.location,
          deliveryAreas: spec.deliveryAreas,
          profileImage: spec.profileImage,
          coverImage: spec.coverImage,
          status: spec.status,
          updatedAt: new Date(),
        })
        .where(eq(sellers.id, existingSeller.id))
        .returning();
      existingSeller = updated;
    }

    sellerByEmail.set(spec.email, existingSeller);
  }

  console.log("4. Seeding handcrafted products...");
  const allCategories = await db.select().from(categories);
  const categoryBySlug = new Map(allCategories.map((c) => [c.slug, c]));
  const productByName = new Map<string, typeof products.$inferSelect>();

  for (const prodSpec of DEMO_PRODUCTS) {
    const seller = sellerByEmail.get(prodSpec.sellerEmail);
    const category = categoryBySlug.get(prodSpec.categorySlug);
    if (!seller || !category) continue;

    const [existingProd] = await db
      .select()
      .from(products)
      .where(and(eq(products.sellerId, seller.id), eq(products.name, prodSpec.name)));

    if (!existingProd) {
      const [inserted] = await db
        .insert(products)
        .values({
          sellerId: seller.id,
          categoryId: category.id,
          name: prodSpec.name,
          nameAr: prodSpec.nameAr,
          description: prodSpec.description,
          descriptionAr: prodSpec.descriptionAr,
          priceUsd: prodSpec.priceUsd,
          images: prodSpec.images,
          isAvailable: prodSpec.isAvailable ?? true,
          isFeatured: prodSpec.isFeatured,
        })
        .returning();
      productByName.set(prodSpec.name, inserted);
    } else {
      const [updated] = await db
        .update(products)
        .set({
          categoryId: category.id,
          nameAr: prodSpec.nameAr,
          description: prodSpec.description,
          descriptionAr: prodSpec.descriptionAr,
          priceUsd: prodSpec.priceUsd,
          images: prodSpec.images,
          isFeatured: prodSpec.isFeatured,
          isAvailable: prodSpec.isAvailable ?? true,
          deletedAt: null,
          updatedAt: new Date(),
        })
        .where(eq(products.id, existingProd.id))
        .returning();
      productByName.set(prodSpec.name, updated);
    }
  }

  console.log("5. Seeding realistic COD orders & seller balances...");
  const demoOrders: Array<{
    orderNumber: string;
    sellerEmail: string;
    buyerName: string;
    buyerPhone: string;
    buyerEmail: string;
    deliveryAddress: string;
    deliveryNotes: string | null;
    status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
    items: Array<{ productName: string; quantity: number }>;
  }> = [
    {
      orderNumber: "SA-DEMO-1001",
      sellerEmail: "byblos.jewelry@souqartisan.lb",
      buyerName: "Zeina Mansour",
      buyerPhone: "+961 3 412 889",
      buyerEmail: "buyer@souqartisan.lb",
      deliveryAddress: "Achrafieh, Sassine Square, Bldg 14, Beirut",
      deliveryNotes: "Call 15 minutes before arrival",
      status: "delivered",
      items: [
        { productName: "Byblos Gold-Plated Cabochon Drop Earrings", quantity: 1 },
        { productName: "Hammered Silver & Turquoise Bezel Ring", quantity: 1 },
      ],
    },
    {
      orderNumber: "SA-DEMO-1002",
      sellerEmail: "sidon.decor@souqartisan.lb",
      buyerName: "Jad Abi Nader",
      buyerPhone: "+961 70 882 310",
      buyerEmail: "jad.n@example.com",
      deliveryAddress: "Verdun Street, Al Bustan Tower, Fl 6, Beirut",
      deliveryNotes: "Gift wrap requested",
      status: "delivered",
      items: [
        { productName: "Sidon Pierced Brass Geometric Lantern", quantity: 1 },
        { productName: "Hand-Hammered Lebanese Copper Rakweh", quantity: 2 },
      ],
    },
    {
      orderNumber: "SA-DEMO-1003",
      sellerEmail: "beirut.art@souqartisan.lb",
      buyerName: "Nour El Hage",
      buyerPhone: "+961 71 205 944",
      buyerEmail: "nour.h@example.com",
      deliveryAddress: "Dbayeh Waterfront, Block C, Metn",
      deliveryNotes: null,
      status: "delivered",
      items: [{ productName: "Pilgrimage to the Cedars — Archival Canvas Edition", quantity: 1 }],
    },
    {
      orderNumber: "SA-DEMO-1004",
      sellerEmail: "tripoli.craft@souqartisan.lb",
      buyerName: "Rayan Choucair",
      buyerPhone: "+961 3 998 124",
      buyerEmail: "rayan@example.com",
      deliveryAddress: "Hamra, Bliss Street, Apt 4B, Beirut",
      deliveryNotes: "Leave with building concierge if unavailable",
      status: "shipped",
      items: [
        { productName: "Crimson Saddle-Stitched Leather Satchel", quantity: 1 },
        { productName: "Hand-Bound Pebbled Leather Travel Journal", quantity: 1 },
      ],
    },
    {
      orderNumber: "SA-DEMO-1005",
      sellerEmail: "rashaya.pottery@souqartisan.lb",
      buyerName: "Maya Fares",
      buyerPhone: "+961 76 310 552",
      buyerEmail: "maya.f@example.com",
      deliveryAddress: "Jounieh, Sahel Alma, Villa 9, Keserwan",
      deliveryNotes: "Fragile ceramic packaging",
      status: "confirmed",
      items: [
        { productName: "Hand-Painted Heritage Ceramic Bowl", quantity: 2 },
        { productName: "Incised Terracotta Mountain Amphora", quantity: 1 },
      ],
    },
    {
      orderNumber: "SA-DEMO-1006",
      sellerEmail: "sarafand.glass@souqartisan.lb",
      buyerName: "Sami Karam",
      buyerPhone: "+961 3 771 605",
      buyerEmail: "sami.k@example.com",
      deliveryAddress: "Baabda, Presidential Palace Rd, Bldg 22",
      deliveryNotes: null,
      status: "pending",
      items: [{ productName: "Sarafand Handblown Mosaic Chandelier Lamp", quantity: 1 }],
    },
    {
      orderNumber: "SA-DEMO-1007",
      sellerEmail: "chouf.textiles@souqartisan.lb",
      buyerName: "Carla Gemayel",
      buyerPhone: "+961 70 554 218",
      buyerEmail: "carla.g@example.com",
      deliveryAddress: "Bikfaya, Main Square, Mount Lebanon",
      deliveryNotes: null,
      status: "pending",
      items: [
        { productName: "Chouf Hand-Loomed Striped Woven Tapestry", quantity: 1 },
        { productName: "Crimson & Gold Botanical Embroidered Runner", quantity: 1 },
      ],
    },
    {
      orderNumber: "SA-DEMO-1008",
      sellerEmail: "byblos.jewelry@souqartisan.lb",
      buyerName: "Dina Traboulsi",
      buyerPhone: "+961 71 445 009",
      buyerEmail: "dina.t@example.com",
      deliveryAddress: "Zahle, Boulevard Road, Bekaa",
      deliveryNotes: "Cancelled by buyer prior to dispatch",
      status: "cancelled",
      items: [{ productName: "Mediterranean Pearl & Sapphire Cascade Earrings", quantity: 1 }],
    },
  ];

  for (const ordSpec of demoOrders) {
    const seller = sellerByEmail.get(ordSpec.sellerEmail);
    if (!seller) continue;

    const [existingOrder] = await db
      .select()
      .from(orders)
      .where(eq(orders.orderNumber, ordSpec.orderNumber));

    if (existingOrder) continue;

    let subtotal = 0;
    const itemRows: Array<{
      productId: string;
      productName: string;
      quantity: number;
      priceUsd: string;
    }> = [];

    for (const item of ordSpec.items) {
      const prod = productByName.get(item.productName);
      if (!prod) continue;
      const unitPrice = Number(prod.priceUsd);
      subtotal += unitPrice * item.quantity;
      itemRows.push({
        productId: prod.id,
        productName: prod.name,
        quantity: item.quantity,
        priceUsd: unitPrice.toFixed(2),
      });
    }

    if (itemRows.length === 0) continue;

    const commissionRate = Number(seller.commissionRate);
    const commission = subtotal * commissionRate;
    const sellerNet = subtotal - commission;
    const paymentStatus =
      ordSpec.status === "delivered"
        ? "collected"
        : ordSpec.status === "cancelled"
        ? "failed"
        : "pending";

    const [insertedOrder] = await db
      .insert(orders)
      .values({
        orderNumber: ordSpec.orderNumber,
        sellerId: seller.id,
        buyerUserId: ordSpec.buyerEmail === demoBuyer.email ? demoBuyer.id : null,
        buyerName: ordSpec.buyerName,
        buyerPhone: ordSpec.buyerPhone,
        buyerEmail: ordSpec.buyerEmail,
        deliveryAddress: ordSpec.deliveryAddress,
        deliveryNotes: ordSpec.deliveryNotes,
        status: ordSpec.status,
        paymentMethod: "cod",
        paymentStatus,
        subtotalUsd: subtotal.toFixed(2),
        commissionUsd: commission.toFixed(2),
        sellerNetUsd: sellerNet.toFixed(2),
        totalUsd: subtotal.toFixed(2),
      })
      .returning();

    await db.insert(orderItems).values(
      itemRows.map((row) => ({ ...row, orderId: insertedOrder.id }))
    );
  }

  console.log("6. Reconciling seller balances...");
  for (const seller of Array.from(sellerByEmail.values())) {
    const sellerOrders = await db
      .select()
      .from(orders)
      .where(eq(orders.sellerId, seller.id));

    let available = 0;
    let pending = 0;
    for (const o of sellerOrders) {
      const net = Number(o.sellerNetUsd);
      if (o.status === "delivered") available += net;
      else if (o.status !== "cancelled") pending += net;
    }

    await db
      .insert(sellerBalances)
      .values({
        sellerId: seller.id,
        availableUsd: available.toFixed(2),
        pendingUsd: pending.toFixed(2),
      })
      .onConflictDoUpdate({
        target: sellerBalances.sellerId,
        set: {
          availableUsd: available.toFixed(2),
          pendingUsd: pending.toFixed(2),
          updatedAt: new Date(),
        },
      });
  }

  console.log("Demo seed complete!");
}

if (
  process.argv[1]?.endsWith("seed-demo.ts") ||
  process.argv[1]?.endsWith("seed-demo.js")
) {
  seedDemoData()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("Demo seed failed:", err);
      process.exit(1);
    });
}

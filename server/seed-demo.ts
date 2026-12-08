import bcrypt from "bcryptjs";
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
    bio: "Third-generation goldsmiths crafting 925 sterling silver filigree, hammered cuffs, and Mediterranean gemstone heirloom jewelry in the historic souk of Jbeil.",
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
    bio: "Hand-thrown stoneware bowls, terracotta amphorae, and traditional mineral-glazed ceramics fired in small batches in the Bekaa highlands.",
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
    bio: "Traditional wooden-loom weaving, hand-embroidered table runners, and natural-dyed kilim cushions crafted in Deir el Qamar.",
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
    bio: "Master artisans preserving Levantine pierced brass lanterns, tin-lined hammered copper cezves, and geometric walnut marquetry.",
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
    bio: "Museum-grade archival canvas editions, original oil paintings, and heritage coastal studies celebrating Lebanon's cedars and Beirut skylines.",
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
    bio: "Sustainably pruned northern Lebanese olive wood serving boards, carved mortars, and vegetable-tanned leather goods from El Mina.",
    phone: "+961 6 614 385",
    location: "El Mina, Tripoli",
    deliveryAreas: ["Tripoli", "Batroun", "Jbeil", "Beirut", "Koura"],
    profileImage: "/images/artisans/workshop-wood.jpg",
    coverImage: "/images/products/woodwork-olive.jpg",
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
    email: "baalbek.calligraphy@souqartisan.lb",
    firstName: "Ziad",
    lastName: "Al-Moussawi",
    businessName: "Baalbek Calligraphy & Mosaic",
    businessNameAr: "خط وفسيفساء بعلبك",
    bio: "Classical Thuluth Arabic calligraphy panels gilded with gold ink alongside hand-set Levantine stone mosaic wall art.",
    phone: "+961 8 371 204",
    location: "Baalbek, Bekaa",
    deliveryAreas: ["Baalbek", "Zahle", "Beirut", "Mount Lebanon"],
    profileImage: "/images/products/art-calligraphy.jpg",
    coverImage: "/images/products/art-mosaic.jpg",
    status: "approved",
  },
  {
    email: "zahle.ceramics@souqartisan.lb",
    firstName: "Rana",
    lastName: "Maalouf",
    businessName: "Zahle Stoneware Studio",
    businessNameAr: "استوديو زحلة للخزف",
    bio: "Modern artisan ceramic tableware, reactive-glaze espresso mugs, and wheel-thrown serving bowls fired to 1,240°C for daily durability.",
    phone: "+961 8 805 631",
    location: "Zahle, Bekaa",
    deliveryAreas: ["Zahle", "Chtaura", "Beirut", "Baabda", "Jounieh"],
    profileImage: "/images/products/pottery-mug.jpg",
    coverImage: "/images/products/pottery-pitcher.jpg",
    status: "approved",
  },
  {
    email: "hamra.leather@souqartisan.lb",
    firstName: "Samer",
    lastName: "Darwish",
    businessName: "Hamra Heritage Leather",
    businessNameAr: "جلديات الحمرا التراثية",
    bio: "100% full-grain cowhide messenger satchels, structured everyday totes, bifold wallets, and hand-stitched travel journals.",
    phone: "+961 1 348 912",
    location: "Hamra, Beirut",
    deliveryAreas: ["Beirut", "Metn", "Baabda", "Jounieh", "Saida"],
    profileImage: "/images/artisans/workshop-leather.jpg",
    coverImage: "/images/products/leather-tote.jpg",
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
  {
    email: "tyre.crafts@souqartisan.lb",
    firstName: "Salma",
    lastName: "Fakih",
    businessName: "Tyre Harbor Loom",
    businessNameAr: "نول مرفأ صور",
    bio: "Coastal organic cotton throws, hand-dyed shawls, and artisanal home textiles woven in Tyre's historic quarter.",
    phone: "+961 7 740 882",
    location: "Tyre (Sour), South Lebanon",
    deliveryAreas: ["Tyre", "Saida", "Beirut"],
    profileImage: "/images/artisans/workshop-weaving.jpg",
    coverImage: "/images/products/textiles-scarf.jpg",
    status: "pending",
  },
];

const DEMO_PRODUCTS: DemoProductSpec[] = [
  // Jewelry (4)
  {
    sellerEmail: "byblos.jewelry@souqartisan.lb",
    categorySlug: "jewelry",
    name: "Byblos 18K Gold-Plated Moonstone Drop Earrings",
    nameAr: "أقراط جبيل مطلية بالذهب عيار ١٨ بحجر القمر",
    description:
      "Hand-forged 925 sterling silver plated in 18k gold with twisted rope bezels and natural oval moonstone cabochons.\n• Dimensions: 3.4 cm drop × 1.2 cm width\n• Materials: 925 Sterling Silver, 18K Gold Vermeil, Natural Moonstone\n• Closure: Hypoallergenic French hook",
    descriptionAr:
      "أقراط مصنوعة يدوياً من الفضة الإسترلينية ٩٢٥ المطلية بالذهب عيار ١٨ مع أحجار قمر طبيعية في مشغلنا في جبيل.",
    priceUsd: "78.00",
    images: ["/images/products/jewelry-necklace.jpg", "/images/products/jewelry-earrings.jpg"],
    isFeatured: true,
  },
  {
    sellerEmail: "byblos.jewelry@souqartisan.lb",
    categorySlug: "jewelry",
    name: "925 Sterling Silver & Turquoise Hammered Bezel Ring",
    nameAr: "خاتم فضة ٩٢٥ مطروق يدوياً بحجر الفيروز",
    description:
      "Authenticated 925 sterling silver band featuring hand-hammered texture and a polished Mediterranean turquoise stone in a raised bezel setting.\n• Material: Solid 925 Sterling Silver (stamped)\n• Stone: Natural Turquoise Cabochon (14 mm)\n• Finish: Satin brushed band with mirror-polished bezel",
    descriptionAr:
      "خاتم من الفضة الإسترلينية عيار ٩٢٥ بنقشة مطروقة يدوياً وحجر فيروز طبيعي.",
    priceUsd: "64.00",
    images: ["/images/products/jewelry-ring.jpg"],
    isFeatured: false,
  },
  {
    sellerEmail: "byblos.jewelry@souqartisan.lb",
    categorySlug: "jewelry",
    name: "Freshwater Pearl & Blue Quartz Cascade Earrings",
    nameAr: "أقراط اللؤلؤ الطبيعي والكوارتز الأزرق المتدلية",
    description:
      "Delicate hand-wrapped freshwater pearls paired with faceted deep-blue quartz teardrops suspended on fine gold-filled chains.\n• Drop Length: 5.5 cm (2.16 in)\n• Materials: 14K Gold-Filled wire, Freshwater Pearls, Faceted Hydro Quartz\n• Packaging: Presented in a velvet gift box",
    descriptionAr:
      "أقراط متدلية من اللؤلؤ الطبيعي والكريستال الأزرق مشغولة يدوياً بعناية فائقة.",
    priceUsd: "92.00",
    images: ["/images/products/jewelry-earrings.jpg"],
    isFeatured: false,
  },
  {
    sellerEmail: "byblos.jewelry@souqartisan.lb",
    categorySlug: "jewelry",
    name: "Artisan Silver Filigree & Opal Pendant Necklace",
    nameAr: "قلادة فضة فيليغري يدوية مرصعة بالأوبال",
    description:
      "Intricate hand-pierced 925 sterling silver filigree pendant inlaid with iridescent fire opal on a heavy twisted rope chain.\n• Chain Length: 45 cm (18 in) twisted rope\n• Pendant Size: 2.8 cm × 2.0 cm\n• Craftsmanship: Hand-cut silver filigree, oxidized antique recess",
    descriptionAr:
      "قلادة من الفضة الإسترلينية المشغولة يدوياً بفن الفيليغري ومرصعة بحجر الأوبال.",
    priceUsd: "88.00",
    images: ["/images/products/jewelry-pendant-silver.jpg"],
    isFeatured: true,
  },

  // Pottery & Ceramics (4)
  {
    sellerEmail: "rashaya.pottery@souqartisan.lb",
    categorySlug: "pottery",
    name: "Hand-Painted Heritage Glazed Ceramic Serving Bowl",
    nameAr: "وعاء تقديم خزفي تراثي مرسوم يدوياً",
    description:
      "Wheel-thrown stoneware serving bowl hand-painted in warm ochre, cobalt, and emerald mineral glazes inspired by Levantine storytelling pottery.\n• Dimensions: 23 cm diameter × 9 cm height (9 in × 3.5 in)\n• Material: High-fired Lead-Free Stoneware\n• Care: Food-safe glaze; hand-wash recommended",
    descriptionAr:
      "وعاء تقديم من الفخار المشغول على الدولاب والمرسوم يدوياً بألوان معدنية دافئة.",
    priceUsd: "48.00",
    images: ["/images/products/pottery-bowl.jpg"],
    isFeatured: true,
  },
  {
    sellerEmail: "rashaya.pottery@souqartisan.lb",
    categorySlug: "pottery",
    name: "Incised Terracotta Mountain Amphora Vessel",
    nameAr: "جرة فخارية تقليدية من طين راشيا",
    description:
      "Authentic hand-coiled terracotta vessel featuring hand-carved geometric diamond bands, kiln-fired for natural earthy texture.\n• Dimensions: 24 cm height × 19 cm diameter\n• Material: Natural Bekaa Red Terracotta Clay\n• Use: Ideal for dried olive branches or rustic shelf display",
    descriptionAr:
      "جرة طينية مصنوعة يدوياً بزخارف هندسية محفورة ومشوية في أفران راشيا التقليدية.",
    priceUsd: "68.00",
    images: ["/images/products/pottery-amphora.jpg"],
    isFeatured: false,
  },
  {
    sellerEmail: "zahle.ceramics@souqartisan.lb",
    categorySlug: "pottery",
    name: "Handcrafted Starburst Ceramic Mug Set (Set of 4)",
    nameAr: "طقم أكواب خزفية يدوية بنقشة النجمة (٤ قطع)",
    description:
      "Set of 4 wheel-thrown stoneware coffee mugs finished in vibrant crimson gloss glaze with hand-carved ivory starburst motifs.\n• Capacity: 300 ml (10 oz) per mug\n• Dimensions: 9 cm height × 8.5 cm rim\n• Care: Microwave and top-rack dishwasher safe",
    descriptionAr:
      "طقم من ٤ أكواب خزفية مصنوعة يدوياً بتزجيج أحمر لامع وزخارف نجمية محفورة.",
    priceUsd: "72.00",
    images: ["/images/products/pottery-mug.jpg"],
    isFeatured: false,
  },
  {
    sellerEmail: "zahle.ceramics@souqartisan.lb",
    categorySlug: "pottery",
    name: "Glazed Relief Decorative Ceramic Amphora Jar",
    nameAr: "مزهرية خزفية مزججة بنقوش بارزة",
    description:
      "Collector-grade ceramic vessel finished with layered mineral glazes and delicate raised relief motifs for entryway or dining centerpiece display.\n• Dimensions: 34 cm height × 22 cm diameter\n• Material: Kiln-fired Stoneware with Mineral Glaze\n• Finish: Hand-burnished satin heritage patina",
    descriptionAr:
      "تحفة خزفية فاخرة مزينة بنقوش بارزة وتزجيج متعدد الطبقات لديكور المنزل.",
    priceUsd: "115.00",
    images: ["/images/products/pottery-pitcher.jpg"],
    isFeatured: false,
  },

  // Textiles & Weaving (4)
  {
    sellerEmail: "chouf.textiles@souqartisan.lb",
    categorySlug: "textiles",
    name: "Chouf Hand-Loomed Striped Woven Tapestry Runner",
    nameAr: "نسيج شوف اليدوي المخطط بالألوان التراثية",
    description:
      "Tightly woven on a traditional wooden treadle loom using 100% organic cotton and wool yarns accented with fine floral motif bands.\n• Dimensions: 35 cm × 190 cm (14 in × 75 in)\n• Material: 100% Natural Organic Cotton & Wool\n• Care: Spot-clean or gentle cold hand-wash; line dry",
    descriptionAr:
      "منسوج يدوياً على النول الخشبي التقليدي من القطن والصوف الطبيعي بزخارف نباتية دقيقة.",
    priceUsd: "85.00",
    images: ["/images/products/textiles-weave.jpg", "/images/artisans/workshop-weaving.jpg"],
    isFeatured: true,
  },
  {
    sellerEmail: "chouf.textiles@souqartisan.lb",
    categorySlug: "textiles",
    name: "Crimson & Gold Botanical Embroidered Table Runner",
    nameAr: "مفرش طاولة مطرز يدوياً بخيوط الحرير والذهب",
    description:
      "Rich crimson woven textile embellished with traditional couched silk and metallic-gold vine embroidery by Chouf needlework artisans.\n• Dimensions: 36 cm × 180 cm (14 in × 71 in)\n• Material: Woven Linen-Cotton blend with Silk Embroidery\n• Care: Dry clean or gentle cold hand-wash",
    descriptionAr:
      "مفرش طاولة فاخر باللون القرمزي مطرز يدوياً بزخارف أوراق العنب والخيوط الذهبية.",
    priceUsd: "74.00",
    images: ["/images/products/textiles-embroidery.jpg"],
    isFeatured: false,
  },
  {
    sellerEmail: "chouf.textiles@souqartisan.lb",
    categorySlug: "textiles",
    name: "Handwoven Heritage Kilim Lumbar Cushion Trio",
    nameAr: "طقم وسائد كليم منسوجة يدوياً (٣ قطع)",
    description:
      "Hand-loomed wool and cotton kilim pillow covers featuring traditional Levantine geometric stripes and natural undyed ivory wool.\n• Dimensions: 30 cm × 50 cm (12 in × 20 in) lumbar\n• Material: Handwoven Wool & Heavy Cotton Canvas backing\n• Closure: Concealed brass zipper",
    descriptionAr:
      "أغطية وسائد كليم منسوجة يدوياً من الصوف والقطن الطبيعي بأنماط هندسية تراثية.",
    priceUsd: "96.00",
    images: ["/images/products/textiles-cushion.jpg"],
    isFeatured: false,
  },
  {
    sellerEmail: "chouf.textiles@souqartisan.lb",
    categorySlug: "textiles",
    name: "Artisan Hand-Loomed Magenta & Ivory Silk Shawl",
    nameAr: "شال حريري منسوج يدوياً باللون الأرجواني والعاجي",
    description:
      "Lightweight hand-loomed mulberry silk and fine cotton wrap decorated with traditional diamond medallions and hand-knotted fringe.\n• Dimensions: 65 cm × 205 cm (25 in × 80 in)\n• Material: 60% Hand-spun Silk, 40% Combed Cotton\n• Weight: 210 g — breathable year-round drape",
    descriptionAr:
      "شال خفيف منسوج يدوياً من الحرير والقطن الفاخر بزخارف هندسية تقليدية.",
    priceUsd: "62.00",
    images: ["/images/products/textiles-scarf.jpg"],
    isFeatured: false,
  },

  // Home Decor (3)
  {
    sellerEmail: "sidon.decor@souqartisan.lb",
    categorySlug: "home-decor",
    name: "Sidon Hand-Pierced Brass Hanging Geometric Lantern",
    nameAr: "فانوس صيدا النحاسي المخرم يدوياً",
    description:
      "Hand-pierced solid brass hanging lantern that projects intricate starlight shadow patterns across walls, patios, and living rooms.\n• Dimensions: 32 cm height × 18 cm diameter (12.6 in × 7 in)\n• Material: Solid Hand-Perforated Brass with Antique Patina\n• Compatibility: Includes hanging chain; fits E14 LED bulb or tealight",
    descriptionAr:
      "فانوس نحاسي مخرم يدوياً في أسواق صيدا القديمة ينشر أنماطاً ضوئية ساحرة في المساء.",
    priceUsd: "110.00",
    images: ["/images/products/homedecor-lantern.jpg"],
    isFeatured: true,
  },
  {
    sellerEmail: "sidon.decor@souqartisan.lb",
    categorySlug: "home-decor",
    name: "Hand-Hammered Solid Copper Lebanese Rakweh (Cezve)",
    nameAr: "ركوة قهوة نحاسية مطروقة يدوياً (٤-٥ فناجين)",
    description:
      "Artisan-forged heavy-gauge hammered solid copper coffee pot lined with food-safe pure tin (kalai) and fitted with a pierced brass handle.\n• Capacity: 350 ml / 12 oz (serves 4–5 Arabic coffee cups)\n• Material: 1.5 mm Solid Hammered Copper, Pure Tin Lining, Cast Brass Handle\n• Compatibility: Gas, electric, and ceramic stovetops; hand-wash only",
    descriptionAr:
      "ركوة قهوة عربية تقليدية من النحاس المطروق يدوياً ومطلية بالقصدير الصحي مع مقبض مزخرف.",
    priceUsd: "44.00",
    images: ["/images/products/homedecor-copper.jpg"],
    isFeatured: true,
  },
  {
    sellerEmail: "sidon.decor@souqartisan.lb",
    categorySlug: "home-decor",
    name: "Walnut & Marquetry Keepsake Jewelry Box",
    nameAr: "صندوق مجوهرات خشبي مطعم بالزخارف الهندسية",
    description:
      "Handcrafted solid walnut and fruitwood keepsake box featuring fine geometric diamond marquetry and a soft velvet-lined interior.\n• Dimensions: 22 cm × 14 cm × 8 cm (8.7 in × 5.5 in × 3.1 in)\n• Material: Seasoned Walnut & Natural Wood Marquetry\n• Finish: Hand-rubbed natural beeswax polish",
    descriptionAr:
      "صندوق خشبي فاخر مصنوع يدوياً من خشب الجوز ومطعم بأنماط هندسية لحفظ المجوهرات.",
    priceUsd: "65.00",
    images: ["/images/products/homedecor-inlay.jpg"],
    isFeatured: false,
  },

  // Art & Paintings (4)
  {
    sellerEmail: "beirut.art@souqartisan.lb",
    categorySlug: "art",
    name: "Pilgrimage to the Cedars — Archival Canvas Edition",
    nameAr: "لوحة أرز لبنان التراثية — طبعة فنية مؤطرة",
    description:
      "Museum-grade giclée archival canvas edition celebrating the ancient Cedars of Lebanon against snow-dusted peaks, hand-varnished in Beirut.\n• Dimensions: 60 cm × 60 cm (24 in × 24 in)\n• Medium: Archival Pigment Ink on 400 gsm Cotton Canvas\n• Finish: UV-protective satin varnish, gallery-wrapped cedar stretcher",
    descriptionAr:
      "لوحة فنية عالية الجودة تجسد أرز لبنان الشامخ في أعالي الجبال، مجهزة ومطلية يدوياً في بيروت.",
    priceUsd: "145.00",
    images: ["/images/products/art-cedars.jpg"],
    isFeatured: true,
  },
  {
    sellerEmail: "beirut.art@souqartisan.lb",
    categorySlug: "art",
    name: "Historic View of Beirut & Mount Sannine Fine Print",
    nameAr: "لوحة بانوراما بيروت القديمة وجبل صنين",
    description:
      "Archival museum reproduction of classic 19th-century Beirut coastal vistas with snow-capped Mount Lebanon on textured cotton rag paper.\n• Dimensions: 50 cm × 70 cm (19.7 in × 27.5 in)\n• Paper: 310 gsm Hahnemühle Acid-Free Cotton Rag\n• Packaging: Shipped flat in reinforced archival portfolio",
    descriptionAr:
      "طبعة فنية فاخرة على ورق القطن الفاخر لمنظر تاريخي يجمع بين ساحل بيروت وقمم جبل لبنان.",
    priceUsd: "120.00",
    images: ["/images/products/art-beirut.jpg"],
    isFeatured: false,
  },
  {
    sellerEmail: "baalbek.calligraphy@souqartisan.lb",
    categorySlug: "art",
    name: "Gold Leaf & Cobalt Thuluth Arabic Calligraphy Panel",
    nameAr: "لوحة خط ثلث عربي مذهبة بالذهب الخالص",
    description:
      "Hand-lettered classical Thuluth calligraphy panel rendered in shimmering gold ink on deep lapis-cobalt ground with an illuminated crimson border.\n• Dimensions: 45 cm × 70 cm (18 in × 27.5 in)\n• Medium: Natural Mineral Pigments & 24K Shell Gold on Prepared Paper\n• Origin: Handcrafted in Baalbek studio",
    descriptionAr:
      "لوحة خط عربي أصيل بخط الثلث مرسومة يدوياً بالحبر الذهبي على خلفية زرقاء وإطار مزخرف.",
    priceUsd: "175.00",
    images: ["/images/products/art-calligraphy.jpg"],
    isFeatured: false,
  },
  {
    sellerEmail: "baalbek.calligraphy@souqartisan.lb",
    categorySlug: "art",
    name: "Byblos Heritage Geometric Stone Mosaic Wall Art",
    nameAr: "لوحة فسيفساء حجرية تراثية مستوحاة من جبيل",
    description:
      "Hand-cut natural limestone and marble tesserae mosaic inspired by ancient Phoenician-Roman coastal floors of Byblos.\n• Dimensions: 40 cm × 40 cm (16 in × 16 in)\n• Material: Natural Lebanese Limestone, Terracotta & Marble Tesserae\n• Mounting: Ready-to-hang reinforced aluminum backing",
    descriptionAr:
      "لوحة فسيفساء مصنوعة يدوياً من الحجر اللبناني والرخام الطبيعي مستوحاة من تراث جبيل.",
    priceUsd: "190.00",
    images: ["/images/products/art-mosaic.jpg"],
    isFeatured: false,
  },

  // Leather Goods (4)
  {
    sellerEmail: "hamra.leather@souqartisan.lb",
    categorySlug: "leather",
    name: "Full-Grain Saddle-Stitched Leather Messenger Satchel",
    nameAr: "حقيبة كتف جلدية فاخرة محاكة يدوياً",
    description:
      "100% full-grain vegetable-tanned cowhide messenger satchel crafted with solid metal buckles, waxed thread stitching, and padded laptop sleeve.\n• Dimensions: 38 cm × 28 cm × 10 cm (15 in × 11 in × 4 in) — fits 15\" laptop\n• Material: Full-Grain Vegetable-Tanned Cowhide\n• Features: Adjustable crossbody strap, interior zip pocket & twin front buckles",
    descriptionAr:
      "حقيبة يد وكتف من الجلد الطبيعي المدبوغ نباتياً والمخاط يدوياً بإبزيم معدني متين.",
    priceUsd: "165.00",
    images: ["/images/products/leather-satchel.jpg"],
    isFeatured: true,
  },
  {
    sellerEmail: "hamra.leather@souqartisan.lb",
    categorySlug: "leather",
    name: "Structured Natural Tan Full-Grain Leather Tote Bag",
    nameAr: "حقيبة يد جلدية طبيعية بلون الكاميل",
    description:
      "Everyday architectural tote cut from thick, unlined full-grain saddle leather with riveted shoulder straps that develop a rich honey patina over time.\n• Dimensions: 36 cm × 33 cm × 13 cm (14 in × 13 in × 5 in)\n• Material: 2.2 mm Full-Grain Vegetable-Tanned Leather\n• Hardware: Solid antique rivets & reinforced base seams",
    descriptionAr:
      "حقيبة يومية أنيقة مقصوصة من الجلد الطبيعي الكامل مع مقابض مثبتة بمسامير معدنية متينة.",
    priceUsd: "148.00",
    images: ["/images/products/leather-tote.jpg"],
    isFeatured: false,
  },
  {
    sellerEmail: "hamra.leather@souqartisan.lb",
    categorySlug: "leather",
    name: "Hand-Stitched Textured Leather Bifold Wallet",
    nameAr: "محفظة جلدية رجالية محاكة يدوياً",
    description:
      "Slim saddle-stitched bifold wallet crafted from textured full-grain leather with 6 card slots and a full-length bill compartment.\n• Dimensions: 11.5 cm × 9 cm (folded)\n• Material: Textured Full-Grain Cowhide & Waxed Linen Thread\n• Craftsmanship: Hand-burnished beveled edges",
    descriptionAr:
      "محفظة نقود كلاسيكية من الجلد الطبيعي المحاك يدوياً بخيوط الكتان المشمعة.",
    priceUsd: "52.00",
    images: ["/images/products/leather-wallet.jpg"],
    isFeatured: false,
  },
  {
    sellerEmail: "tripoli.craft@souqartisan.lb",
    categorySlug: "leather",
    name: "Hand-Bound Pebbled Leather Travel Journal (A5)",
    nameAr: "دفتر مذكرات مغلف بالجلد الطبيعي",
    description:
      "Compact travel notebook wrapped in supple stitched cognac leather with 200 pages of fountain-pen-friendly acid-free cream cotton paper.\n• Size: A5 (14.8 cm × 21 cm / 5.8 in × 8.3 in)\n• Paper: 200 pages, 120 gsm Acid-Free Archival Cream Paper\n• Binding: Hand-sewn spine with durable pebbled leather cover",
    descriptionAr:
      "دفتر ملاحظات عملي مغلف بالجلد الطبيعي المحاك يدوياً مع ٢٠٠ صفحة من الورق القطني الفاخر.",
    priceUsd: "36.00",
    images: ["/images/products/leather-journal.jpg"],
    isFeatured: false,
  },

  // Woodwork (2)
  {
    sellerEmail: "tripoli.craft@souqartisan.lb",
    categorySlug: "woodwork",
    name: "Carved Lebanese Olive Wood Salad & Serving Bowl",
    nameAr: "وعاء سلطة منحوت من خشب الزيتون اللبناني",
    description:
      "Hand-turned from sustainably pruned northern Lebanese olive wood, revealing dramatic golden-brown natural grain and finished with food-safe beeswax.\n• Dimensions: 28 cm diameter × 10 cm height (11 in × 4 in)\n• Material: 100% Solid Lebanese Olive Wood (Olea europaea)\n• Care: Hand-wash with warm water; condition occasionally with olive oil",
    descriptionAr:
      "وعاء تقديم منحوت من خشب الزيتون اللبناني الطبيعي ومعالج بشمع العسل النقي.",
    priceUsd: "54.00",
    images: ["/images/products/woodwork-olive.jpg"],
    isFeatured: false,
  },
  {
    sellerEmail: "tripoli.craft@souqartisan.lb",
    categorySlug: "woodwork",
    name: "Hand-Turned Olive Wood Mortar & Pestle Set",
    nameAr: "هاون ومدقة يدوية من خشب الزيتون",
    description:
      "Heavy, solid-carved wooden mortar and pestle ideal for crushing garlic, pine nuts, and traditional Lebanese spices without absorbing odors.\n• Mortar: 13 cm diameter × 9 cm height (5.1 in × 3.5 in)\n• Pestle: 15 cm length (5.9 in)\n• Material: Dense Aged Olive Wood with natural mineral oil finish",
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
    name: "Sarafand Handblown 3-Globe Mosaic Chandelier Lamp",
    nameAr: "ثريا فسيفساء زجاجية يدوية من الصرفند",
    description:
      "Three-tier artisan chandelier featuring hundreds of hand-cut colored glass tesserae set onto mouth-blown glass globes with antique bronze fittings.\n• Dimensions: 68 cm drop × 28 cm spread (27 in × 11 in)\n• Bulb Type: 3 × E12 / E14 Candelabra LED (max 25W each)\n• Craftsmanship: Individually hand-mosaic globes from Sarafand",
    descriptionAr:
      "ثريا ثلاثية من الفسيفساء الزجاجية الملونة المجمعة يدوياً بألوان دافئة وإطار برونزي.",
    priceUsd: "135.00",
    images: ["/images/products/glass-lantern.jpg"],
    isFeatured: false,
  },
  {
    sellerEmail: "sarafand.glass@souqartisan.lb",
    categorySlug: "glass-art",
    name: "Amber Free-Blown Phoenician Glass Vessel",
    nameAr: "آنية زجاجية فينيقية منفوخة يدوياً",
    description:
      "Individually mouth-blown in Sarafand using recycled glass heated in a wood-fired furnace, showcasing organic seed-bubble textures and warm amber glow.\n• Dimensions: 22 cm height × 16 cm diameter; 950 ml capacity\n• Material: 100% Recycled Mouth-Blown Artisan Glass\n• Care: Hand-wash gently with warm soapy water",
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

  // Ensure demo buyer & fallback admin accounts exist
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

  console.log("4. Seeding Amazon/Google-inspired artisan catalog...");
  const allCategories = await db.select().from(categories);
  const categoryBySlug = new Map(allCategories.map((c) => [c.slug, c]));
  const productByName = new Map<string, typeof products.$inferSelect>();

  // Also migrate any renamed v1 demo products cleanly if present
  const oldToNewName: Record<string, string> = {
    "Byblos Gold-Plated Cabochon Drop Earrings": "Byblos 18K Gold-Plated Moonstone Drop Earrings",
    "Hammered Silver & Turquoise Bezel Ring": "925 Sterling Silver & Turquoise Hammered Bezel Ring",
    "Mediterranean Pearl & Sapphire Cascade Earrings": "Freshwater Pearl & Blue Quartz Cascade Earrings",
    "Hand-Painted Heritage Ceramic Bowl": "Hand-Painted Heritage Glazed Ceramic Serving Bowl",
    "Incised Terracotta Mountain Amphora": "Incised Terracotta Mountain Amphora Vessel",
    "Glazed Relief Decorative Ceramic Jar": "Glazed Relief Decorative Ceramic Amphora Jar",
    "Chouf Hand-Loomed Striped Woven Tapestry": "Chouf Hand-Loomed Striped Woven Tapestry Runner",
    "Crimson & Gold Botanical Embroidered Runner": "Crimson & Gold Botanical Embroidered Table Runner",
    "Sidon Pierced Brass Geometric Lantern": "Sidon Hand-Pierced Brass Hanging Geometric Lantern",
    "Hand-Hammered Lebanese Copper Rakweh": "Hand-Hammered Solid Copper Lebanese Rakweh (Cezve)",
    "Walnut Marquetry Keepsake Jewelry Box": "Walnut & Marquetry Keepsake Jewelry Box",
    "Historic View of Beirut & Mount Lebanon Print": "Historic View of Beirut & Mount Sannine Fine Print",
    "Crimson Saddle-Stitched Leather Satchel": "Full-Grain Saddle-Stitched Leather Messenger Satchel",
    "Hand-Bound Pebbled Leather Travel Journal": "Hand-Bound Pebbled Leather Travel Journal (A5)",
    "Carved Lebanese Olive Wood Salad Bowl": "Carved Lebanese Olive Wood Salad & Serving Bowl",
    "Hand-Turned Olive Wood Mortar & Pestle": "Hand-Turned Olive Wood Mortar & Pestle Set",
    "Sarafand Handblown Mosaic Chandelier Lamp": "Sarafand Handblown 3-Globe Mosaic Chandelier Lamp",
  };
  for (const [oldName, newName] of Object.entries(oldToNewName)) {
    await db.update(products).set({ name: newName }).where(eq(products.name, oldName));
  }

  // Reassign or remove v1 products that moved to new workshops in v2
  const tripoliSeller = sellerByEmail.get("tripoli.craft@souqartisan.lb");
  if (tripoliSeller) {
    const [oldSatchel] = await db
      .select()
      .from(products)
      .where(and(eq(products.sellerId, tripoliSeller.id), eq(products.name, "Full-Grain Saddle-Stitched Leather Messenger Satchel")));
    if (oldSatchel) {
      await db.delete(orderItems).where(eq(orderItems.productId, oldSatchel.id));
      await db.delete(products).where(eq(products.id, oldSatchel.id));
    }
  }
  const rashayaSeller = sellerByEmail.get("rashaya.pottery@souqartisan.lb");
  if (rashayaSeller) {
    const [oldJar] = await db
      .select()
      .from(products)
      .where(and(eq(products.sellerId, rashayaSeller.id), eq(products.name, "Glazed Relief Decorative Ceramic Amphora Jar")));
    if (oldJar) {
      await db.delete(orderItems).where(eq(orderItems.productId, oldJar.id));
      await db.delete(products).where(eq(products.id, oldJar.id));
    }
  }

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
        { productName: "Byblos 18K Gold-Plated Moonstone Drop Earrings", quantity: 1 },
        { productName: "925 Sterling Silver & Turquoise Hammered Bezel Ring", quantity: 1 },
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
        { productName: "Sidon Hand-Pierced Brass Hanging Geometric Lantern", quantity: 1 },
        { productName: "Hand-Hammered Solid Copper Lebanese Rakweh (Cezve)", quantity: 2 },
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
        { productName: "Carved Lebanese Olive Wood Salad & Serving Bowl", quantity: 1 },
        { productName: "Hand-Bound Pebbled Leather Travel Journal (A5)", quantity: 1 },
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
        { productName: "Hand-Painted Heritage Glazed Ceramic Serving Bowl", quantity: 2 },
        { productName: "Incised Terracotta Mountain Amphora Vessel", quantity: 1 },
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
      items: [{ productName: "Sarafand Handblown 3-Globe Mosaic Chandelier Lamp", quantity: 1 }],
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
        { productName: "Chouf Hand-Loomed Striped Woven Tapestry Runner", quantity: 1 },
        { productName: "Crimson & Gold Botanical Embroidered Table Runner", quantity: 1 },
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
      items: [{ productName: "Freshwater Pearl & Blue Quartz Cascade Earrings", quantity: 1 }],
    },
    {
      orderNumber: "SA-DEMO-1009",
      sellerEmail: "hamra.leather@souqartisan.lb",
      buyerName: "Karim Rizk",
      buyerPhone: "+961 3 218 407",
      buyerEmail: "karim.r@example.com",
      deliveryAddress: "Gemmayzeh, Gouraud Street, Bldg 18, Beirut",
      deliveryNotes: null,
      status: "delivered",
      items: [
        { productName: "Full-Grain Saddle-Stitched Leather Messenger Satchel", quantity: 1 },
        { productName: "Hand-Stitched Textured Leather Bifold Wallet", quantity: 1 },
      ],
    },
    {
      orderNumber: "SA-DEMO-1010",
      sellerEmail: "zahle.ceramics@souqartisan.lb",
      buyerName: "Lina Bassil",
      buyerPhone: "+961 70 119 843",
      buyerEmail: "lina.b@example.com",
      deliveryAddress: "Broummana, Pine Ridge Apt 3, Metn",
      deliveryNotes: null,
      status: "delivered",
      items: [{ productName: "Handcrafted Starburst Ceramic Mug Set (Set of 4)", quantity: 1 }],
    },
    {
      orderNumber: "SA-DEMO-1011",
      sellerEmail: "baalbek.calligraphy@souqartisan.lb",
      buyerName: "Fadi Harb",
      buyerPhone: "+961 3 604 921",
      buyerEmail: "fadi.h@example.com",
      deliveryAddress: "Hazmieh, Mar Takla, Bldg 7",
      deliveryNotes: "Handle frame carefully",
      status: "confirmed",
      items: [{ productName: "Gold Leaf & Cobalt Thuluth Arabic Calligraphy Panel", quantity: 1 }],
    },
    {
      orderNumber: "SA-DEMO-1012",
      sellerEmail: "hamra.leather@souqartisan.lb",
      buyerName: "Tala Chamoun",
      buyerPhone: "+961 76 902 145",
      buyerEmail: "tala.c@example.com",
      deliveryAddress: "Clemenceau, Beirut",
      deliveryNotes: null,
      status: "pending",
      items: [{ productName: "Structured Natural Tan Full-Grain Leather Tote Bag", quantity: 1 }],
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
  import("dotenv/config")
    .then(() => seedDemoData())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("Demo seed failed:", err);
      process.exit(1);
    });
}

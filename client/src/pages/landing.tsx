import { useMemo, useState } from "react";
import { Link } from "wouter";
import { motion, MotionConfig } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MainLayout } from "@/components/layout/main-layout";
import { ProductCard } from "@/components/product-card";
import { CategoryCard } from "@/components/category-card";
import { SellerCard } from "@/components/seller-card";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { addItemToCart } from "@/hooks/use-cart";
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Truck,
  Store,
  Package,
  MapPin,
  MessageCircle,
  Banknote,
  Compass,
  Quote,
} from "lucide-react";
import type { Product, Seller, Category } from "@shared/schema";

type ProductWithRelations = Product & { seller?: Seller; category?: Category };

const HERO_QUICK_TAGS = [
  { label: "Byblos Jewelry", href: "/products?category=jewelry" },
  { label: "Sidon Brass", href: "/products?category=home-decor" },
  { label: "Sarafand Glass", href: "/products?category=glass-art" },
  { label: "Olive Wood", href: "/products?category=woodwork" },
  { label: "Track Order", href: "/track-order" },
];

const HERITAGE_CITIES = [
  { city: "Byblos", cityAr: "جبيل", craft: "Silver & Gold Filigree", query: "jewelry" },
  { city: "Sidon", cityAr: "صيدا", craft: "Pierced Brass & Copper", query: "home-decor" },
  { city: "Sarafand", cityAr: "الصرفند", craft: "Phoenician Blown Glass", query: "glass-art" },
  { city: "Rashaya", cityAr: "راشيا", craft: "Highland Glazed Pottery", query: "pottery" },
  { city: "Chouf", cityAr: "الشوف", craft: "Handloom Textiles", query: "textiles" },
  { city: "Tripoli", cityAr: "طرابلس", craft: "Carved Olive Wood", query: "woodwork" },
  { city: "Baalbek", cityAr: "بعلبك", craft: "Arabic Calligraphy & Art", query: "art" },
  { city: "Hamra", cityAr: "الحمرا", craft: "Saddle-Stitched Leather", query: "leather" },
];

const SHOWCASE_TABS = [
  { id: "featured", label: "Editor's Picks", slugs: [] as string[] },
  { id: "jewelry", label: "Jewelry", slugs: ["jewelry"] },
  { id: "home-decor", label: "Home Decor", slugs: ["home-decor"] },
  { id: "ceramics-glass", label: "Pottery & Glass", slugs: ["pottery", "glass-art"] },
  { id: "textiles-leather", label: "Textiles & Leather", slugs: ["textiles", "leather"] },
  { id: "wood-art", label: "Wood & Fine Art", slugs: ["woodwork", "art"] },
];

const COD_STEPS = [
  {
    step: "01",
    title: "Curated Workshops",
    description: "Every Lebanese artisan workshop is manually verified for authentic craftsmanship.",
    icon: ShieldCheck,
  },
  {
    step: "02",
    title: "Direct WhatsApp Chat",
    description: "Message artisans directly for custom dimensions, engraving, or gift wrapping.",
    icon: MessageCircle,
  },
  {
    step: "03",
    title: "Pay Cash on Delivery",
    description: "Inspect your handmade piece at your doorstep across Lebanon — no card needed.",
    icon: Banknote,
  },
  {
    step: "04",
    title: "Live Order Tracking",
    description: "Follow every stage from workshop crafting to courier arrival in real time.",
    icon: Compass,
  },
];

const COLLECTOR_QUOTES = [
  {
    quote:
      "The Sarafand mosaic lantern arrived in Achrafieh wrapped like museum glass. Paying cash at the door made it effortless.",
    author: "Nadine H.",
    location: "Beirut",
    craft: "Glass Art Collector",
  },
  {
    quote:
      "Ordered a carved olive-wood bowl and hammered copper rakweh for a housewarming — authentic weight and finishing.",
    author: "Karim S.",
    location: "Metn",
    craft: "Hospitality Buyer",
  },
  {
    quote:
      "Being able to message the Byblos workshop on WhatsApp and track my order status gave me complete confidence.",
    author: "Tala M.",
    location: "Jounieh",
    craft: "Repeat Customer",
  },
];

const sectionReveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.12 },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
};

export default function Landing() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("featured");

  const { data: featuredProducts, isLoading: loadingProducts } = useQuery<ProductWithRelations[]>({
    queryKey: ["/api/products?featured=true"],
  });

  const { data: allProducts } = useQuery<ProductWithRelations[]>({
    queryKey: ["/api/products"],
  });

  const { data: categories, isLoading: loadingCategories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: topSellers, isLoading: loadingSellers } = useQuery<Seller[]>({
    queryKey: ["/api/sellers"],
  });

  const productCountsByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    allProducts?.forEach((p) => {
      counts[p.categoryId] = (counts[p.categoryId] || 0) + 1;
    });
    return counts;
  }, [allProducts]);

  const productCountsBySeller = useMemo(() => {
    const counts: Record<string, number> = {};
    allProducts?.forEach((p) => {
      counts[p.sellerId] = (counts[p.sellerId] || 0) + 1;
    });
    return counts;
  }, [allProducts]);

  const displayedShowcaseProducts = useMemo(() => {
    const currentTab = SHOWCASE_TABS.find((t) => t.id === activeTab);
    if (!currentTab || currentTab.slugs.length === 0) {
      return (featuredProducts && featuredProducts.length > 0 ? featuredProducts : allProducts || []).slice(0, 8);
    }
    return (allProducts || [])
      .filter((p) => p.category && currentTab.slugs.includes(p.category.slug))
      .slice(0, 8);
  }, [activeTab, featuredProducts, allProducts]);

  const handleQuickAddToCart = (product: ProductWithRelations) => {
    addItemToCart({
      productId: product.id,
      sellerId: product.sellerId,
      name: product.name,
      price: product.priceUsd,
      image: product.images?.[0] || "",
    });
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart.`,
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <MainLayout>
        {/* Editorial Hero Section */}
        <section className="relative overflow-hidden border-b bg-gradient-to-br from-primary/8 via-accent/35 to-background">
          {/* Subtle architectural dot backdrop */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                "radial-gradient(hsl(var(--foreground)) 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />

          <div className="container relative mx-auto px-4 py-14 md:py-20 lg:py-24">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <motion.div
                className="space-y-6 lg:col-span-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="inline-flex flex-wrap items-center gap-2">
                  <Badge variant="secondary" className="px-3.5 py-1.5 text-xs font-medium shadow-sm">
                    <Sparkles className="mr-1.5 h-3.5 w-3.5 text-primary" />
                    Authentic Lebanese Craftsmanship
                  </Badge>
                  <span className="text-xs font-medium text-muted-foreground" dir="rtl">
                    سوق الحرفيين اللبنانيين
                  </span>
                </div>

                <h1 className="font-serif text-4xl font-bold leading-[1.12] tracking-tight md:text-5xl lg:text-[3.5rem]">
                  Handmade Treasures from{" "}
                  <span className="text-primary">Lebanese Artisans</span>
                </h1>

                <p className="max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
                  Discover heirloom jewelry, handblown Phoenician glass, carved olive wood,
                  and heritage home decor crafted across Lebanon — delivered Cash on Delivery to your door.
                </p>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <Link href="/products">
                    <Button size="lg" className="w-full shadow-sm sm:w-auto" data-testid="button-explore-products">
                      Explore Collection
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/become-seller">
                    <Button size="lg" variant="outline" className="w-full bg-background/70 sm:w-auto" data-testid="button-become-seller">
                      Become a Seller
                    </Button>
                  </Link>
                </div>

                {/* Quick craft & tracking chips */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {HERO_QUICK_TAGS.map((tag) => (
                    <Link key={tag.href} href={tag.href}>
                      <span className="inline-flex cursor-pointer items-center rounded-full border bg-background/80 px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary">
                        {tag.label}
                      </span>
                    </Link>
                  ))}
                </div>

                {/* Live platform metrics */}
                <div className="grid grid-cols-2 gap-4 border-t pt-5 sm:grid-cols-4">
                  <div>
                    <p className="font-serif text-xl font-bold text-foreground">
                      {topSellers?.length || 10}+
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Store className="h-3.5 w-3.5 text-primary" />
                      Active Workshops
                    </p>
                  </div>
                  <div>
                    <p className="font-serif text-xl font-bold text-foreground">
                      {allProducts?.length || 27}+
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Package className="h-3.5 w-3.5 text-primary" />
                      Handcrafted Pieces
                    </p>
                  </div>
                  <div>
                    <p className="font-serif text-xl font-bold text-foreground">100%</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                      Verified Artisans
                    </p>
                  </div>
                  <div>
                    <p className="font-serif text-xl font-bold text-foreground">COD</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Truck className="h-3.5 w-3.5 text-primary" />
                      All Lebanon
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Editorial Masonry Collage */}
              <motion.div
                className="relative lg:col-span-6"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-4">
                    <Link href="/products?category=jewelry">
                      <Card className="group overflow-hidden border-border/80 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl cursor-pointer">
                        <div className="relative aspect-square bg-muted">
                          <img
                            src="/images/products/jewelry-necklace.jpg"
                            alt="Lebanese Handmade Jewelry"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-3.5">
                            <p className="text-[11px] uppercase tracking-wider text-white/80">Byblos</p>
                            <p className="text-sm font-semibold text-white">Artisan Jewelry</p>
                          </div>
                        </div>
                      </Card>
                    </Link>
                    <Link href="/products?category=art">
                      <Card className="group overflow-hidden border-border/80 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl cursor-pointer">
                        <div className="relative aspect-[4/3] bg-muted">
                          <img
                            src="/images/products/art-cedars.jpg"
                            alt="Lebanese Cedar Fine Art"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-3.5">
                            <p className="text-[11px] uppercase tracking-wider text-white/80">Beirut & Chouf</p>
                            <p className="text-sm font-semibold text-white">Cedar Fine Art</p>
                          </div>
                        </div>
                      </Card>
                    </Link>
                  </div>
                  <div className="space-y-4 pt-8">
                    <Link href="/products?category=home-decor">
                      <Card className="group overflow-hidden border-border/80 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl cursor-pointer">
                        <div className="relative aspect-[4/3] bg-muted">
                          <img
                            src="/images/products/homedecor-lantern.jpg"
                            alt="Handcrafted Brass Home Decor"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-3.5">
                            <p className="text-[11px] uppercase tracking-wider text-white/80">Sidon Souq</p>
                            <p className="text-sm font-semibold text-white">Pierced Brasswork</p>
                          </div>
                        </div>
                      </Card>
                    </Link>
                    <Link href="/products?category=pottery">
                      <Card className="group overflow-hidden border-border/80 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl cursor-pointer">
                        <div className="relative aspect-square bg-muted">
                          <img
                            src="/images/products/pottery-bowl.jpg"
                            alt="Traditional Handmade Pottery"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-3.5">
                            <p className="text-[11px] uppercase tracking-wider text-white/80">Rashaya</p>
                            <p className="text-sm font-semibold text-white">Heritage Pottery</p>
                          </div>
                        </div>
                      </Card>
                    </Link>
                  </div>
                </div>

                {/* Floating craftsmanship badge */}
                <div className="mt-4 hidden items-center justify-between rounded-xl border bg-background/95 px-4 py-3 shadow-lg backdrop-blur sm:flex lg:absolute lg:-bottom-4 lg:left-6 lg:right-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold">Crafted Across 8 Lebanese Heritage Towns</p>
                      <p className="text-[11px] text-muted-foreground">
                        Byblos · Sidon · Sarafand · Rashaya · Tripoli · Chouf · Baalbek · Zahle
                      </p>
                    </div>
                  </div>
                  <Link href="/sellers">
                    <Button variant="ghost" size="sm" className="text-xs text-primary">
                      Explore Map
                      <ArrowRight className="ml-1 h-3 w-3" />
                    </Button>
                  </Link>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Scroll Band 1: Lebanese Heritage Regions Strip */}
        <section className="border-b bg-foreground text-background">
          <div className="container mx-auto px-4 py-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="shrink-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
                  Craft Trail of Lebanon
                </p>
                <p className="font-serif text-lg font-semibold">Shop by Heritage Region</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {HERITAGE_CITIES.map((region) => (
                  <Link key={region.city} href={`/products?category=${region.query}`}>
                    <div className="group flex cursor-pointer items-center gap-2 rounded-full border border-background/15 bg-background/5 px-3.5 py-1.5 text-xs transition-all hover:border-primary hover:bg-primary hover:text-primary-foreground">
                      <span className="font-semibold">{region.city}</span>
                      <span className="text-[11px] opacity-70" dir="rtl">
                        {region.cityAr}
                      </span>
                      <span className="hidden opacity-60 sm:inline">· {region.craft}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Scroll Band 2: Shop by Category */}
        <section className="py-16 md:py-20 bg-card">
          <div className="container mx-auto px-4">
            <motion.div {...sectionReveal}>
              <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                    Curated Disciplines
                  </p>
                  <h2 className="mt-1 font-serif text-3xl font-bold md:text-4xl">Shop by Category</h2>
                  <p className="mt-2 text-muted-foreground">
                    Eight traditional crafts kept alive by independent Lebanese workshops
                  </p>
                </div>
                <Link href="/categories">
                  <Button variant="outline" data-testid="button-view-all-categories">
                    View All Categories
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </motion.div>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {loadingCategories ? (
                Array(8)
                  .fill(0)
                  .map((_, i) => (
                    <Card key={i}>
                      <CardContent className="flex flex-col items-center justify-center p-6">
                        <Skeleton className="mb-4 h-16 w-16 rounded-full" />
                        <Skeleton className="h-4 w-24" />
                      </CardContent>
                    </Card>
                  ))
              ) : (
                categories?.slice(0, 8).map((category, idx) => (
                  <motion.div
                    key={category.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.4, delay: idx * 0.04 }}
                  >
                    <CategoryCard
                      category={category}
                      productCount={productCountsByCategory[category.id]}
                    />
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Scroll Band 3: Interactive Curated Collection Showcase */}
        <section className="py-16 md:py-20">
          <div className="container mx-auto px-4">
            <motion.div {...sectionReveal}>
              <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                    Handpicked Collection
                  </p>
                  <h2 className="mt-1 font-serif text-3xl font-bold md:text-4xl">Featured Treasures</h2>
                  <p className="mt-2 text-muted-foreground">
                    Browse standout handmade pieces or switch craft category right here
                  </p>
                </div>
                <Link href="/products">
                  <Button variant="ghost" data-testid="button-view-all-products">
                    Browse Full Catalog ({allProducts?.length || 27})
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>

              {/* Interactive homepage collection tabs */}
              <div className="mb-8 flex flex-wrap gap-2">
                {SHOWCASE_TABS.map((tab) => (
                  <Button
                    key={tab.id}
                    type="button"
                    size="sm"
                    variant={activeTab === tab.id ? "default" : "outline"}
                    className="rounded-full"
                    onClick={() => setActiveTab(tab.id)}
                    data-testid={`button-showcase-tab-${tab.id}`}
                  >
                    {tab.label}
                  </Button>
                ))}
              </div>
            </motion.div>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {loadingProducts ? (
                Array(8)
                  .fill(0)
                  .map((_, i) => (
                    <Card key={i}>
                      <Skeleton className="aspect-square" />
                      <CardContent className="p-4">
                        <Skeleton className="mb-2 h-4 w-full" />
                        <Skeleton className="mb-3 h-3 w-24" />
                        <Skeleton className="h-5 w-16" />
                      </CardContent>
                    </Card>
                  ))
              ) : (
                displayedShowcaseProducts.map((product, idx) => (
                  <motion.div
                    key={`${activeTab}-${product.id}`}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.24) }}
                  >
                    <ProductCard
                      product={product}
                      onAddToCart={() => handleQuickAddToCart(product)}
                    />
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Scroll Band 4: Editorial Workshop Story Split */}
        <section className="border-y bg-accent/30 py-16 md:py-24">
          <div className="container mx-auto px-4">
            <motion.div
              className="grid items-center gap-10 lg:grid-cols-12"
              {...sectionReveal}
            >
              <div className="grid grid-cols-2 gap-4 lg:col-span-6">
                <div className="overflow-hidden rounded-2xl border bg-background shadow-md">
                  <img
                    src="/images/artisans/workshop-glass.jpg"
                    alt="Sarafand glassblowing studio"
                    className="aspect-[4/5] h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="mt-8 overflow-hidden rounded-2xl border bg-background shadow-md">
                  <img
                    src="/images/artisans/workshop-copper.jpg"
                    alt="Sidon copper & brass workshop"
                    className="aspect-[4/5] h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
              </div>

              <div className="space-y-6 lg:col-span-6">
                <Badge variant="outline" className="border-primary/40 text-primary">
                  Inside the Workshops
                </Badge>
                <h2 className="font-serif text-3xl font-bold leading-tight md:text-4xl">
                  Every Piece Carries Generations of Craftsmanship
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  From mouth-blown recycled glass in Sarafand to hand-hammered copper rakwehs in Sidon
                  and inlaid cedarwood chests in Tripoli, Souq Artisan connects collectors directly with
                  independent family workshops — preserving living Lebanese heritage.
                </p>

                <div className="grid grid-cols-3 gap-4 rounded-xl border bg-background/80 p-4">
                  <div>
                    <p className="font-serif text-2xl font-bold text-primary">90%</p>
                    <p className="text-xs text-muted-foreground">Goes straight to the workshop</p>
                  </div>
                  <div>
                    <p className="font-serif text-2xl font-bold text-primary">2–4d</p>
                    <p className="text-xs text-muted-foreground">Delivery across Lebanon</p>
                  </div>
                  <div>
                    <p className="font-serif text-2xl font-bold text-primary">100%</p>
                    <p className="text-xs text-muted-foreground">Cash on delivery safe</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link href="/sellers">
                    <Button size="lg">
                      Meet All Workshops
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/track-order">
                    <Button size="lg" variant="outline" className="bg-background/70">
                      Track an Existing Order
                    </Button>
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Scroll Band 5: How Souq Artisan Works (Architectural Dark Contrast Band) */}
        <section className="bg-foreground py-16 text-background md:py-20">
          <div className="container mx-auto px-4">
            <motion.div {...sectionReveal} className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                  Trust & Transparency
                </p>
                <h2 className="mt-1 font-serif text-3xl font-bold md:text-4xl">
                  Built for Effortless Lebanese Shopping
                </h2>
              </div>
              <p className="max-w-md text-sm text-background/75">
                Transparent Cash-on-Delivery ordering, direct artisan communication, and live parcel milestone tracking.
              </p>
            </motion.div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {COD_STEPS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.step}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.4, delay: idx * 0.06 }}
                    className="rounded-xl border border-background/15 bg-background/5 p-6 transition-colors hover:border-primary/60"
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/20 text-primary">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-mono text-xs font-semibold text-background/50">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="mb-2 font-serif text-lg font-semibold">{item.title}</h3>
                    <p className="text-sm leading-relaxed text-background/75">
                      {item.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Scroll Band 6: Meet Our Artisans */}
        <section className="py-16 md:py-20">
          <div className="container mx-auto px-4">
            <motion.div {...sectionReveal} className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                  Verified Studios
                </p>
                <h2 className="mt-1 font-serif text-3xl font-bold md:text-4xl">Meet Our Artisans</h2>
                <p className="mt-2 text-muted-foreground">
                  Talented family studios and independent makers across Lebanon
                </p>
              </div>
              <Link href="/sellers">
                <Button variant="outline" data-testid="button-view-all-artisans">
                  View All Artisans
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </motion.div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {loadingSellers ? (
                Array(4)
                  .fill(0)
                  .map((_, i) => (
                    <Card key={i}>
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          <Skeleton className="h-16 w-16 rounded-full" />
                          <div className="flex-1">
                            <Skeleton className="mb-2 h-4 w-32" />
                            <Skeleton className="h-3 w-24" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
              ) : (
                topSellers?.slice(0, 8).map((seller, idx) => (
                  <motion.div
                    key={seller.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.12 }}
                    transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.24) }}
                  >
                    <SellerCard
                      seller={seller}
                      productCount={productCountsBySeller[seller.id]}
                    />
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Scroll Band 7: Collector Voices */}
        <section className="border-t bg-card py-16">
          <div className="container mx-auto px-4">
            <motion.div {...sectionReveal} className="mb-10 text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                Community Praise
              </p>
              <h2 className="mt-1 font-serif text-3xl font-bold">Trusted by Collectors Across Lebanon</h2>
            </motion.div>

            <div className="grid gap-6 md:grid-cols-3">
              {COLLECTOR_QUOTES.map((item, idx) => (
                <motion.div
                  key={item.author}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                >
                  <Card className="h-full border-border/80 shadow-sm">
                    <CardContent className="flex h-full flex-col justify-between p-6">
                      <div>
                        <Quote className="mb-3 h-6 w-6 text-primary/50" />
                        <p className="text-sm leading-relaxed text-foreground/90">
                          "{item.quote}"
                        </p>
                      </div>
                      <div className="mt-5 flex items-center justify-between border-t pt-4 text-xs">
                        <div>
                          <p className="font-semibold text-foreground">{item.author}</p>
                          <p className="text-muted-foreground">{item.craft}</p>
                        </div>
                        <Badge variant="outline">{item.location}</Badge>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Scroll Band 8: Artisan Onboarding CTA */}
        <section className="bg-gradient-to-r from-primary via-primary to-primary/90 py-16 text-primary-foreground">
          <div className="container mx-auto px-4 text-center">
            <motion.div {...sectionReveal} className="mx-auto max-w-2xl">
              <h2 className="mb-4 font-serif text-3xl font-bold md:text-4xl">
                Are You a Lebanese Artisan?
              </h2>
              <p className="mb-8 text-lg opacity-90">
                Open your studio storefront in minutes, manage Cash-on-Delivery orders,
                and reach collectors across every Lebanese governorate.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Link href="/become-seller">
                  <Button size="lg" variant="secondary" data-testid="button-join-marketplace">
                    Join the Marketplace
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/login">
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10"
                  >
                    Try Seller Demo Dashboard
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>
      </MainLayout>
    </MotionConfig>
  );
}

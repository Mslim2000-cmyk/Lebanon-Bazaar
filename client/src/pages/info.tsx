import { Link } from "wouter";
import { MainLayout } from "@/components/layout/main-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ShieldCheck, Truck, HandHeart, MapPin, Mail, Phone, ArrowRight } from "lucide-react";

export function AboutPage() {
  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-12 max-w-4xl space-y-10">
        <div className="text-center space-y-4">
          <h1 className="font-serif text-3xl font-bold md:text-4xl">About Souq Artisan</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Lebanon Bazaar (Souq Artisan) connects Lebanon&apos;s master craftspeople directly with
            collectors and everyday shoppers who value heritage, authenticity, and handmade quality.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardContent className="pt-6 space-y-2">
              <HandHeart className="h-8 w-8 text-primary" />
              <h3 className="font-semibold text-lg">Artisan First</h3>
              <p className="text-sm text-muted-foreground">
                Every workshop is vetted before listing so independent makers from Beirut, Byblos,
                Tripoli, Sidon, Zahle, and the Chouf keep 90% of every sale.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 space-y-2">
              <ShieldCheck className="h-8 w-8 text-primary" />
              <h3 className="font-semibold text-lg">Verified Quality</h3>
              <p className="text-sm text-muted-foreground">
                From Phoenician blown glass and olive wood carving to silver filigree and silk
                weaving, every piece celebrates traditional Lebanese craft.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 space-y-2">
              <Truck className="h-8 w-8 text-primary" />
              <h3 className="font-semibold text-lg">Nationwide COD</h3>
              <p className="text-sm text-muted-foreground">
                Simple Cash on Delivery across all Lebanese governorates with transparent order
                tracking from confirmation to doorstep delivery.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-center gap-4">
          <Link href="/products">
            <Button size="lg">
              Browse Marketplace
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
          <Link href="/become-seller">
            <Button size="lg" variant="outline">
              Become a Seller
            </Button>
          </Link>
        </div>
      </div>
    </MainLayout>
  );
}

export function FaqPage() {
  const faqs = [
    {
      q: "How do I place an order?",
      a: "Browse products, add your favorite pieces to the cart, and check out as a guest or registered user. Payment is Cash on Delivery (COD) across Lebanon.",
    },
    {
      q: "What happens if my cart has items from multiple artisans?",
      a: "Souq Artisan automatically groups your cart by artisan workshop and creates one order reference per seller so each craftsperson can coordinate delivery directly.",
    },
    {
      q: "How do Lebanese artisans join the platform?",
      a: "Create an account, submit your workshop details on the Become a Seller page, and our admin team reviews applications within 24–48 hours.",
    },
    {
      q: "What commission does Souq Artisan charge?",
      a: "Approved artisans retain 90% of every completed sale (10% platform commission), tracked transparently in real time inside the Seller Dashboard.",
    },
  ];

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-12 max-w-3xl">
        <h1 className="font-serif text-3xl font-bold mb-2">Frequently Asked Questions</h1>
        <p className="text-muted-foreground mb-8">
          Everything you need to know about buying and selling on Souq Artisan.
        </p>
        <Card>
          <CardContent className="pt-6">
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((item, idx) => (
                <AccordionItem key={idx} value={`faq-${idx}`}>
                  <AccordionTrigger className="text-left">{item.q}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">{item.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}

export function ContactPage() {
  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-12 max-w-3xl space-y-6">
        <div>
          <h1 className="font-serif text-3xl font-bold mb-2">Contact Us</h1>
          <p className="text-muted-foreground">
            Have a question about an order, artisan onboarding, or partnership? Reach our Beirut team.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPin className="h-4 w-4 text-primary" />
                Location
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Mar Mikhael, Beirut, Lebanon
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Mail className="h-4 w-4 text-primary" />
                Email
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              hello@souqartisan.com
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Phone className="h-4 w-4 text-primary" />
                Phone
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              +961 1 555 019
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}

export function TermsPage() {
  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-12 max-w-3xl space-y-6">
        <h1 className="font-serif text-3xl font-bold">Terms &amp; Conditions</h1>
        <Card>
          <CardContent className="pt-6 space-y-4 text-sm text-muted-foreground leading-relaxed">
            <p>
              <strong className="text-foreground">1. Marketplace Role:</strong> Souq Artisan provides
              the curated digital storefront connecting verified Lebanese artisans with buyers. Each
              approved seller is responsible for product authenticity and order fulfillment.
            </p>
            <p>
              <strong className="text-foreground">2. Pricing &amp; Payment:</strong> All listed
              prices are in USD and calculated authoritatively on the server at checkout. Orders
              are fulfilled via Cash on Delivery (COD) across Lebanon.
            </p>
            <p>
              <strong className="text-foreground">3. Seller Accounting:</strong> Pending COD
              balances move to available seller earnings upon confirmed delivery, subject to the
              agreed platform commission rate.
            </p>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}


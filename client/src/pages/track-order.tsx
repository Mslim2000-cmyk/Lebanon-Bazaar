import { useState, useEffect } from "react";
import { Link, useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { MainLayout } from "@/components/layout/main-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import {
  Search,
  PackageCheck,
  Clock,
  CheckCircle2,
  Truck,
  Banknote,
  MapPin,
  Store,
  MessageCircle,
  XCircle,
  RefreshCw,
  ArrowRight,
} from "lucide-react";

interface TrackedOrder {
  orderNumber: string;
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
  paymentMethod: "cod";
  paymentStatus: "pending" | "collected" | "failed" | "refunded";
  subtotalUsd: string;
  totalUsd: string;
  createdAt: string | null;
  updatedAt: string | null;
  buyerDisplayName: string;
  deliveryRegion: string;
  items: {
    id: string;
    productId: string;
    productName: string;
    quantity: number;
    priceUsd: string;
  }[];
  seller: {
    id: string;
    businessName: string;
    businessNameAr?: string | null;
    location: string;
    phone: string;
    profileImage?: string | null;
  } | null;
}

const SAMPLE_ORDERS = [
  { code: "SA-DEMO-1001", label: "Delivered" },
  { code: "SA-DEMO-1004", label: "Shipped" },
  { code: "SA-DEMO-1005", label: "Confirmed" },
  { code: "SA-DEMO-1006", label: "Pending" },
];

const DELIVERY_STEPS = [
  {
    key: "pending",
    title: "Order Placed",
    subtitle: "Received by Souq Artisan",
    icon: Clock,
  },
  {
    key: "confirmed",
    title: "Artisan Confirmed",
    subtitle: "Handcrafting & packaging",
    icon: PackageCheck,
  },
  {
    key: "shipped",
    title: "Out for Delivery",
    subtitle: "On the way across Lebanon",
    icon: Truck,
  },
  {
    key: "delivered",
    title: "Delivered",
    subtitle: "Cash on delivery settled",
    icon: CheckCircle2,
  },
] as const;

const STEP_INDEX: Record<string, number> = {
  pending: 0,
  confirmed: 1,
  shipped: 2,
  delivered: 3,
};

export default function TrackOrder() {
  const params = useParams<{ orderNumber?: string }>();
  const [, setLocation] = useLocation();
  const initialOrder = (params.orderNumber || "").trim().toUpperCase();
  const [inputCode, setInputCode] = useState(initialOrder);
  const [activeOrder, setActiveOrder] = useState(initialOrder);

  useEffect(() => {
    const paramCode = (params.orderNumber || "").trim().toUpperCase();
    if (paramCode && paramCode !== activeOrder) {
      setInputCode(paramCode);
      setActiveOrder(paramCode);
    }
  }, [params.orderNumber, activeOrder]);

  const { data: order, isLoading, isFetching, error, refetch } = useQuery<TrackedOrder>({
    queryKey: ["track-order", activeOrder],
    enabled: Boolean(activeOrder),
    staleTime: 0,
    queryFn: async () => {
      const res = await fetch(`/api/orders/track/${encodeURIComponent(activeOrder)}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Order "${activeOrder}" was not found`);
      }
      return res.json();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inputCode.trim().toUpperCase();
    if (!cleaned) return;
    setActiveOrder(cleaned);
    setLocation(`/track-order/${encodeURIComponent(cleaned)}`);
  };

  const selectSample = (code: string) => {
    setInputCode(code);
    setActiveOrder(code);
    setLocation(`/track-order/${encodeURIComponent(code)}`);
  };

  const currentStepIdx = order ? (STEP_INDEX[order.status] ?? 0) : -1;
  const whatsappUrl = order?.seller
    ? buildWhatsAppUrl(
        order.seller.phone,
        `Hello ${order.seller.businessName}, I am checking on my Souq Artisan order ${order.orderNumber}.`,
      )
    : null;

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-10">
        <div className="mb-8 text-center">
          <Badge variant="secondary" className="mb-3">
            Live Cash-on-Delivery Tracking
          </Badge>
          <h1 className="font-serif text-3xl font-bold md:text-4xl">Track Your Order</h1>
          <p className="mt-2 text-muted-foreground">
            Enter your Souq Artisan order reference to view live preparation and delivery status.
          </p>
        </div>

        <Card className="mb-6">
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Enter order number (e.g. SA-DEMO-1001)"
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value)}
                  className="pl-10 font-mono uppercase"
                  data-testid="input-track-order"
                />
              </div>
              <Button type="submit" disabled={!inputCode.trim()} data-testid="button-track-order">
                Track Order
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground">Try sample orders:</span>
              {SAMPLE_ORDERS.map((sample) => (
                <Button
                  key={sample.code}
                  type="button"
                  size="sm"
                  variant={activeOrder === sample.code ? "default" : "outline"}
                  className="h-7 px-2.5 text-xs font-mono"
                  onClick={() => selectSample(sample.code)}
                  data-testid={`button-sample-${sample.code}`}
                >
                  {sample.code} · {sample.label}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {isLoading && (
          <Card>
            <CardContent className="space-y-4 p-6">
              <Skeleton className="h-8 w-56" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-32 w-full" />
            </CardContent>
          </Card>
        )}

        {error && !isLoading && (
          <Card className="border-destructive/40">
            <CardContent className="p-8 text-center">
              <XCircle className="mx-auto mb-3 h-10 w-10 text-destructive" />
              <h2 className="font-serif text-xl font-semibold">Order Not Found</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {(error as Error).message}
              </p>
            </CardContent>
          </Card>
        )}

        {order && !isLoading && (
          <div className="space-y-6">
            <Card>
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4 pb-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">
                    Order Reference
                  </p>
                  <CardTitle className="mt-1 font-mono text-2xl text-primary" data-testid="text-tracked-order-number">
                    {order.orderNumber}
                  </CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant={order.status === "cancelled" ? "destructive" : "default"}
                    className="capitalize"
                    data-testid="badge-tracked-status"
                  >
                    {order.status}
                  </Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => refetch()}
                    disabled={isFetching}
                  >
                    <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
                    Refresh
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {order.status === "cancelled" ? (
                  <div className="flex items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm">
                    <XCircle className="h-5 w-5 shrink-0 text-destructive" />
                    <div>
                      <p className="font-medium text-destructive">This order was cancelled</p>
                      <p className="text-muted-foreground">
                        No cash-on-delivery charge applies. Contact the workshop if you would like to reorder.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-4">
                    {DELIVERY_STEPS.map((step, idx) => {
                      const StepIcon = step.icon;
                      const isDone = idx <= currentStepIdx;
                      const isCurrent = idx === currentStepIdx;
                      return (
                        <div
                          key={step.key}
                          className={`rounded-lg border p-3.5 transition-colors ${
                            isCurrent
                              ? "border-primary bg-primary/5"
                              : isDone
                                ? "border-primary/40 bg-accent/20"
                                : "border-border/60 opacity-60"
                          }`}
                        >
                          <div className="mb-2 flex items-center justify-between">
                            <div
                              className={`flex h-8 w-8 items-center justify-center rounded-full ${
                                isDone
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-muted text-muted-foreground"
                              }`}
                            >
                              <StepIcon className="h-4 w-4" />
                            </div>
                            <span className="text-xs font-medium text-muted-foreground">
                              Step {idx + 1}
                            </span>
                          </div>
                          <p className="text-sm font-semibold">{step.title}</p>
                          <p className="text-xs text-muted-foreground">{step.subtitle}</p>
                        </div>
                      );
                    })}
                  </div>
                )}

                <Separator />

                <div className="grid gap-4 text-sm sm:grid-cols-3">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Destination & Recipient</p>
                      <p className="font-medium">
                        {order.buyerDisplayName} · {order.deliveryRegion}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Banknote className="mt-0.5 h-4 w-4 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Payment</p>
                      <p className="font-medium capitalize">
                        Cash on Delivery · {order.paymentStatus}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Clock className="mt-0.5 h-4 w-4 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Placed On</p>
                      <p className="font-medium">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })
                          : "Recently"}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-6 md:grid-cols-3">
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle className="text-lg">Items in This Order</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 rounded-md border p-3"
                    >
                      <div className="min-w-0">
                        <Link href={`/products/${item.productId}`}>
                          <span className="font-medium hover:text-primary hover:underline">
                            {item.productName}
                          </span>
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          Qty {item.quantity} × ${Number(item.priceUsd).toFixed(2)}
                        </p>
                      </div>
                      <span className="font-semibold">
                        ${(Number(item.priceUsd) * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                  <Separator />
                  <div className="flex items-center justify-between text-base font-bold">
                    <span>Total Due (Cash on Delivery)</span>
                    <span className="text-primary">${Number(order.totalUsd).toFixed(2)}</span>
                  </div>
                </CardContent>
              </Card>

              {order.seller && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Artisan Workshop</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={order.seller.profileImage || undefined} />
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {order.seller.businessName.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="font-semibold truncate">{order.seller.businessName}</p>
                        {order.seller.businessNameAr && (
                          <p className="text-xs text-muted-foreground" dir="rtl">
                            {order.seller.businessNameAr}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground">{order.seller.location}</p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      {whatsappUrl && (
                        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                          <Button className="w-full" variant="default" size="sm">
                            <MessageCircle className="mr-2 h-4 w-4" />
                            Message on WhatsApp
                          </Button>
                        </a>
                      )}
                      <Link href={`/sellers/${order.seller.id}`}>
                        <Button className="w-full" variant="outline" size="sm">
                          <Store className="mr-2 h-4 w-4" />
                          Visit Workshop
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}

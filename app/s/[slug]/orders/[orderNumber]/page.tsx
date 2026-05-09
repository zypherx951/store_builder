import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatCurrency, formatDate } from "@/lib/format"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { CheckCircle2, Truck, Package, Clock, XCircle } from "lucide-react"

const STATUS_STEPS = [
  { key: "pending", label: "Order placed", icon: Clock },
  { key: "confirmed", label: "Confirmed", icon: CheckCircle2 },
  { key: "shipped", label: "Shipped", icon: Truck },
  { key: "delivered", label: "Delivered", icon: Package },
]

export default async function OrderTrackingPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; orderNumber: string }>
  searchParams: Promise<{ email?: string }>
}) {
  const { slug, orderNumber } = await params
  const { email } = await searchParams
  const supabase = await createClient()

  const { data: store } = await supabase.from("stores").select("*").eq("slug", slug).maybeSingle()
  if (!store) notFound()

  // Public lookup: must match order_number AND store AND (email matches if provided)
  let query = supabase
    .from("orders")
    .select("*, items:order_items(*)")
    .eq("order_number", orderNumber)
    .eq("store_id", store.id)

  if (email) {
    query = query.eq("customer_email", email)
  }

  const { data: order } = await query.maybeSingle()

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-xl">
        <Card>
          <CardContent className="p-8 text-center space-y-3">
            <div className="mx-auto h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center">
              <XCircle className="h-6 w-6 text-destructive" />
            </div>
            <h2 className="text-xl font-semibold">Order not found</h2>
            <p className="text-sm text-muted-foreground">
              We couldn&apos;t find an order with this number. Please double-check the order number and email.
            </p>
            <Button asChild variant="outline">
              <Link href={`/s/${slug}/track`}>Try again</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const currency = store.currency || "USD"
  const stepIndex = STATUS_STEPS.findIndex((s) => s.key === order.status)
  const isCanceled = order.status === "canceled"

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-3xl space-y-6">
      <div>
        <div className="text-sm text-muted-foreground">Order</div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight font-mono">{order.order_number}</h1>
        <div className="text-sm text-muted-foreground mt-1">Placed on {formatDate(order.created_at)}</div>
      </div>

      <Card>
        <CardContent className="p-5">
          {isCanceled ? (
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center">
                <XCircle className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <div className="font-semibold">Order canceled</div>
                <div className="text-sm text-muted-foreground">This order has been canceled.</div>
              </div>
            </div>
          ) : (
            <ol className="grid grid-cols-4 gap-2">
              {STATUS_STEPS.map((step, i) => {
                const Icon = step.icon
                const reached = i <= stepIndex
                const current = i === stepIndex
                return (
                  <li key={step.key} className="flex flex-col items-center text-center gap-2">
                    <div
                      className={`h-9 w-9 rounded-full flex items-center justify-center border-2 ${
                        reached
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-background text-muted-foreground border-muted"
                      } ${current ? "ring-2 ring-primary/30 ring-offset-2" : ""}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="text-xs font-medium">{step.label}</div>
                  </li>
                )
              })}
            </ol>
          )}

          {order.tracking_info && (
            <div className="mt-5 rounded-md border p-3 bg-muted/30">
              <div className="text-xs font-medium text-muted-foreground">Delivery details</div>
              <div className="text-sm mt-1 whitespace-pre-line">{order.tracking_info}</div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5 space-y-3">
          <div className="font-semibold">Items</div>
          <div className="divide-y">
            {(order.items || []).map((it: any) => (
              <div key={it.id} className="flex justify-between py-2 text-sm">
                <span>
                  {it.product_name} × {it.quantity}
                </span>
                <span>{formatCurrency(it.subtotal, currency)}</span>
              </div>
            ))}
          </div>
          <div className="border-t pt-3 flex justify-between font-semibold">
            <span>Total</span>
            <span>{formatCurrency(order.total, currency)}</span>
          </div>
          <Badge variant="outline" className="capitalize">
            Payment: {order.payment_method === "cod" ? "Cash on delivery" : order.payment_method}
          </Badge>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5 space-y-2 text-sm">
          <div className="font-semibold mb-2">Shipping to</div>
          <div className="font-medium">{order.customer_name}</div>
          <div className="text-muted-foreground">{order.customer_phone}</div>
          <div className="text-muted-foreground">{order.customer_email}</div>
          <div className="text-muted-foreground whitespace-pre-line">
            {order.shipping_address}
            {order.city ? `, ${order.city}` : ""}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between gap-2">
        <Button asChild variant="outline">
          <Link href={`/s/${slug}`}>Back to store</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href={`/s/${slug}/track`}>Track another order</Link>
        </Button>
      </div>
    </div>
  )
}

import { createClient } from "@/lib/supabase/server"
import { notFound, redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { formatCurrency, formatDateTime } from "@/lib/format"
import { OrderManager } from "@/components/dashboard/order-manager"

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: store } = await supabase.from("stores").select("*").eq("owner_id", user.id).maybeSingle()
  if (!store) redirect("/dashboard/onboarding")

  const { data: order } = await supabase
    .from("orders")
    .select("*")
    .eq("id", id)
    .eq("store_id", store.id)
    .maybeSingle()

  if (!order) notFound()

  const { data: items } = await supabase.from("order_items").select("*").eq("order_id", order.id)

  return (
    <div className="p-6 md:p-8 max-w-4xl space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2">
          <Link href="/dashboard/orders">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to orders
          </Link>
        </Button>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-2">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Order {order.order_number}</h1>
            <p className="text-muted-foreground mt-1">Placed {formatDateTime(order.created_at)}</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold">{formatCurrency(order.total, store.currency)}</div>
            <div className="text-sm text-muted-foreground capitalize">{order.payment_method.toUpperCase()}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="divide-y">
                {(items || []).map((it: any) => (
                  <div key={it.id} className="flex justify-between gap-4 py-3">
                    <div className="min-w-0">
                      <div className="font-medium truncate">{it.product_name}</div>
                      <div className="text-sm text-muted-foreground">
                        {formatCurrency(it.price, store.currency)} × {it.quantity}
                      </div>
                    </div>
                    <div className="font-semibold whitespace-nowrap">
                      {formatCurrency(it.subtotal, store.currency)}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 space-y-1.5 pt-4 border-t text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatCurrency(order.subtotal, store.currency)}</span>
                </div>
                <div className="flex justify-between font-semibold text-base pt-2 border-t">
                  <span>Total</span>
                  <span>{formatCurrency(order.total, store.currency)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <OrderManager order={order} />
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Customer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <div className="text-xs text-muted-foreground">Name</div>
                <div className="font-medium">{order.customer_name}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Email</div>
                <div className="font-medium break-all">{order.customer_email}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Phone</div>
                <div className="font-medium">{order.customer_phone}</div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Shipping</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <div className="text-xs text-muted-foreground">Address</div>
                <div className="font-medium whitespace-pre-line">{order.shipping_address}</div>
              </div>
              {order.city && (
                <div>
                  <div className="text-xs text-muted-foreground">City</div>
                  <div className="font-medium">{order.city}</div>
                </div>
              )}
              {order.notes && (
                <div>
                  <div className="text-xs text-muted-foreground">Notes</div>
                  <div className="font-medium whitespace-pre-line">{order.notes}</div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { ShoppingBag } from "lucide-react"
import { formatCurrency, formatDateTime } from "@/lib/format"

export default async function OrdersPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: store } = await supabase.from("stores").select("*").eq("owner_id", user.id).maybeSingle()
  if (!store) redirect("/dashboard/onboarding")

  const { data: orders } = await supabase
    .from("orders")
    .select("*")
    .eq("store_id", store.id)
    .order("created_at", { ascending: false })

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Orders</h1>
        <p className="text-muted-foreground mt-1">{orders?.length || 0} orders received</p>
      </div>

      {orders && orders.length > 0 ? (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y">
              {orders.map((order: any) => (
                <Link
                  key={order.id}
                  href={`/dashboard/orders/${order.id}`}
                  className="grid grid-cols-1 md:grid-cols-5 gap-3 p-4 hover:bg-muted/40 transition-colors items-center"
                >
                  <div className="md:col-span-2 min-w-0">
                    <div className="font-medium truncate">{order.customer_name}</div>
                    <div className="text-xs text-muted-foreground truncate">
                      {order.customer_email} · {order.customer_phone}
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    <div className="font-mono text-xs">{order.order_number}</div>
                    <div className="text-xs">{formatDateTime(order.created_at)}</div>
                  </div>
                  <div>
                    <Badge
                      variant={
                        order.status === "delivered"
                          ? "default"
                          : order.status === "canceled"
                            ? "destructive"
                            : "secondary"
                      }
                      className="capitalize"
                    >
                      {order.status}
                    </Badge>
                  </div>
                  <div className="text-right font-semibold">{formatCurrency(order.total, store.currency)}</div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-16 text-center">
            <ShoppingBag className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
            <h3 className="font-semibold">No orders yet</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Share your store link to start receiving orders.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

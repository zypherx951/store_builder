import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import {
  Package,
  ShoppingBag,
  DollarSign,
  Users,
  ArrowRight,
  CreditCard,
  Store,
  TrendingUp,
} from "lucide-react"
import { formatCurrency, formatDate } from "@/lib/format"

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  // Find latest subscription
  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("*, plan:plans(*)")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle()

  // No subscription: send to subscription page
  if (!subscription || (subscription.status !== "active" && subscription.status !== "pending")) {
    redirect("/dashboard/subscription")
  }

  // Pending: show pending screen
  if (subscription.status !== "active") {
    return (
      <div className="p-6 md:p-8 max-w-3xl">
        <Card>
          <CardHeader>
            <Badge variant="secondary" className="w-fit">
              Awaiting activation
            </Badge>
            <CardTitle className="text-2xl">Your subscription is pending</CardTitle>
            <CardDescription>
              We&apos;ve received your request for the {subscription.plan?.name} plan. Our team will activate your
              account once payment is confirmed. You&apos;ll be able to create your store right after.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex gap-3">
            <Button asChild variant="outline">
              <Link href="/dashboard/subscription">View subscription</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Find store
  const { data: store } = await supabase.from("stores").select("*").eq("owner_id", user.id).maybeSingle()
  if (!store) redirect("/dashboard/onboarding")

  const [{ count: productCount }, { count: orderCount }, { data: recentOrders }, { data: revenueRows }] =
    await Promise.all([
      supabase.from("products").select("*", { count: "exact", head: true }).eq("store_id", store.id),
      supabase.from("orders").select("*", { count: "exact", head: true }).eq("store_id", store.id),
      supabase
        .from("orders")
        .select("*")
        .eq("store_id", store.id)
        .order("created_at", { ascending: false })
        .limit(5),
      supabase.from("orders").select("total, status").eq("store_id", store.id).neq("status", "canceled"),
    ])

  const totalRevenue = (revenueRows || []).reduce((sum: number, r: any) => sum + Number(r.total || 0), 0)
  const customerEmails = new Set((recentOrders || []).map((o: any) => o.customer_email))

  const stats = [
    { label: "Total revenue", value: formatCurrency(totalRevenue, store.currency), icon: DollarSign },
    { label: "Total orders", value: String(orderCount || 0), icon: ShoppingBag },
    { label: "Products", value: String(productCount || 0), icon: Package },
    { label: "Recent customers", value: String(customerEmails.size), icon: Users },
  ]

  return (
    <div className="p-6 md:p-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Welcome back</h1>
          <p className="text-muted-foreground mt-1">
            Here&apos;s what&apos;s happening at <span className="font-medium text-foreground">{store.name}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href={`/s/${store.slug}`} target="_blank">
              <Store className="mr-2 h-4 w-4" />
              View storefront
            </Link>
          </Button>
          <Button asChild>
            <Link href="/dashboard/products/new">
              <Package className="mr-2 h-4 w-4" />
              Add product
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">{s.label}</div>
                <s.icon className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="text-2xl font-bold mt-2">{s.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Recent orders</CardTitle>
              <CardDescription>Latest orders from your store</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard/orders">
                View all <ArrowRight className="ml-1 h-3 w-3" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {recentOrders && recentOrders.length > 0 ? (
              <div className="divide-y">
                {recentOrders.map((order: any) => (
                  <Link
                    key={order.id}
                    href={`/dashboard/orders/${order.id}`}
                    className="flex items-center justify-between py-3 hover:bg-muted/40 -mx-2 px-2 rounded-md transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="font-medium truncate">{order.customer_name}</div>
                      <div className="text-xs text-muted-foreground truncate">
                        {order.order_number} · {formatDate(order.created_at)}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 ml-3">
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
                      <span className="font-semibold whitespace-nowrap">
                        {formatCurrency(order.total, store.currency)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <ShoppingBag className="h-10 w-10 mx-auto mb-3 opacity-30" />
                <p>No orders yet</p>
                <p className="text-xs mt-1">
                  Share your store link to start receiving orders.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Plan</CardTitle>
            <CardDescription>Your current subscription</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-2xl font-bold">{subscription.plan?.name}</div>
              <div className="text-sm text-muted-foreground">
                {formatCurrency(subscription.plan?.price || 0)} / month
              </div>
            </div>
            {subscription.end_date && (
              <div className="text-sm">
                <span className="text-muted-foreground">Renews on </span>
                <span className="font-medium">{formatDate(subscription.end_date)}</span>
              </div>
            )}
            <Button asChild variant="outline" className="w-full bg-transparent">
              <Link href="/dashboard/subscription">
                <CreditCard className="mr-2 h-4 w-4" />
                Manage plan
              </Link>
            </Button>
            <div className="pt-2 border-t flex items-center gap-2 text-sm">
              <TrendingUp className="h-4 w-4 text-primary" />
              <span className="text-muted-foreground">Up to</span>
              <span className="font-medium">{subscription.plan?.max_products || 0}</span>
              <span className="text-muted-foreground">products</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

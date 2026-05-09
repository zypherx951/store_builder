import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Users, Store, CreditCard, Package, ShoppingBag, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { formatDate } from "@/lib/format"

export default async function AdminPage() {
  const supabase = await createClient()

  const [
    { count: userCount },
    { count: storeCount },
    { count: orderCount },
    { count: productCount },
    { count: pendingSubs },
    { data: recentSubs },
  ] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("stores").select("id", { count: "exact", head: true }),
    supabase.from("orders").select("id", { count: "exact", head: true }),
    supabase.from("products").select("id", { count: "exact", head: true }),
    supabase.from("subscriptions").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase
      .from("subscriptions")
      .select("*, plan:plans(name, price)")
      .order("created_at", { ascending: false })
      .limit(5),
  ])

  const stats = [
    { label: "Total users", value: userCount || 0, icon: Users },
    { label: "Active stores", value: storeCount || 0, icon: Store },
    { label: "Pending subs", value: pendingSubs || 0, icon: CreditCard },
    { label: "Total orders", value: orderCount || 0, icon: ShoppingBag },
  ]

  return (
    <div className="p-6 md:p-8 space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Platform overview</h1>
        <p className="text-muted-foreground mt-1">Manage users, subscriptions and stores</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">{s.label}</div>
                <s.icon className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="text-3xl font-bold mt-2">{s.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle>Recent subscriptions</CardTitle>
            <CardDescription>Latest subscription requests and activations</CardDescription>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link href="/admin/subscriptions">
              Manage <ArrowRight className="ml-1 h-3 w-3" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {recentSubs && recentSubs.length > 0 ? (
            <div className="divide-y">
              {recentSubs.map((sub: any) => (
                <div key={sub.id} className="flex items-center justify-between py-3">
                  <div className="min-w-0">
                    <div className="font-medium">{sub.plan?.name}</div>
                    <div className="text-xs text-muted-foreground">{formatDate(sub.created_at)}</div>
                  </div>
                  <Badge
                    variant={sub.status === "active" ? "default" : "secondary"}
                    className="capitalize"
                  >
                    {sub.status}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground py-6 text-center">No subscriptions yet</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

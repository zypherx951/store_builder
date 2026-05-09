import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Users } from "lucide-react"
import { formatCurrency, formatDate } from "@/lib/format"

export default async function CustomersPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: store } = await supabase.from("stores").select("*").eq("owner_id", user.id).maybeSingle()
  if (!store) redirect("/dashboard/onboarding")

  const { data: orders } = await supabase
    .from("orders")
    .select("customer_name, customer_email, customer_phone, total, created_at")
    .eq("store_id", store.id)
    .order("created_at", { ascending: false })

  // Aggregate by email
  const map = new Map<string, { name: string; email: string; phone: string; total: number; count: number; last: string }>()
  for (const o of orders || []) {
    const key = o.customer_email
    if (!map.has(key)) {
      map.set(key, {
        name: o.customer_name,
        email: o.customer_email,
        phone: o.customer_phone,
        total: 0,
        count: 0,
        last: o.created_at,
      })
    }
    const c = map.get(key)!
    c.total += Number(o.total)
    c.count += 1
    if (new Date(o.created_at) > new Date(c.last)) c.last = o.created_at
  }
  const customers = Array.from(map.values()).sort((a, b) => b.total - a.total)

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Customers</h1>
        <p className="text-muted-foreground mt-1">{customers.length} unique customers</p>
      </div>

      {customers.length > 0 ? (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y">
              {customers.map((c) => (
                <div key={c.email} className="grid grid-cols-1 md:grid-cols-4 gap-3 p-4 items-center">
                  <div className="md:col-span-2 min-w-0">
                    <div className="font-medium truncate">{c.name}</div>
                    <div className="text-xs text-muted-foreground truncate">
                      {c.email} · {c.phone}
                    </div>
                  </div>
                  <div className="text-sm">
                    <div className="text-muted-foreground text-xs">Last order</div>
                    <div>{formatDate(c.last)}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">{formatCurrency(c.total, store.currency)}</div>
                    <div className="text-xs text-muted-foreground">
                      {c.count} order{c.count > 1 ? "s" : ""}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-16 text-center">
            <Users className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
            <h3 className="font-semibold">No customers yet</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Customers appear here once they place orders.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

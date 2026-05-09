import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { SubscriptionsTable } from "@/components/admin/subscriptions-table"

export default async function AdminSubscriptionsPage() {
  const supabase = await createClient()

  const { data: subs } = await supabase
    .from("subscriptions")
    .select("*, plan:plans(name, price, duration_days)")
    .order("created_at", { ascending: false })

  // Fetch profiles in a separate query
  const ownerIds = Array.from(new Set((subs || []).map((s: any) => s.owner_id)))
  let profilesMap: Record<string, any> = {}
  if (ownerIds.length) {
    const { data: profiles } = await supabase.from("profiles").select("*").in("id", ownerIds)
    profilesMap = Object.fromEntries((profiles || []).map((p: any) => [p.id, p]))
  }

  const enriched = (subs || []).map((s: any) => ({ ...s, owner: profilesMap[s.owner_id] }))

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Subscriptions</h1>
        <p className="text-muted-foreground mt-1">Approve, extend or cancel customer subscriptions</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>All subscriptions</CardTitle>
          <CardDescription>Approve pending subscriptions to activate stores</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <SubscriptionsTable subscriptions={enriched} />
        </CardContent>
      </Card>
    </div>
  )
}

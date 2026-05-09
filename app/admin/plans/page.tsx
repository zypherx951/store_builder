import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PlansManager } from "@/components/admin/plans-manager"

export default async function AdminPlansPage() {
  const supabase = await createClient()
  const { data: plans } = await supabase.from("plans").select("*").order("price")

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Plans</h1>
        <p className="text-muted-foreground mt-1">Manage subscription plans available to users</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Subscription plans</CardTitle>
          <CardDescription>Add, edit or hide plans</CardDescription>
        </CardHeader>
        <CardContent>
          <PlansManager plans={plans || []} />
        </CardContent>
      </Card>
    </div>
  )
}

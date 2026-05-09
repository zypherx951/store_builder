import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { StoreSettingsForm } from "@/components/dashboard/store-settings-form"

export default async function StoreSettingsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: store } = await supabase.from("stores").select("*").eq("owner_id", user.id).maybeSingle()
  if (!store) redirect("/dashboard/onboarding")

  return (
    <div className="p-6 md:p-8 max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Store settings</h1>
        <p className="text-muted-foreground mt-1">Update your storefront information</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>General</CardTitle>
          <CardDescription>Public details shown on your storefront</CardDescription>
        </CardHeader>
        <CardContent>
          <StoreSettingsForm store={store} />
        </CardContent>
      </Card>
    </div>
  )
}

import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { OnboardingForm } from "@/components/dashboard/onboarding-form"

export default async function OnboardingPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  // If store already exists, go to dashboard
  const { data: store } = await supabase.from("stores").select("id").eq("owner_id", user.id).maybeSingle()
  if (store) redirect("/dashboard")

  // Must have active subscription
  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("status")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle()

  if (!subscription || subscription.status !== "active") {
    redirect("/dashboard/subscription")
  }

  return (
    <div className="p-6 md:p-8 max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Create your store</CardTitle>
          <CardDescription>
            Set up the basics. You can change all of this later in your store settings.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <OnboardingForm />
        </CardContent>
      </Card>
    </div>
  )
}

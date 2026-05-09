import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { DashboardShell } from "@/components/dashboard/shell"

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login?redirect=/dashboard")

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle()

  // Owner's store (may be null until onboarding)
  const { data: store } = await supabase.from("stores").select("*").eq("owner_id", user.id).maybeSingle()

  // Active subscription
  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("*, plan:plans(*)")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle()

  return (
    <DashboardShell
      user={{ email: user.email || "", name: profile?.full_name || user.email || "" }}
      role={profile?.role || "owner"}
      store={store}
      subscription={subscription}
    >
      {children}
    </DashboardShell>
  )
}

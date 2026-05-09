import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BootstrapButton } from "@/components/admin/bootstrap-button"
import { Shield } from "lucide-react"

export default async function SetupAdminPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login?redirect=/setup-admin")

  const { count } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("role", "admin")

  if (count && count > 0) {
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle()
    if (profile?.role === "admin") redirect("/admin")
    redirect("/dashboard")
  }

  return (
    <div className="min-h-svh flex items-center justify-center p-6 bg-muted/30">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <div className="mx-auto h-12 w-12 rounded-full bg-foreground text-background flex items-center justify-center mb-2">
            <Shield className="h-6 w-6" />
          </div>
          <CardTitle className="text-2xl">Become the first admin</CardTitle>
          <CardDescription>
            No platform admin exists yet. The first user to claim admin status will be able to manage the entire
            platform. After this, the option will not be available again.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <BootstrapButton />
        </CardContent>
      </Card>
    </div>
  )
}

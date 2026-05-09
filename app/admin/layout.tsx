import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { AdminNav } from "@/components/admin/nav"
import { Button } from "@/components/ui/button"
import { Shield, ArrowLeft } from "lucide-react"

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login?redirect=/admin")

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle()

  if (profile?.role !== "admin") {
    const { count } = await supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "admin")

    if (!count || count === 0) {
      redirect("/setup-admin")
    }
    redirect("/dashboard")
  }

  return (
    <div className="min-h-svh bg-muted/30">
      <header className="border-b bg-background sticky top-0 z-40">
        <div className="flex items-center justify-between h-14 px-4 md:px-6">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-foreground text-background flex items-center justify-center">
              <Shield className="h-4 w-4" />
            </div>
            <div>
              <span className="font-semibold">Admin Panel</span>
              <span className="ml-2 text-xs text-muted-foreground hidden sm:inline">Storeful</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard">
                <ArrowLeft className="mr-1.5 h-3 w-3" />
                Dashboard
              </Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <a href="/auth/logout">Sign out</a>
            </Button>
          </div>
        </div>
      </header>
      <div className="flex">
        <aside className="hidden md:flex w-60 lg:w-64 shrink-0 border-r bg-background min-h-[calc(100svh-3.5rem)] sticky top-14">
          <AdminNav />
        </aside>
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  )
}

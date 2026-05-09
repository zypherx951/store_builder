import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatDate } from "@/lib/format"

export default async function AdminUsersPage() {
  const supabase = await createClient()
  const { data: profiles } = await supabase.from("profiles").select("*").order("created_at", { ascending: false })

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Users</h1>
        <p className="text-muted-foreground mt-1">{profiles?.length || 0} users registered</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>All users</CardTitle>
          <CardDescription>Platform users</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {(profiles || []).map((p: any) => (
              <div key={p.id} className="grid grid-cols-1 md:grid-cols-4 gap-3 p-4 items-center">
                <div className="md:col-span-2 min-w-0">
                  <div className="font-medium truncate">{p.full_name || "Unnamed"}</div>
                  <div className="text-xs text-muted-foreground truncate">{p.phone || "No phone"}</div>
                </div>
                <div>
                  <Badge
                    variant={p.role === "admin" ? "default" : "secondary"}
                    className="capitalize"
                  >
                    {p.role}
                  </Badge>
                </div>
                <div className="text-sm text-muted-foreground">Joined {formatDate(p.created_at)}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

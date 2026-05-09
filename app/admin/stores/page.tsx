import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ExternalLink } from "lucide-react"
import { formatDate } from "@/lib/format"

export default async function AdminStoresPage() {
  const supabase = await createClient()
  const { data: stores } = await supabase.from("stores").select("*").order("created_at", { ascending: false })

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Stores</h1>
        <p className="text-muted-foreground mt-1">{stores?.length || 0} stores on the platform</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>All stores</CardTitle>
          <CardDescription>Created storefronts</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {(stores || []).map((s: any) => (
              <div key={s.id} className="grid grid-cols-1 md:grid-cols-4 gap-3 p-4 items-center">
                <div className="md:col-span-2 min-w-0">
                  <div className="font-medium truncate">{s.name}</div>
                  <div className="text-xs text-muted-foreground font-mono truncate">/s/{s.slug}</div>
                </div>
                <div>
                  <Badge variant={s.active ? "default" : "secondary"}>
                    {s.active ? "Active" : "Inactive"}
                  </Badge>
                  <div className="text-xs text-muted-foreground mt-1">{formatDate(s.created_at)}</div>
                </div>
                <div className="text-right">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/s/${s.slug}`} target="_blank">
                      View <ExternalLink className="ml-1.5 h-3 w-3" />
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

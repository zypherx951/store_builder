"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"
import { formatCurrency, formatDate } from "@/lib/format"
import { CheckCircle2, XCircle } from "lucide-react"

export function SubscriptionsTable({ subscriptions }: { subscriptions: any[] }) {
  const router = useRouter()
  const [loadingId, setLoadingId] = useState<string | null>(null)

  const updateStatus = async (sub: any, newStatus: string) => {
    setLoadingId(sub.id)
    try {
      const supabase = createClient()
      const updates: any = { status: newStatus }

      if (newStatus === "active") {
        const start = new Date()
        const end = new Date()
        end.setDate(start.getDate() + (sub.plan?.duration_days || 30))
        updates.start_date = start.toISOString()
        updates.end_date = end.toISOString()
      }

      const { error } = await supabase.from("subscriptions").update(updates).eq("id", sub.id)
      if (error) throw error
      toast.success("Subscription updated")
      router.refresh()
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoadingId(null)
    }
  }

  if (!subscriptions.length) {
    return <div className="text-center py-12 text-muted-foreground">No subscriptions yet</div>
  }

  return (
    <div className="divide-y">
      {subscriptions.map((sub) => (
        <div key={sub.id} className="grid grid-cols-1 md:grid-cols-5 gap-3 p-4 items-center">
          <div className="md:col-span-2 min-w-0">
            <div className="font-medium truncate">{sub.owner?.full_name || "Unknown"}</div>
            <div className="text-xs text-muted-foreground truncate">
              {sub.owner?.phone || "No phone"} · {formatDate(sub.created_at)}
            </div>
          </div>
          <div>
            <div className="font-medium">{sub.plan?.name}</div>
            <div className="text-xs text-muted-foreground">
              {formatCurrency(sub.plan?.price || 0)} · {sub.plan?.duration_days}d
            </div>
          </div>
          <div>
            <Badge
              variant={sub.status === "active" ? "default" : sub.status === "canceled" ? "destructive" : "secondary"}
              className="capitalize"
            >
              {sub.status}
            </Badge>
            {sub.end_date && (
              <div className="text-xs text-muted-foreground mt-1">
                Until {formatDate(sub.end_date)}
              </div>
            )}
          </div>
          <div className="flex gap-2 justify-end flex-wrap">
            {sub.status === "pending" && (
              <Button size="sm" onClick={() => updateStatus(sub, "active")} disabled={loadingId === sub.id}>
                <CheckCircle2 className="mr-1 h-3 w-3" />
                Approve
              </Button>
            )}
            {sub.status === "active" && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => updateStatus(sub, "active")}
                disabled={loadingId === sub.id}
              >
                Renew
              </Button>
            )}
            {sub.status !== "canceled" && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => updateStatus(sub, "canceled")}
                disabled={loadingId === sub.id}
              >
                <XCircle className="mr-1 h-3 w-3" />
                Cancel
              </Button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

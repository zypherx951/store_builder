"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { formatCurrency } from "@/lib/format"
import { Check } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

export function ChoosePlan({ plans, currentPlanId }: { plans: any[]; currentPlanId?: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)

  const subscribe = async (planId: string) => {
    setLoading(planId)
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        toast.error("Please sign in")
        return
      }
      const { error } = await supabase.from("subscriptions").insert({
        owner_id: user.id,
        plan_id: planId,
        status: "pending",
      })
      if (error) throw error
      toast.success("Subscription request submitted. Our team will activate it shortly.")
      router.refresh()
    } catch (err: any) {
      toast.error(err.message || "Failed to create subscription")
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {plans.map((plan, idx) => {
        const features = (plan.features as string[]) || []
        const isCurrent = currentPlanId === plan.id
        const featured = idx === 1
        return (
          <Card key={plan.id} className={featured ? "border-primary" : ""}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{plan.name}</CardTitle>
                {featured && <Badge>Popular</Badge>}
              </div>
              <CardDescription>{plan.description}</CardDescription>
              <div className="mt-3">
                <span className="text-3xl font-bold">{formatCurrency(plan.price)}</span>
                <span className="text-muted-foreground"> / mo</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                className="w-full"
                variant={featured ? "default" : "outline"}
                disabled={isCurrent || loading === plan.id}
                onClick={() => subscribe(plan.id)}
              >
                {isCurrent ? "Current plan" : loading === plan.id ? "Submitting..." : "Choose plan"}
              </Button>
              <ul className="space-y-2">
                {features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

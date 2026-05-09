import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatCurrency, formatDate } from "@/lib/format"
import { SubscriptionCheckout } from "@/components/dashboard/subscription-checkout"
import { Check } from "lucide-react"

export const dynamic = "force-dynamic"

export default async function SubscriptionPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const [{ data: plans }, { data: subscription }, { data: wallets }, { data: banks }] = await Promise.all([
    supabase.from("plans").select("*").eq("active", true).order("price"),
    supabase
      .from("subscriptions")
      .select("*, plan:plans(*)")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase.from("crypto_wallets").select("*").eq("active", true).order("created_at"),
    supabase.from("bank_accounts").select("*").eq("active", true).order("created_at"),
  ])

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-5xl">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Subscription</h1>
        <p className="text-muted-foreground mt-1">Pick a plan and submit your payment</p>
      </div>

      {subscription ? (
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row justify-between gap-4">
              <div>
                <Badge
                  variant={
                    subscription.status === "active"
                      ? "default"
                      : subscription.status === "canceled"
                        ? "destructive"
                        : "secondary"
                  }
                  className="capitalize mb-2"
                >
                  {subscription.status}
                </Badge>
                <CardTitle className="text-2xl">{subscription.plan?.name}</CardTitle>
                <CardDescription>{subscription.plan?.description}</CardDescription>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold">
                  {formatCurrency(subscription.applied_price ?? subscription.plan?.price ?? 0)}
                </div>
                <div className="text-sm text-muted-foreground">
                  {subscription.applied_duration_days ?? subscription.plan?.duration_days} days
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Started: </span>
                <span className="font-medium">
                  {subscription.start_date ? formatDate(subscription.start_date) : "Pending"}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">Renews: </span>
                <span className="font-medium">
                  {subscription.end_date ? formatDate(subscription.end_date) : "After activation"}
                </span>
              </div>
              {subscription.payment_method ? (
                <div>
                  <span className="text-muted-foreground">Payment method: </span>
                  <span className="font-medium capitalize">{subscription.payment_method}</span>
                </div>
              ) : null}
              {subscription.coupon_code ? (
                <div>
                  <span className="text-muted-foreground">Coupon: </span>
                  <span className="font-mono font-medium">{subscription.coupon_code}</span>
                </div>
              ) : null}
            </div>

            {subscription.status === "pending" && (
              <div className="bg-muted/50 border rounded-lg p-4 text-sm">
                <p className="font-medium mb-1">Awaiting verification</p>
                <p className="text-muted-foreground">
                  We&apos;ve received your payment proof. Our team will review and activate your subscription
                  shortly.
                </p>
              </div>
            )}
            {subscription.status === "canceled" && subscription.rejected_reason ? (
              <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-4 text-sm">
                <p className="font-medium mb-1">Payment rejected</p>
                <p className="text-muted-foreground">{subscription.rejected_reason}</p>
              </div>
            ) : null}
            <ul className="space-y-2 pt-2">
              {((subscription.plan?.features as string[]) || []).map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm">
                  <Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ) : null}

      <div>
        <h2 className="text-xl font-semibold mb-4">
          {subscription && subscription.status === "active" ? "Renew or switch plan" : "Choose a plan to get started"}
        </h2>
        <SubscriptionCheckout
          plans={plans || []}
          wallets={wallets || []}
          banks={banks || []}
          currentPlanId={subscription?.plan_id}
        />
      </div>
    </div>
  )
}

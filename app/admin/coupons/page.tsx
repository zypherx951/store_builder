import { createClient } from "@/lib/supabase/server"
import { CouponsManager } from "@/components/admin/coupons-manager"

export const dynamic = "force-dynamic"

export default async function AdminCouponsPage() {
  const supabase = await createClient()
  const [{ data: coupons }, { data: plans }] = await Promise.all([
    supabase.from("coupons").select("*").order("created_at", { ascending: false }),
    supabase.from("plans").select("id, name, price").order("price"),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Coupon Codes</h1>
        <p className="text-sm text-muted-foreground">
          Generate and manage promo codes that apply to subscription plans.
        </p>
      </div>
      <CouponsManager coupons={coupons ?? []} plans={plans ?? []} />
    </div>
  )
}

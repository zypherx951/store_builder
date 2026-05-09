export type Coupon = {
  id: string
  code: string
  discount_type: "percent" | "fixed" | "free_days"
  discount_value: number
  bonus_days: number | null
  plan_id: string | null
  max_uses: number | null
  uses_count: number
  expires_at: string | null
  active: boolean
}

export type Plan = {
  id: string
  price: number
  duration_days: number
}

export type CouponEvaluation = {
  ok: boolean
  message?: string
  finalPrice: number
  finalDuration: number
  discountAmount: number
  bonusDays: number
}

export function evaluateCoupon(coupon: Coupon | null | undefined, plan: Plan): CouponEvaluation {
  if (!coupon) {
    return {
      ok: true,
      finalPrice: Number(plan.price),
      finalDuration: plan.duration_days,
      discountAmount: 0,
      bonusDays: 0,
    }
  }
  if (!coupon.active) return base(plan, "Coupon is disabled")
  if (coupon.expires_at && new Date(coupon.expires_at).getTime() < Date.now())
    return base(plan, "Coupon has expired")
  if (coupon.max_uses !== null && coupon.uses_count >= (coupon.max_uses ?? 0))
    return base(plan, "Coupon usage limit reached")
  if (coupon.plan_id && coupon.plan_id !== plan.id) return base(plan, "Coupon does not apply to this plan")

  let finalPrice = Number(plan.price)
  let finalDuration = plan.duration_days
  let discountAmount = 0
  let bonusDays = 0

  if (coupon.discount_type === "percent") {
    discountAmount = Math.round(((Number(plan.price) * Number(coupon.discount_value)) / 100) * 100) / 100
    finalPrice = Math.max(0, Number(plan.price) - discountAmount)
  } else if (coupon.discount_type === "fixed") {
    discountAmount = Math.min(Number(plan.price), Number(coupon.discount_value))
    finalPrice = Math.max(0, Number(plan.price) - discountAmount)
  } else if (coupon.discount_type === "free_days") {
    bonusDays = Number(coupon.bonus_days ?? 0)
    finalDuration = plan.duration_days + bonusDays
  }

  return { ok: true, finalPrice, finalDuration, discountAmount, bonusDays }
}

function base(plan: Plan, message: string): CouponEvaluation {
  return {
    ok: false,
    message,
    finalPrice: Number(plan.price),
    finalDuration: plan.duration_days,
    discountAmount: 0,
    bonusDays: 0,
  }
}

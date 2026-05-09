"use client"

import { useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { formatCurrency } from "@/lib/format"
import { evaluateCoupon } from "@/lib/coupon"
import { Check, Copy, ChevronLeft, Loader2, Wallet, Landmark, Upload } from "lucide-react"
import { toast } from "sonner"

type Plan = {
  id: string
  name: string
  description: string | null
  price: number
  duration_days: number
  features: string[]
}
type CryptoWallet = {
  id: string
  label: string
  network: string | null
  address: string
  qr_image_url: string | null
  notes: string | null
}
type BankAccount = {
  id: string
  bank_name: string
  account_name: string
  account_number: string
  branch: string | null
  swift_code: string | null
  iban: string | null
  notes: string | null
}

export function SubscriptionCheckout({
  plans,
  wallets,
  banks,
  currentPlanId,
}: {
  plans: Plan[]
  wallets: CryptoWallet[]
  banks: BankAccount[]
  currentPlanId?: string
}) {
  const router = useRouter()
  const supabase = createClient()
  const fileRef = useRef<HTMLInputElement>(null)

  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null)
  const [step, setStep] = useState<"plan" | "method" | "pay">("plan")
  const [method, setMethod] = useState<"crypto" | "bank" | null>(null)
  const [walletId, setWalletId] = useState<string>("")
  const [bankId, setBankId] = useState<string>("")
  const [couponCode, setCouponCode] = useState("")
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null)
  const [couponMsg, setCouponMsg] = useState<{ type: "ok" | "error"; text: string } | null>(null)
  const [proofFile, setProofFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const evalResult = useMemo(() => {
    if (!selectedPlan) return null
    return evaluateCoupon(appliedCoupon, selectedPlan)
  }, [selectedPlan, appliedCoupon])

  function pickPlan(p: Plan) {
    setSelectedPlan(p)
    setAppliedCoupon(null)
    setCouponCode("")
    setCouponMsg(null)
    setStep("method")
  }

  async function applyCoupon() {
    if (!couponCode.trim() || !selectedPlan) return
    const { data, error } = await supabase
      .from("coupons")
      .select("*")
      .eq("code", couponCode.trim().toUpperCase())
      .maybeSingle()
    if (error || !data) {
      setAppliedCoupon(null)
      setCouponMsg({ type: "error", text: "Coupon not found" })
      return
    }
    const evalc = evaluateCoupon(data, selectedPlan)
    if (!evalc.ok) {
      setAppliedCoupon(null)
      setCouponMsg({ type: "error", text: evalc.message ?? "Invalid coupon" })
      return
    }
    setAppliedCoupon(data)
    setCouponMsg({
      type: "ok",
      text:
        data.discount_type === "free_days"
          ? `Coupon applied: +${evalc.bonusDays} bonus days`
          : `Coupon applied: ${formatCurrency(evalc.discountAmount)} off`,
    })
  }

  function copy(text: string) {
    navigator.clipboard.writeText(text)
    toast.success("Copied")
  }

  async function submitPayment() {
    if (!selectedPlan || !method || !evalResult) return
    if (method === "crypto" && !walletId) {
      toast.error("Select a wallet you paid to")
      return
    }
    if (method === "bank" && !bankId) {
      toast.error("Select the bank account you paid to")
      return
    }
    if (!proofFile) {
      toast.error("Please upload your payment proof")
      return
    }

    setSubmitting(true)
    try {
      const fd = new FormData()
      fd.append("file", proofFile)
      const res = await fetch("/api/upload-proof", { method: "POST", body: fd })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        throw new Error(j?.error || "Upload failed")
      }
      const { pathname } = await res.json()

      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("Please sign in")

      const wallet = wallets.find((w) => w.id === walletId)
      const bank = banks.find((b) => b.id === bankId)

      const { error: insErr } = await supabase.from("subscriptions").insert({
        owner_id: user.id,
        plan_id: selectedPlan.id,
        status: "pending",
        payment_method: method,
        proof_pathname: pathname,
        coupon_code: appliedCoupon?.code ?? null,
        applied_price: evalResult.finalPrice,
        applied_duration_days: evalResult.finalDuration,
        wallet_used: wallet ? `${wallet.label} • ${wallet.address}` : null,
        bank_used: bank ? `${bank.bank_name} • ${bank.account_number}` : null,
      })
      if (insErr) throw insErr

      toast.success("Payment proof submitted. We'll verify and activate shortly.")
      router.refresh()
    } catch (err: any) {
      toast.error(err.message || "Failed to submit")
    } finally {
      setSubmitting(false)
    }
  }

  if (step === "plan" || !selectedPlan) {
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
                  <span className="text-muted-foreground"> / {plan.duration_days}d</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button
                  className="w-full"
                  variant={featured ? "default" : "outline"}
                  onClick={() => pickPlan(plan)}
                >
                  {isCurrent ? "Renew this plan" : "Choose plan"}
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

  return (
    <div className="space-y-4">
      <Button variant="ghost" size="sm" onClick={() => setStep(step === "method" ? "plan" : "method")}>
        <ChevronLeft className="mr-1 h-4 w-4" />
        Back
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>
            {selectedPlan.name} — {formatCurrency(evalResult?.finalPrice ?? selectedPlan.price)}
          </CardTitle>
          <CardDescription>
            {evalResult?.finalDuration ?? selectedPlan.duration_days} days
            {evalResult?.discountAmount ? ` • saved ${formatCurrency(evalResult.discountAmount)}` : ""}
            {evalResult?.bonusDays ? ` • +${evalResult.bonusDays} bonus days` : ""}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2 max-w-md">
            <Label>Have a coupon?</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Enter code"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              />
              <Button type="button" variant="outline" onClick={applyCoupon}>
                Apply
              </Button>
            </div>
            {couponMsg ? (
              <p className={couponMsg.type === "ok" ? "text-sm text-primary" : "text-sm text-destructive"}>
                {couponMsg.text}
              </p>
            ) : null}
          </div>
        </CardContent>
      </Card>

      {step === "method" ? (
        <div className="grid gap-3 md:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              if (wallets.length === 0) {
                toast.error("No crypto wallets configured. Please contact support.")
                return
              }
              setMethod("crypto")
              setStep("pay")
            }}
            className="text-left"
          >
            <Card className="hover:border-primary transition">
              <CardContent className="flex items-center gap-4 p-5">
                <div className="rounded-md bg-muted p-3">
                  <Wallet className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-medium">Crypto payment</div>
                  <div className="text-sm text-muted-foreground">
                    Pay with USDT, BTC, or transfer via Binance ID
                  </div>
                </div>
              </CardContent>
            </Card>
          </button>
          <button
            type="button"
            onClick={() => {
              if (banks.length === 0) {
                toast.error("No bank accounts configured. Please contact support.")
                return
              }
              setMethod("bank")
              setStep("pay")
            }}
            className="text-left"
          >
            <Card className="hover:border-primary transition">
              <CardContent className="flex items-center gap-4 p-5">
                <div className="rounded-md bg-muted p-3">
                  <Landmark className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-medium">Bank transfer</div>
                  <div className="text-sm text-muted-foreground">
                    Pay directly to our bank account from your bank
                  </div>
                </div>
              </CardContent>
            </Card>
          </button>
        </div>
      ) : null}

      {step === "pay" && method === "crypto" ? (
        <Card>
          <CardHeader>
            <CardTitle>Send crypto payment</CardTitle>
            <CardDescription>
              Choose a wallet, send the exact amount ({formatCurrency(evalResult?.finalPrice ?? 0)}) and upload your
              transaction screenshot.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3">
              {wallets.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setWalletId(w.id)}
                  className={`text-left rounded-lg border p-4 transition ${
                    walletId === w.id ? "border-primary bg-muted/50" : "hover:bg-muted/30"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-medium">
                        {w.label}
                        {w.network ? <span className="ml-2 text-xs text-muted-foreground">({w.network})</span> : null}
                      </div>
                      <code className="mt-1 block break-all text-xs text-muted-foreground">{w.address}</code>
                      {w.notes ? <div className="mt-1 text-xs text-muted-foreground">{w.notes}</div> : null}
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation()
                        copy(w.address)
                      }}
                    >
                      <Copy className="mr-1 h-3 w-3" />
                      Copy
                    </Button>
                  </div>
                </button>
              ))}
            </div>
            <ProofUploader file={proofFile} setFile={setProofFile} fileRef={fileRef} />
            <Button onClick={submitPayment} disabled={submitting} className="w-full md:w-auto">
              {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Submit payment proof
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {step === "pay" && method === "bank" ? (
        <Card>
          <CardHeader>
            <CardTitle>Bank transfer</CardTitle>
            <CardDescription>
              Transfer {formatCurrency(evalResult?.finalPrice ?? 0)} to our account and upload the receipt.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3">
              {banks.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBankId(b.id)}
                  className={`text-left rounded-lg border p-4 transition ${
                    bankId === b.id ? "border-primary bg-muted/50" : "hover:bg-muted/30"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-medium">{b.bank_name}</div>
                      <div className="text-sm">
                        {b.account_name} • <span className="font-mono">{b.account_number}</span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {[b.branch, b.swift_code, b.iban].filter(Boolean).join(" • ") || "—"}
                      </div>
                      {b.notes ? <div className="mt-1 text-xs text-muted-foreground">{b.notes}</div> : null}
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation()
                        copy(b.account_number)
                      }}
                    >
                      <Copy className="mr-1 h-3 w-3" />
                      Copy
                    </Button>
                  </div>
                </button>
              ))}
            </div>
            <ProofUploader file={proofFile} setFile={setProofFile} fileRef={fileRef} />
            <Button onClick={submitPayment} disabled={submitting} className="w-full md:w-auto">
              {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Submit payment proof
            </Button>
          </CardContent>
        </Card>
      ) : null}
    </div>
  )
}

function ProofUploader({
  file,
  setFile,
  fileRef,
}: {
  file: File | null
  setFile: (f: File | null) => void
  fileRef: React.RefObject<HTMLInputElement | null>
}) {
  return (
    <div className="grid gap-2">
      <Label>Payment proof (image, PDF, max 5MB)</Label>
      <input
        ref={fileRef}
        type="file"
        accept="image/*,application/pdf"
        className="hidden"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
      />
      <Button type="button" variant="outline" onClick={() => fileRef.current?.click()}>
        <Upload className="mr-2 h-4 w-4" />
        {file ? `Selected: ${file.name}` : "Upload screenshot or receipt"}
      </Button>
    </div>
  )
}

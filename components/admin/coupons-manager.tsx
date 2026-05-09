"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Trash2, Copy, Plus } from "lucide-react"
import { toast } from "sonner"

type Plan = { id: string; name: string; price: number }
type Coupon = {
  id: string
  code: string
  description: string | null
  discount_type: "percent" | "fixed" | "free_days"
  discount_value: number
  bonus_days: number | null
  plan_id: string | null
  max_uses: number | null
  uses_count: number
  expires_at: string | null
  active: boolean
}

function genCode() {
  return Math.random().toString(36).slice(2, 10).toUpperCase()
}

export function CouponsManager({ coupons, plans }: { coupons: Coupon[]; plans: Plan[] }) {
  const router = useRouter()
  const supabase = createClient()
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    code: genCode(),
    description: "",
    discount_type: "percent" as "percent" | "fixed" | "free_days",
    discount_value: 10,
    bonus_days: 0,
    plan_id: "any",
    max_uses: "",
    expires_in_days: "",
  })

  async function createCoupon() {
    if (!form.code.trim()) {
      toast.error("Code is required")
      return
    }
    setSaving(true)
    const expires_at = form.expires_in_days
      ? new Date(Date.now() + Number(form.expires_in_days) * 86400000).toISOString()
      : null
    const payload = {
      code: form.code.trim().toUpperCase(),
      description: form.description || null,
      discount_type: form.discount_type,
      discount_value: form.discount_type === "free_days" ? 0 : Number(form.discount_value),
      bonus_days: form.discount_type === "free_days" ? Number(form.bonus_days) : 0,
      plan_id: form.plan_id === "any" ? null : form.plan_id,
      max_uses: form.max_uses ? Number(form.max_uses) : null,
      expires_at,
      active: true,
    }
    const { error } = await supabase.from("coupons").insert(payload)
    setSaving(false)
    if (error) {
      toast.error(error.message)
      return
    }
    toast.success("Coupon created")
    setOpen(false)
    setForm({
      code: genCode(),
      description: "",
      discount_type: "percent",
      discount_value: 10,
      bonus_days: 0,
      plan_id: "any",
      max_uses: "",
      expires_in_days: "",
    })
    router.refresh()
  }

  async function toggle(c: Coupon) {
    const { error } = await supabase.from("coupons").update({ active: !c.active }).eq("id", c.id)
    if (error) toast.error(error.message)
    else router.refresh()
  }

  async function remove(c: Coupon) {
    if (!confirm(`Delete coupon ${c.code}?`)) return
    const { error } = await supabase.from("coupons").delete().eq("id", c.id)
    if (error) toast.error(error.message)
    else {
      toast.success("Deleted")
      router.refresh()
    }
  }

  function describe(c: Coupon) {
    if (c.discount_type === "percent") return `${c.discount_value}% off`
    if (c.discount_type === "fixed") return `$${c.discount_value} off`
    return `+${c.bonus_days ?? 0} bonus days`
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={() => setOpen((v) => !v)}>
          <Plus className="mr-2 h-4 w-4" />
          {open ? "Close" : "New coupon"}
        </Button>
      </div>

      {open ? (
        <Card>
          <CardHeader>
            <CardTitle>Create coupon</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="grid gap-2">
              <Label>Code</Label>
              <div className="flex gap-2">
                <Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} />
                <Button type="button" variant="outline" onClick={() => setForm({ ...form, code: genCode() })}>
                  Generate
                </Button>
              </div>
            </div>
            <div className="grid gap-2">
              <Label>Description (optional)</Label>
              <Input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="e.g. Launch promo"
              />
            </div>
            <div className="grid gap-2">
              <Label>Discount type</Label>
              <Select
                value={form.discount_type}
                onValueChange={(v: "percent" | "fixed" | "free_days") => setForm({ ...form, discount_type: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percent">Percent off</SelectItem>
                  <SelectItem value="fixed">Fixed amount off</SelectItem>
                  <SelectItem value="free_days">Bonus days</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {form.discount_type === "free_days" ? (
              <div className="grid gap-2">
                <Label>Bonus days</Label>
                <Input
                  type="number"
                  min={1}
                  value={form.bonus_days}
                  onChange={(e) => setForm({ ...form, bonus_days: Number(e.target.value) })}
                />
              </div>
            ) : (
              <div className="grid gap-2">
                <Label>{form.discount_type === "percent" ? "Percent" : "Amount"}</Label>
                <Input
                  type="number"
                  min={0}
                  value={form.discount_value}
                  onChange={(e) => setForm({ ...form, discount_value: Number(e.target.value) })}
                />
              </div>
            )}
            <div className="grid gap-2">
              <Label>Applies to plan</Label>
              <Select value={form.plan_id} onValueChange={(v) => setForm({ ...form, plan_id: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any plan</SelectItem>
                  {plans.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name} (${p.price})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Max uses (optional)</Label>
              <Input
                type="number"
                min={1}
                value={form.max_uses}
                onChange={(e) => setForm({ ...form, max_uses: e.target.value })}
                placeholder="Unlimited"
              />
            </div>
            <div className="grid gap-2">
              <Label>Expires in (days)</Label>
              <Input
                type="number"
                min={1}
                value={form.expires_in_days}
                onChange={(e) => setForm({ ...form, expires_in_days: e.target.value })}
                placeholder="Never"
              />
            </div>
            <div className="md:col-span-2 flex justify-end">
              <Button onClick={createCoupon} disabled={saving}>
                {saving ? "Creating..." : "Create coupon"}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-3">
        {coupons.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-sm text-muted-foreground">No coupons yet.</CardContent>
          </Card>
        ) : (
          coupons.map((c) => {
            const planName = plans.find((p) => p.id === c.plan_id)?.name
            const expired = c.expires_at && new Date(c.expires_at).getTime() < Date.now()
            return (
              <Card key={c.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <code className="rounded bg-muted px-2 py-1 font-mono text-sm font-semibold">{c.code}</code>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => {
                          navigator.clipboard.writeText(c.code)
                          toast.success("Copied")
                        }}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Badge variant={c.active && !expired ? "default" : "secondary"}>
                        {expired ? "expired" : c.active ? "active" : "disabled"}
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {describe(c)}
                      {planName ? ` • ${planName} only` : " • Any plan"}
                      {c.max_uses ? ` • ${c.uses_count}/${c.max_uses} uses` : ` • ${c.uses_count} uses`}
                      {c.expires_at ? ` • expires ${new Date(c.expires_at).toLocaleDateString()}` : ""}
                    </div>
                    {c.description ? <div className="text-xs text-muted-foreground">{c.description}</div> : null}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <Switch checked={c.active} onCheckedChange={() => toggle(c)} />
                      <span className="text-sm text-muted-foreground">Active</span>
                    </div>
                    <Button size="icon" variant="ghost" onClick={() => remove(c)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}

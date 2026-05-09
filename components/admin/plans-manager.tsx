"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { formatCurrency } from "@/lib/format"
import { Card } from "@/components/ui/card"
import { Plus, Pencil, Trash2 } from "lucide-react"

export function PlansManager({ plans }: { plans: any[] }) {
  const router = useRouter()
  const [editing, setEditing] = useState<any | null>(null)
  const [showNew, setShowNew] = useState(false)

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {plans.map((plan) => (
          <Card key={plan.id} className="p-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{plan.name}</span>
                  {!plan.active && <span className="text-xs text-muted-foreground">(Hidden)</span>}
                </div>
                <div className="text-sm text-muted-foreground">
                  {formatCurrency(plan.price)} · {plan.duration_days}d · max {plan.max_products} products
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setEditing(plan)}>
                  <Pencil className="h-3 w-3" />
                </Button>
              </div>
            </div>
            {editing?.id === plan.id && (
              <PlanForm plan={editing} onClose={() => setEditing(null)} onSaved={() => router.refresh()} />
            )}
          </Card>
        ))}
      </div>
      {showNew ? (
        <PlanForm onClose={() => setShowNew(false)} onSaved={() => router.refresh()} />
      ) : (
        <Button variant="outline" onClick={() => setShowNew(true)} className="w-full bg-transparent">
          <Plus className="mr-2 h-4 w-4" />
          Add new plan
        </Button>
      )}
    </div>
  )
}

function PlanForm({
  plan,
  onClose,
  onSaved,
}: {
  plan?: any
  onClose: () => void
  onSaved: () => void
}) {
  const [name, setName] = useState(plan?.name || "")
  const [description, setDescription] = useState(plan?.description || "")
  const [price, setPrice] = useState(plan?.price ?? "")
  const [duration, setDuration] = useState(plan?.duration_days ?? 30)
  const [maxProducts, setMaxProducts] = useState(plan?.max_products ?? 100)
  const [features, setFeatures] = useState((plan?.features || []).join("\n"))
  const [active, setActive] = useState(plan?.active ?? true)
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const supabase = createClient()
      const payload = {
        name,
        description,
        price: Number(price),
        duration_days: Number(duration),
        max_products: Number(maxProducts),
        features: features.split("\n").map((s: string) => s.trim()).filter(Boolean),
        active,
      }
      if (plan) {
        const { error } = await supabase.from("plans").update(payload).eq("id", plan.id)
        if (error) throw error
        toast.success("Plan updated")
      } else {
        const { error } = await supabase.from("plans").insert(payload)
        if (error) throw error
        toast.success("Plan created")
      }
      onSaved()
      onClose()
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  const remove = async () => {
    if (!plan || !confirm("Delete this plan?")) return
    setLoading(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.from("plans").delete().eq("id", plan.id)
      if (error) throw error
      toast.success("Plan deleted")
      onSaved()
      onClose()
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3 mt-4 pt-4 border-t">
      <div className="grid gap-2">
        <Label>Name</Label>
        <Input value={name} required onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="grid gap-2">
        <Label>Description</Label>
        <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="grid gap-2">
          <Label>Price (USD)</Label>
          <Input type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} />
        </div>
        <div className="grid gap-2">
          <Label>Days</Label>
          <Input type="number" value={duration} onChange={(e) => setDuration(Number(e.target.value))} />
        </div>
        <div className="grid gap-2">
          <Label>Max products</Label>
          <Input type="number" value={maxProducts} onChange={(e) => setMaxProducts(Number(e.target.value))} />
        </div>
      </div>
      <div className="grid gap-2">
        <Label>Features (one per line)</Label>
        <Textarea value={features} onChange={(e) => setFeatures(e.target.value)} rows={4} />
      </div>
      <div className="flex items-center gap-2">
        <Switch checked={active} onCheckedChange={setActive} id={`active-${plan?.id || "new"}`} />
        <Label htmlFor={`active-${plan?.id || "new"}`}>Active (visible to users)</Label>
      </div>
      <div className="flex justify-between">
        {plan && (
          <Button type="button" variant="destructive" size="sm" onClick={remove} disabled={loading}>
            <Trash2 className="mr-1 h-3 w-3" />
            Delete
          </Button>
        )}
        <div className="flex gap-2 ml-auto">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={loading}>
            Save
          </Button>
        </div>
      </div>
    </form>
  )
}

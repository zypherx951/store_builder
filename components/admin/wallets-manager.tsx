"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Trash2, Plus } from "lucide-react"
import { toast } from "sonner"

type Wallet = {
  id: string
  label: string
  network: string | null
  address: string
  qr_image_url: string | null
  notes: string | null
  active: boolean
}

const empty = { label: "", network: "", address: "", qr_image_url: "", notes: "" }

export function WalletsManager({ wallets }: { wallets: Wallet[] }) {
  const router = useRouter()
  const supabase = createClient()
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)

  async function add() {
    if (!form.label || !form.address) {
      toast.error("Label and address are required")
      return
    }
    setSaving(true)
    const { error } = await supabase.from("crypto_wallets").insert({
      label: form.label,
      network: form.network || null,
      address: form.address,
      qr_image_url: form.qr_image_url || null,
      notes: form.notes || null,
    })
    setSaving(false)
    if (error) {
      toast.error(error.message)
      return
    }
    toast.success("Wallet added")
    setForm(empty)
    router.refresh()
  }

  async function toggle(w: Wallet) {
    const { error } = await supabase.from("crypto_wallets").update({ active: !w.active }).eq("id", w.id)
    if (error) toast.error(error.message)
    else router.refresh()
  }

  async function remove(w: Wallet) {
    if (!confirm(`Delete ${w.label}?`)) return
    const { error } = await supabase.from("crypto_wallets").delete().eq("id", w.id)
    if (error) toast.error(error.message)
    else {
      toast.success("Removed")
      router.refresh()
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="grid gap-3 p-4 md:grid-cols-2">
          <div className="grid gap-2">
            <Label>Label</Label>
            <Input
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
              placeholder="USDT (TRC20)"
            />
          </div>
          <div className="grid gap-2">
            <Label>Network</Label>
            <Input
              value={form.network}
              onChange={(e) => setForm({ ...form, network: e.target.value })}
              placeholder="TRC20 / ERC20 / Binance ID"
            />
          </div>
          <div className="grid gap-2 md:col-span-2">
            <Label>Address / ID</Label>
            <Input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Wallet address or Binance ID"
            />
          </div>
          <div className="grid gap-2">
            <Label>QR image URL (optional)</Label>
            <Input value={form.qr_image_url} onChange={(e) => setForm({ ...form, qr_image_url: e.target.value })} />
          </div>
          <div className="grid gap-2">
            <Label>Notes</Label>
            <Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div className="md:col-span-2 flex justify-end">
            <Button onClick={add} disabled={saving}>
              <Plus className="mr-2 h-4 w-4" />
              {saving ? "Adding..." : "Add wallet"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-3">
        {wallets.length === 0 ? (
          <p className="text-sm text-muted-foreground">No wallets yet.</p>
        ) : (
          wallets.map((w) => (
            <Card key={w.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <div className="font-medium">
                    {w.label}
                    {w.network ? <span className="ml-2 text-xs text-muted-foreground">({w.network})</span> : null}
                  </div>
                  <code className="mt-1 block break-all text-xs text-muted-foreground">{w.address}</code>
                  {w.notes ? <div className="mt-1 text-xs text-muted-foreground">{w.notes}</div> : null}
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <Switch checked={w.active} onCheckedChange={() => toggle(w)} />
                    <span className="text-xs text-muted-foreground">Active</span>
                  </div>
                  <Button size="icon" variant="ghost" onClick={() => remove(w)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}

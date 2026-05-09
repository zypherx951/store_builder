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

type Bank = {
  id: string
  bank_name: string
  account_name: string
  account_number: string
  branch: string | null
  swift_code: string | null
  iban: string | null
  notes: string | null
  active: boolean
}

const empty = {
  bank_name: "",
  account_name: "",
  account_number: "",
  branch: "",
  swift_code: "",
  iban: "",
  notes: "",
}

export function BanksManager({ banks }: { banks: Bank[] }) {
  const router = useRouter()
  const supabase = createClient()
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)

  async function add() {
    if (!form.bank_name || !form.account_name || !form.account_number) {
      toast.error("Bank name, account name, and account number are required")
      return
    }
    setSaving(true)
    const { error } = await supabase.from("bank_accounts").insert({
      bank_name: form.bank_name,
      account_name: form.account_name,
      account_number: form.account_number,
      branch: form.branch || null,
      swift_code: form.swift_code || null,
      iban: form.iban || null,
      notes: form.notes || null,
    })
    setSaving(false)
    if (error) {
      toast.error(error.message)
      return
    }
    toast.success("Bank added")
    setForm(empty)
    router.refresh()
  }

  async function toggle(b: Bank) {
    const { error } = await supabase.from("bank_accounts").update({ active: !b.active }).eq("id", b.id)
    if (error) toast.error(error.message)
    else router.refresh()
  }

  async function remove(b: Bank) {
    if (!confirm(`Delete ${b.bank_name}?`)) return
    const { error } = await supabase.from("bank_accounts").delete().eq("id", b.id)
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
            <Label>Bank name</Label>
            <Input value={form.bank_name} onChange={(e) => setForm({ ...form, bank_name: e.target.value })} />
          </div>
          <div className="grid gap-2">
            <Label>Account name</Label>
            <Input value={form.account_name} onChange={(e) => setForm({ ...form, account_name: e.target.value })} />
          </div>
          <div className="grid gap-2">
            <Label>Account number</Label>
            <Input
              value={form.account_number}
              onChange={(e) => setForm({ ...form, account_number: e.target.value })}
            />
          </div>
          <div className="grid gap-2">
            <Label>Branch</Label>
            <Input value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })} />
          </div>
          <div className="grid gap-2">
            <Label>SWIFT code</Label>
            <Input value={form.swift_code} onChange={(e) => setForm({ ...form, swift_code: e.target.value })} />
          </div>
          <div className="grid gap-2">
            <Label>IBAN</Label>
            <Input value={form.iban} onChange={(e) => setForm({ ...form, iban: e.target.value })} />
          </div>
          <div className="grid gap-2 md:col-span-2">
            <Label>Notes</Label>
            <Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div className="md:col-span-2 flex justify-end">
            <Button onClick={add} disabled={saving}>
              <Plus className="mr-2 h-4 w-4" />
              {saving ? "Adding..." : "Add bank"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-3">
        {banks.length === 0 ? (
          <p className="text-sm text-muted-foreground">No bank accounts yet.</p>
        ) : (
          banks.map((b) => (
            <Card key={b.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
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
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <Switch checked={b.active} onCheckedChange={() => toggle(b)} />
                    <span className="text-xs text-muted-foreground">Active</span>
                  </div>
                  <Button size="icon" variant="ghost" onClick={() => remove(b)}>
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

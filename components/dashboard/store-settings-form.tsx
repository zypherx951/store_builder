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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export function StoreSettingsForm({ store }: { store: any }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [name, setName] = useState(store.name || "")
  const [description, setDescription] = useState(store.description || "")
  const [contactEmail, setContactEmail] = useState(store.contact_email || "")
  const [contactPhone, setContactPhone] = useState(store.contact_phone || "")
  const [address, setAddress] = useState(store.address || "")
  const [logoUrl, setLogoUrl] = useState(store.logo_url || "")
  const [bannerUrl, setBannerUrl] = useState(store.banner_url || "")
  const [currency, setCurrency] = useState(store.currency || "USD")
  const [active, setActive] = useState(store.active ?? true)
  const [themeColor, setThemeColor] = useState(store.theme_color || "#0a0a0a")

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from("stores")
        .update({
          name,
          description,
          contact_email: contactEmail,
          contact_phone: contactPhone,
          address,
          logo_url: logoUrl || null,
          banner_url: bannerUrl || null,
          currency,
          active,
          theme_color: themeColor,
        })
        .eq("id", store.id)
      if (error) throw error
      toast.success("Store settings updated")
      router.refresh()
    } catch (err: any) {
      toast.error(err.message || "Failed to update")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div className="grid gap-2">
        <Label htmlFor="name">Store name</Label>
        <Input id="name" value={name} required onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="grid gap-2">
        <Label>Store URL</Label>
        <div className="text-sm font-mono bg-muted/50 rounded-md px-3 py-2 border">/s/{store.slug}</div>
        <p className="text-xs text-muted-foreground">Store URLs cannot be changed after creation.</p>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="logo">Logo URL</Label>
          <Input id="logo" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} placeholder="https://..." />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="banner">Banner URL</Label>
          <Input
            id="banner"
            value={bannerUrl}
            onChange={(e) => setBannerUrl(e.target.value)}
            placeholder="https://..."
          />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="email">Contact email</Label>
          <Input
            id="email"
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="phone">Contact phone</Label>
          <Input id="phone" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="address">Business address</Label>
        <Textarea id="address" value={address} onChange={(e) => setAddress(e.target.value)} rows={2} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="currency">Currency</Label>
          <Select value={currency} onValueChange={setCurrency}>
            <SelectTrigger id="currency">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {["USD", "EUR", "GBP", "INR", "LKR", "CAD", "AUD", "AED", "PKR", "BDT", "NGN", "KES"].map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="theme">Theme accent color</Label>
          <div className="flex gap-2 items-center">
            <Input
              id="theme"
              type="color"
              value={themeColor}
              onChange={(e) => setThemeColor(e.target.value)}
              className="w-14 h-10 p-1"
            />
            <Input value={themeColor} onChange={(e) => setThemeColor(e.target.value)} className="flex-1" />
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between rounded-md border p-4">
        <div>
          <Label htmlFor="active" className="font-medium">
            Store is active
          </Label>
          <p className="text-xs text-muted-foreground mt-0.5">
            When inactive, customers will see a closed message.
          </p>
        </div>
        <Switch id="active" checked={active} onCheckedChange={setActive} />
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={loading}>
          {loading ? "Saving..." : "Save changes"}
        </Button>
      </div>
    </form>
  )
}

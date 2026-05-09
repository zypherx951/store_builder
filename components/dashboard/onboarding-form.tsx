"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { slugify } from "@/lib/format"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export function OnboardingForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [name, setName] = useState("")
  const [slug, setSlug] = useState("")
  const [description, setDescription] = useState("")
  const [phone, setPhone] = useState("")
  const [address, setAddress] = useState("")
  const [currency, setCurrency] = useState("USD")
  const [touchedSlug, setTouchedSlug] = useState(false)

  const onNameChange = (v: string) => {
    setName(v)
    if (!touchedSlug) setSlug(slugify(v))
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        toast.error("Please sign in")
        return
      }
      const finalSlug = slugify(slug || name)
      const { error } = await supabase.from("stores").insert({
        owner_id: user.id,
        slug: finalSlug,
        name,
        description,
        contact_email: user.email,
        contact_phone: phone,
        address,
        currency,
      })
      if (error) {
        if (error.code === "23505") {
          toast.error("That store URL is already taken. Try another.")
        } else {
          toast.error(error.message)
        }
        return
      }
      toast.success("Store created!")
      router.push("/dashboard")
      router.refresh()
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div className="grid gap-2">
        <Label htmlFor="name">Store name</Label>
        <Input
          id="name"
          value={name}
          required
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Acme Goods"
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="slug">Store URL</Label>
        <div className="flex items-center rounded-md border bg-background overflow-hidden focus-within:ring-2 focus-within:ring-ring">
          <span className="px-3 text-sm text-muted-foreground bg-muted/50 border-r py-2">/s/</span>
          <input
            id="slug"
            value={slug}
            required
            onChange={(e) => {
              setTouchedSlug(true)
              setSlug(slugify(e.target.value))
            }}
            placeholder="acme-goods"
            className="flex-1 px-3 py-2 bg-transparent outline-none text-sm"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Your store will live at <span className="font-mono">/s/{slug || "your-store"}</span>
        </p>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="description">Short description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What do you sell?"
          rows={3}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="phone">Contact phone</Label>
          <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="currency">Currency</Label>
          <Select value={currency} onValueChange={setCurrency}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="USD">USD - US Dollar</SelectItem>
              <SelectItem value="EUR">EUR - Euro</SelectItem>
              <SelectItem value="GBP">GBP - British Pound</SelectItem>
              <SelectItem value="INR">INR - Indian Rupee</SelectItem>
              <SelectItem value="LKR">LKR - Sri Lankan Rupee</SelectItem>
              <SelectItem value="CAD">CAD - Canadian Dollar</SelectItem>
              <SelectItem value="AUD">AUD - Australian Dollar</SelectItem>
              <SelectItem value="AED">AED - UAE Dirham</SelectItem>
              <SelectItem value="PKR">PKR - Pakistani Rupee</SelectItem>
              <SelectItem value="BDT">BDT - Bangladeshi Taka</SelectItem>
              <SelectItem value="NGN">NGN - Nigerian Naira</SelectItem>
              <SelectItem value="KES">KES - Kenyan Shilling</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="address">Business address</Label>
        <Textarea id="address" value={address} onChange={(e) => setAddress(e.target.value)} rows={2} />
      </div>
      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Creating store..." : "Create store"}
      </Button>
    </form>
  )
}

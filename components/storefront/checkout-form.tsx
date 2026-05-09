"use client"

import { useState } from "react"
import { useCart } from "@/components/storefront/cart-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { formatCurrency } from "@/lib/format"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import Link from "next/link"
import { ShoppingBag, Loader2 } from "lucide-react"

type Props = {
  store: any
  user: { id: string; email: string; name?: string; phone?: string } | null
}

function generateOrderNumber() {
  const ts = Date.now().toString(36).toUpperCase()
  const rnd = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `ORD-${ts}-${rnd}`
}

export function CheckoutForm({ store, user }: Props) {
  const router = useRouter()
  const { items, subtotal: total, clear } = useCart()
  const currency = store.currency || "USD"

  const [name, setName] = useState(user?.name || "")
  const [email, setEmail] = useState(user?.email || "")
  const [phone, setPhone] = useState(user?.phone || "")
  const [address, setAddress] = useState("")
  const [city, setCity] = useState("")
  const [notes, setNotes] = useState("")
  const [loading, setLoading] = useState(false)

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!items.length) {
      toast.error("Your cart is empty")
      return
    }
    setLoading(true)
    try {
      const supabase = createClient()
      const orderNumber = generateOrderNumber()
      const subtotal = total
      const totalAmount = subtotal

      const { data: order, error } = await supabase
        .from("orders")
        .insert({
          order_number: orderNumber,
          store_id: store.id,
          customer_id: user?.id ?? null,
          customer_name: name,
          customer_email: email,
          customer_phone: phone,
          shipping_address: address,
          city,
          notes,
          subtotal,
          total: totalAmount,
          payment_method: "cod",
          status: "pending",
        })
        .select("id, order_number")
        .single()

      if (error || !order) throw error || new Error("Failed to create order")

      const orderItems = items.map((it) => ({
        order_id: order.id,
        product_id: it.id,
        product_name: it.name,
        price: it.price,
        quantity: it.quantity,
        subtotal: it.price * it.quantity,
      }))
      const { error: itemsError } = await supabase.from("order_items").insert(orderItems)
      if (itemsError) throw itemsError

      clear()
      toast.success("Order placed successfully")
      router.push(`/s/${store.slug}/orders/${order.order_number}?email=${encodeURIComponent(email)}`)
    } catch (err: any) {
      toast.error(err.message || "Failed to place order")
    } finally {
      setLoading(false)
    }
  }

  if (!items.length) {
    return (
      <Card>
        <CardContent className="p-12 text-center space-y-4">
          <div className="mx-auto h-12 w-12 rounded-full bg-muted flex items-center justify-center">
            <ShoppingBag className="h-6 w-6 text-muted-foreground" />
          </div>
          <p className="font-medium">Your cart is empty</p>
          <Button asChild>
            <Link href={`/s/${store.slug}`}>Browse products</Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <form onSubmit={placeOrder} className="grid gap-6 md:grid-cols-3">
      <div className="md:col-span-2 space-y-6">
        <Card>
          <CardContent className="p-5 space-y-4">
            <div className="font-semibold">Contact information</div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" required value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div className="grid gap-1.5 sm:col-span-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 space-y-4">
            <div className="font-semibold">Shipping address</div>
            <div className="grid gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="address">Address</Label>
                <Textarea id="address" required value={address} onChange={(e) => setAddress(e.target.value)} rows={2} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="city">City</Label>
                <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="notes">Order notes (optional)</Label>
                <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 space-y-2">
            <div className="font-semibold">Payment method</div>
            <div className="rounded-md border p-3 bg-muted/30 text-sm">
              <div className="font-medium">Cash on delivery</div>
              <div className="text-muted-foreground text-xs mt-1">Pay when your order is delivered.</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="h-fit md:sticky md:top-20">
        <CardContent className="p-5 space-y-4">
          <div className="font-semibold">Order summary</div>
          <div className="space-y-2 text-sm">
            {items.map((it) => (
              <div key={it.id} className="flex justify-between gap-2">
                <span className="text-muted-foreground line-clamp-1">
                  {it.name} × {it.quantity}
                </span>
                <span>{formatCurrency(it.price * it.quantity, currency)}</span>
              </div>
            ))}
          </div>
          <div className="border-t pt-3 flex justify-between font-semibold">
            <span>Total</span>
            <span>{formatCurrency(total, currency)}</span>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Place order
          </Button>
          <p className="text-xs text-muted-foreground text-center">
            By placing this order you agree to be contacted for delivery.
          </p>
        </CardContent>
      </Card>
    </form>
  )
}

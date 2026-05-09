"use client"

import { useCart } from "@/components/storefront/cart-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { formatCurrency } from "@/lib/format"
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react"
import Link from "next/link"

export function CartView({ slug, currency }: { slug: string; currency: string }) {
  const { items, update, remove, subtotal, clear } = useCart()

  if (!items.length) {
    return (
      <Card>
        <CardContent className="p-12 text-center space-y-4">
          <div className="mx-auto h-12 w-12 rounded-full bg-muted flex items-center justify-center">
            <ShoppingBag className="h-6 w-6 text-muted-foreground" />
          </div>
          <div>
            <p className="font-medium">Your cart is empty</p>
            <p className="text-sm text-muted-foreground mt-1">Add products to start an order</p>
          </div>
          <Button asChild>
            <Link href={`/s/${slug}`}>Browse products</Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <div className="md:col-span-2 space-y-3">
        {items.map((item) => (
          <Card key={item.id}>
            <CardContent className="p-4 flex gap-4 items-start">
              <div className="h-16 w-16 rounded-md bg-muted overflow-hidden shrink-0">
                {item.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.image_url} alt="" className="h-full w-full object-cover" />
                ) : null}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">{item.name}</div>
                <div className="text-sm text-muted-foreground">
                  {formatCurrency(item.price, currency)}
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => update(item.id, Math.max(1, item.quantity - 1))}
                  >
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="w-6 text-center text-sm">{item.quantity}</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => update(item.id, item.quantity + 1)}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-destructive ml-auto"
                    onClick={() => remove(item.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              <div className="font-semibold text-right">
                {formatCurrency(item.price * item.quantity, currency)}
              </div>
            </CardContent>
          </Card>
        ))}
        <Button type="button" variant="ghost" size="sm" onClick={clear}>
          Clear cart
        </Button>
      </div>

      <Card className="h-fit">
        <CardContent className="p-5 space-y-4">
          <div className="font-semibold">Order summary</div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span>{formatCurrency(subtotal, currency)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Shipping</span>
            <span>Calculated at delivery</span>
          </div>
          <div className="border-t pt-3 flex justify-between font-semibold">
            <span>Total</span>
            <span>{formatCurrency(subtotal, currency)}</span>
          </div>
          <Button asChild className="w-full">
            <Link href={`/s/${slug}/checkout`}>Continue to checkout</Link>
          </Button>
          <p className="text-xs text-muted-foreground text-center">Cash on delivery only</p>
        </CardContent>
      </Card>
    </div>
  )
}

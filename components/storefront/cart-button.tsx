"use client"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { ShoppingCart, Trash2, Minus, Plus } from "lucide-react"
import { useCart } from "./cart-provider"
import { Badge } from "@/components/ui/badge"
import { useState } from "react"
import Link from "next/link"
import { formatCurrency } from "@/lib/format"

export function CartButton({ slug, currency }: { slug: string; currency?: string }) {
  const { items, count, subtotal, update, remove } = useCart()
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="sm" className="relative">
          <ShoppingCart className="h-4 w-4" />
          <span className="ml-1.5 hidden sm:inline">Cart</span>
          {count > 0 && (
            <Badge className="ml-2 h-5 min-w-5 px-1 rounded-full" variant="default">
              {count}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md flex flex-col p-0">
        <SheetHeader className="p-4 border-b">
          <SheetTitle>Your cart ({count})</SheetTitle>
        </SheetHeader>
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
            <ShoppingCart className="h-10 w-10 text-muted-foreground/50 mb-3" />
            <h3 className="font-semibold">Your cart is empty</h3>
            <p className="text-sm text-muted-foreground mt-1">Add products to get started.</p>
            <Button onClick={() => setOpen(false)} className="mt-4">
              Continue shopping
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto divide-y">
              {items.map((item) => (
                <div key={item.id} className="p-4 flex gap-3">
                  <div className="h-16 w-16 shrink-0 rounded-md bg-muted overflow-hidden">
                    {item.image_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.image_url || "/placeholder.svg"}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{item.name}</div>
                    <div className="text-sm text-muted-foreground">{formatCurrency(item.price, currency)}</div>
                    <div className="flex items-center gap-2 mt-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7 bg-transparent"
                        onClick={() => update(item.id, item.quantity - 1)}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="text-sm w-6 text-center">{item.quantity}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7 bg-transparent"
                        onClick={() => update(item.id, item.quantity + 1)}
                        disabled={item.stock !== undefined && item.quantity >= (item.stock || 0)}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 ml-auto text-muted-foreground"
                        onClick={() => remove(item.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  <div className="text-sm font-semibold whitespace-nowrap">
                    {formatCurrency(item.price * item.quantity, currency)}
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t p-4 space-y-3">
              <div className="flex justify-between font-semibold">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal, currency)}</span>
              </div>
              <Button asChild className="w-full" onClick={() => setOpen(false)}>
                <Link href={`/s/${slug}/checkout`}>Checkout</Link>
              </Button>
              <p className="text-xs text-muted-foreground text-center">Cash on delivery available</p>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

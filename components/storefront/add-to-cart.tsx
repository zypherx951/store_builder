"use client"

import { Button } from "@/components/ui/button"
import { useCart } from "./cart-provider"
import { Minus, Plus, ShoppingCart } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

export function AddToCart({
  product,
  currency,
}: {
  product: { id: string; name: string; price: number; image_url?: string | null; stock: number }
  currency?: string
}) {
  const { add } = useCart()
  const [qty, setQty] = useState(1)
  const outOfStock = product.stock <= 0

  const handleAdd = () => {
    add(
      {
        id: product.id,
        name: product.name,
        price: product.price,
        image_url: product.image_url,
        stock: product.stock,
      },
      qty,
    )
    toast.success(`${product.name} added to cart`)
  }

  return (
    <div className="flex gap-3 items-center">
      <div className="flex items-center border rounded-md">
        <Button
          variant="ghost"
          size="icon"
          className="h-10 w-10"
          onClick={() => setQty(Math.max(1, qty - 1))}
          disabled={outOfStock}
        >
          <Minus className="h-4 w-4" />
        </Button>
        <span className="w-10 text-center font-medium">{qty}</span>
        <Button
          variant="ghost"
          size="icon"
          className="h-10 w-10"
          onClick={() => setQty(Math.min(product.stock, qty + 1))}
          disabled={outOfStock || qty >= product.stock}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      <Button size="lg" className="flex-1" onClick={handleAdd} disabled={outOfStock}>
        <ShoppingCart className="mr-2 h-4 w-4" />
        {outOfStock ? "Out of stock" : "Add to cart"}
      </Button>
    </div>
  )
}

"use client"

import { createContext, useContext, useEffect, useState } from "react"

export type CartItem = {
  id: string
  name: string
  price: number
  image_url?: string | null
  stock?: number
  quantity: number
}

type CartContextValue = {
  storeSlug: string
  items: CartItem[]
  add: (item: Omit<CartItem, "quantity">, qty?: number) => void
  update: (id: string, quantity: number) => void
  remove: (id: string) => void
  clear: () => void
  count: number
  subtotal: number
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ storeSlug, children }: { storeSlug: string; children: React.ReactNode }) {
  const storageKey = `cart:${storeSlug}`
  const [items, setItems] = useState<CartItem[]>([])
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey)
      if (raw) setItems(JSON.parse(raw))
    } catch {}
    setHydrated(true)
  }, [storageKey])

  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(storageKey, JSON.stringify(items))
    } catch {}
  }, [items, storageKey, hydrated])

  const add: CartContextValue["add"] = (item, qty = 1) => {
    setItems((curr) => {
      const existing = curr.find((c) => c.id === item.id)
      if (existing) {
        return curr.map((c) => (c.id === item.id ? { ...c, quantity: c.quantity + qty } : c))
      }
      return [...curr, { ...item, quantity: qty }]
    })
  }

  const update: CartContextValue["update"] = (id, quantity) => {
    setItems((curr) =>
      curr
        .map((c) => (c.id === id ? { ...c, quantity: Math.max(0, quantity) } : c))
        .filter((c) => c.quantity > 0),
    )
  }

  const remove: CartContextValue["remove"] = (id) => {
    setItems((curr) => curr.filter((c) => c.id !== id))
  }

  const clear = () => setItems([])

  const count = items.reduce((s, i) => s + i.quantity, 0)
  const subtotal = items.reduce((s, i) => s + i.quantity * Number(i.price), 0)

  return (
    <CartContext.Provider value={{ storeSlug, items, add, update, remove, clear, count, subtotal }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error("useCart must be used within CartProvider")
  return ctx
}

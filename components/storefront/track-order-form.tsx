"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function TrackOrderForm({ slug }: { slug: string }) {
  const router = useRouter()
  const [orderNumber, setOrderNumber] = useState("")
  const [email, setEmail] = useState("")

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = orderNumber.trim().toUpperCase()
    if (!trimmed) return
    router.push(`/s/${slug}/orders/${encodeURIComponent(trimmed)}?email=${encodeURIComponent(email)}`)
  }

  return (
    <Card>
      <CardContent className="p-5">
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-1.5">
            <Label htmlFor="order">Order number</Label>
            <Input
              id="order"
              required
              placeholder="ORD-..."
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full">
            Track order
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

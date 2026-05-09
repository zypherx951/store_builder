import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { CartView } from "@/components/storefront/cart-view"

export default async function CartPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()
  const { data: store } = await supabase.from("stores").select("*").eq("slug", slug).maybeSingle()
  if (!store) notFound()

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-4xl">
      <h1 className="text-2xl md:text-3xl font-bold tracking-tight mb-6">Your cart</h1>
      <CartView slug={store.slug} currency={store.currency || "USD"} />
    </div>
  )
}

import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { TrackOrderForm } from "@/components/storefront/track-order-form"

export default async function TrackPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()
  const { data: store } = await supabase.from("stores").select("*").eq("slug", slug).maybeSingle()
  if (!store) notFound()

  return (
    <div className="container mx-auto px-4 py-12 max-w-md">
      <h1 className="text-2xl md:text-3xl font-bold tracking-tight mb-2">Track your order</h1>
      <p className="text-muted-foreground mb-6 text-sm">
        Enter your order number and email to view delivery status.
      </p>
      <TrackOrderForm slug={store.slug} />
    </div>
  )
}

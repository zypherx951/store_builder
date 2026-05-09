import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { CheckoutForm } from "@/components/storefront/checkout-form"

export default async function CheckoutPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()
  const { data: store } = await supabase.from("stores").select("*").eq("slug", slug).maybeSingle()
  if (!store) notFound()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  let profile: any = null
  if (user) {
    const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle()
    profile = data
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-4xl">
      <h1 className="text-2xl md:text-3xl font-bold tracking-tight mb-6">Checkout</h1>
      <CheckoutForm
        store={store}
        user={user ? { id: user.id, email: user.email || "", name: profile?.full_name, phone: profile?.phone } : null}
      />
    </div>
  )
}

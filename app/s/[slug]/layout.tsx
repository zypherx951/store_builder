import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import Link from "next/link"
import { CartProvider } from "@/components/storefront/cart-provider"
import { CartButton } from "@/components/storefront/cart-button"
import { Store as StoreIcon, Search, MapPin, Mail, Phone } from "lucide-react"
import { Button } from "@/components/ui/button"

export default async function StoreLayout({
  params,
  children,
}: {
  params: Promise<{ slug: string }>
  children: React.ReactNode
}) {
  const { slug } = await params
  const supabase = await createClient()
  const { data: store } = await supabase.from("stores").select("*").eq("slug", slug).maybeSingle()

  if (!store) notFound()

  if (!store.active) {
    return (
      <div className="min-h-svh flex items-center justify-center p-6 bg-muted/30">
        <div className="max-w-md text-center space-y-3">
          <StoreIcon className="h-10 w-10 mx-auto text-muted-foreground" />
          <h1 className="text-2xl font-bold">Store is currently closed</h1>
          <p className="text-muted-foreground">{store.name} is not accepting orders right now. Please check back soon.</p>
        </div>
      </div>
    )
  }

  return (
    <CartProvider storeSlug={store.slug}>
      <div className="min-h-svh flex flex-col bg-background">
        <header className="border-b bg-background sticky top-0 z-40">
          <div className="container max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
            <Link href={`/s/${store.slug}`} className="flex items-center gap-2 min-w-0">
              {store.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={store.logo_url || "/placeholder.svg"}
                  alt={store.name}
                  className="h-8 w-8 rounded-md object-cover"
                />
              ) : (
                <div className="h-8 w-8 rounded-md bg-foreground text-background flex items-center justify-center">
                  <StoreIcon className="h-4 w-4" />
                </div>
              )}
              <span className="font-semibold truncate">{store.name}</span>
            </Link>
            <div className="flex items-center gap-1 sm:gap-2">
              <Button asChild variant="ghost" size="sm">
                <Link href={`/s/${store.slug}/track`} className="hidden sm:inline-flex">
                  <Search className="mr-1.5 h-4 w-4" />
                  Track order
                </Link>
              </Button>
              <Button asChild variant="ghost" size="icon" className="sm:hidden">
                <Link href={`/s/${store.slug}/track`}>
                  <Search className="h-4 w-4" />
                </Link>
              </Button>
              <CartButton slug={store.slug} />
            </div>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="border-t mt-12">
          <div className="container max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <StoreIcon className="h-4 w-4" />
                <span className="font-semibold">{store.name}</span>
              </div>
              <p className="text-muted-foreground">{store.description}</p>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold mb-2">Contact</h3>
              {store.contact_email && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="h-3.5 w-3.5" />
                  {store.contact_email}
                </div>
              )}
              {store.contact_phone && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="h-3.5 w-3.5" />
                  {store.contact_phone}
                </div>
              )}
              {store.address && (
                <div className="flex items-start gap-2 text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 mt-0.5" />
                  <span className="whitespace-pre-line">{store.address}</span>
                </div>
              )}
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold mb-2">Help</h3>
              <Link href={`/s/${store.slug}/track`} className="block text-muted-foreground hover:text-foreground">
                Track your order
              </Link>
              <Link href={`/s/${store.slug}`} className="block text-muted-foreground hover:text-foreground">
                Browse products
              </Link>
            </div>
          </div>
          <div className="border-t">
            <div className="container max-w-6xl mx-auto px-4 py-4 text-xs text-muted-foreground flex flex-col sm:flex-row justify-between gap-2">
              <span>
                © {new Date().getFullYear()} {store.name}
              </span>
              <span>
                Powered by{" "}
                <Link href="/" className="hover:text-foreground">
                  Storeful
                </Link>
              </span>
            </div>
          </div>
        </footer>
      </div>
    </CartProvider>
  )
}

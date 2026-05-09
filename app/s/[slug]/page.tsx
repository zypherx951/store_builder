import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Package } from "lucide-react"
import { formatCurrency } from "@/lib/format"
import { ProductFilters } from "@/components/storefront/product-filters"

export default async function StoreHomePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ category?: string; q?: string }>
}) {
  const { slug } = await params
  const sp = await searchParams
  const supabase = await createClient()

  const { data: store } = await supabase.from("stores").select("*").eq("slug", slug).maybeSingle()
  if (!store) notFound()

  const [{ data: categories }, productsResult] = await Promise.all([
    supabase.from("categories").select("*").eq("store_id", store.id).order("name"),
    (() => {
      let q = supabase.from("products").select("*").eq("store_id", store.id).eq("active", true)
      if (sp.category) q = q.eq("category_id", sp.category)
      if (sp.q) q = q.ilike("name", `%${sp.q}%`)
      return q.order("created_at", { ascending: false })
    })(),
  ])
  const products = productsResult.data

  return (
    <div>
      {/* Hero / Banner */}
      <section
        className="border-b"
        style={{
          backgroundImage: store.banner_url ? `url(${store.banner_url})` : undefined,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundColor: store.theme_color || undefined,
        }}
      >
        <div
          className={
            "container max-w-6xl mx-auto px-4 py-12 md:py-20 " +
            (store.banner_url || store.theme_color ? "text-white" : "")
          }
        >
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-balance">{store.name}</h1>
          {store.description && (
            <p className="mt-3 text-lg max-w-2xl opacity-90 text-pretty leading-relaxed">{store.description}</p>
          )}
        </div>
      </section>

      {/* Products */}
      <section className="container max-w-6xl mx-auto px-4 py-8">
        <ProductFilters categories={categories || []} slug={slug} />

        {products && products.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-6">
            {products.map((p: any) => (
              <Link key={p.id} href={`/s/${slug}/products/${p.id}`} className="group">
                <Card className="overflow-hidden border-border/60 transition-shadow hover:shadow-md">
                  <div className="aspect-square bg-muted relative overflow-hidden">
                    {p.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={p.image_url || "/placeholder.svg"}
                        alt={p.name}
                        className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                        <Package className="h-10 w-10" />
                      </div>
                    )}
                    {p.compare_at_price && Number(p.compare_at_price) > Number(p.price) && (
                      <Badge className="absolute top-2 left-2" variant="destructive">
                        Sale
                      </Badge>
                    )}
                    {p.stock <= 0 && (
                      <Badge className="absolute top-2 right-2" variant="secondary">
                        Out of stock
                      </Badge>
                    )}
                  </div>
                  <CardContent className="p-3">
                    <div className="font-medium text-sm line-clamp-1">{p.name}</div>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="font-semibold">{formatCurrency(p.price, store.currency)}</span>
                      {p.compare_at_price && Number(p.compare_at_price) > Number(p.price) && (
                        <span className="text-xs text-muted-foreground line-through">
                          {formatCurrency(p.compare_at_price, store.currency)}
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <Package className="h-12 w-12 mx-auto text-muted-foreground/40 mb-3" />
            <h3 className="font-semibold">No products found</h3>
            <p className="text-sm text-muted-foreground mt-1">
              {sp.q || sp.category ? "Try adjusting your search or filters." : "This store hasn't added any products yet."}
            </p>
          </div>
        )}
      </section>
    </div>
  )
}

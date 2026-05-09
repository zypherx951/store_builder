import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft, Package, Truck, ShieldCheck } from "lucide-react"
import { formatCurrency } from "@/lib/format"
import { AddToCart } from "@/components/storefront/add-to-cart"

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string; id: string }>
}) {
  const { slug, id } = await params
  const supabase = await createClient()

  const { data: store } = await supabase.from("stores").select("*").eq("slug", slug).maybeSingle()
  if (!store) notFound()

  const { data: product } = await supabase
    .from("products")
    .select("*, category:categories(name)")
    .eq("id", id)
    .eq("store_id", store.id)
    .eq("active", true)
    .maybeSingle()

  if (!product) notFound()

  return (
    <div className="container max-w-6xl mx-auto px-4 py-6 md:py-8">
      <Button asChild variant="ghost" size="sm" className="mb-4 -ml-2">
        <Link href={`/s/${slug}`}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to store
        </Link>
      </Button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        <div className="aspect-square rounded-lg overflow-hidden bg-muted relative">
          {product.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.image_url || "/placeholder.svg"}
              alt={product.name}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
              <Package className="h-16 w-16" />
            </div>
          )}
        </div>

        <div className="space-y-5">
          {product.category && (
            <div className="text-sm text-muted-foreground uppercase tracking-wide">{product.category.name}</div>
          )}
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-balance">{product.name}</h1>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold">{formatCurrency(product.price, store.currency)}</span>
            {product.compare_at_price && Number(product.compare_at_price) > Number(product.price) && (
              <>
                <span className="text-lg text-muted-foreground line-through">
                  {formatCurrency(product.compare_at_price, store.currency)}
                </span>
                <Badge variant="destructive">Sale</Badge>
              </>
            )}
          </div>

          {product.description && (
            <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{product.description}</p>
          )}

          <div className="flex items-center gap-2 text-sm">
            {product.stock > 0 ? (
              <Badge variant="secondary" className="text-xs">
                {product.stock} in stock
              </Badge>
            ) : (
              <Badge variant="destructive">Out of stock</Badge>
            )}
          </div>

          <AddToCart
            product={{
              id: product.id,
              name: product.name,
              price: Number(product.price),
              image_url: product.image_url,
              stock: product.stock,
            }}
            currency={store.currency}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t">
            <div className="flex items-start gap-2 text-sm">
              <Truck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <div>
                <div className="font-medium">Cash on delivery</div>
                <div className="text-xs text-muted-foreground">Pay when you receive</div>
              </div>
            </div>
            <div className="flex items-start gap-2 text-sm">
              <Package className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <div>
                <div className="font-medium">Easy ordering</div>
                <div className="text-xs text-muted-foreground">No account needed</div>
              </div>
            </div>
            <div className="flex items-start gap-2 text-sm">
              <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <div>
                <div className="font-medium">Order tracking</div>
                <div className="text-xs text-muted-foreground">Follow your delivery</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

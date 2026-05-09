import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Package, Plus } from "lucide-react"
import { formatCurrency } from "@/lib/format"
import Image from "next/image"

export default async function ProductsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: store } = await supabase.from("stores").select("*").eq("owner_id", user.id).maybeSingle()
  if (!store) redirect("/dashboard/onboarding")

  const { data: products } = await supabase
    .from("products")
    .select("*, category:categories(name)")
    .eq("store_id", store.id)
    .order("created_at", { ascending: false })

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Products</h1>
          <p className="text-muted-foreground mt-1">{products?.length || 0} products in your store</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/products/new">
            <Plus className="mr-2 h-4 w-4" />
            Add product
          </Link>
        </Button>
      </div>

      {products && products.length > 0 ? (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y">
              {products.map((product: any) => (
                <Link
                  key={product.id}
                  href={`/dashboard/products/${product.id}`}
                  className="flex items-center gap-4 p-4 hover:bg-muted/40 transition-colors"
                >
                  <div className="relative h-14 w-14 rounded-md overflow-hidden bg-muted shrink-0">
                    {product.image_url ? (
                      <Image
                        src={product.image_url || "/placeholder.svg"}
                        alt={product.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-muted-foreground">
                        <Package className="h-5 w-5" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium truncate">{product.name}</span>
                      {!product.active && (
                        <Badge variant="secondary" className="text-xs">
                          Hidden
                        </Badge>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {product.category?.name || "Uncategorized"} · Stock: {product.stock || 0}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-semibold">{formatCurrency(product.price, store.currency)}</div>
                    {product.compare_at_price && Number(product.compare_at_price) > Number(product.price) && (
                      <div className="text-xs text-muted-foreground line-through">
                        {formatCurrency(product.compare_at_price, store.currency)}
                      </div>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-16 text-center">
            <Package className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
            <h3 className="font-semibold">No products yet</h3>
            <p className="text-sm text-muted-foreground mt-1">Add your first product to start selling.</p>
            <Button asChild className="mt-4">
              <Link href="/dashboard/products/new">
                <Plus className="mr-2 h-4 w-4" />
                Add your first product
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

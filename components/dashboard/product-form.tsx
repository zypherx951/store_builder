"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Plus, Trash2 } from "lucide-react"

export function ProductForm({
  storeId,
  categories,
  currency,
  product,
}: {
  storeId: string
  categories: any[]
  currency: string
  product?: any
}) {
  const router = useRouter()
  const isEdit = !!product
  const [loading, setLoading] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const [name, setName] = useState(product?.name || "")
  const [description, setDescription] = useState(product?.description || "")
  const [price, setPrice] = useState(product?.price ?? "")
  const [comparePrice, setComparePrice] = useState(product?.compare_at_price ?? "")
  const [stock, setStock] = useState(product?.stock ?? 0)
  const [imageUrl, setImageUrl] = useState(product?.image_url || "")
  const [active, setActive] = useState(product?.active ?? true)
  const [categoryId, setCategoryId] = useState<string>(product?.category_id || "none")
  const [newCategory, setNewCategory] = useState("")
  const [showNewCat, setShowNewCat] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const supabase = createClient()

      let finalCategoryId: string | null = categoryId === "none" ? null : categoryId
      if (showNewCat && newCategory.trim()) {
        const { data: cat, error: catErr } = await supabase
          .from("categories")
          .insert({ store_id: storeId, name: newCategory.trim() })
          .select()
          .single()
        if (catErr) throw catErr
        finalCategoryId = cat.id
      }

      const payload = {
        store_id: storeId,
        category_id: finalCategoryId,
        name,
        description,
        price: Number(price),
        compare_at_price: comparePrice ? Number(comparePrice) : null,
        stock: Number(stock),
        image_url: imageUrl || null,
        active,
      }

      if (isEdit) {
        const { error } = await supabase.from("products").update(payload).eq("id", product.id)
        if (error) throw error
        toast.success("Product updated")
      } else {
        const { error } = await supabase.from("products").insert(payload)
        if (error) throw error
        toast.success("Product created")
      }
      router.push("/dashboard/products")
      router.refresh()
    } catch (err: any) {
      toast.error(err.message || "Failed to save")
    } finally {
      setLoading(false)
    }
  }

  const remove = async () => {
    if (!product || !confirm("Delete this product? This cannot be undone.")) return
    setDeleting(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.from("products").delete().eq("id", product.id)
      if (error) throw error
      toast.success("Product deleted")
      router.push("/dashboard/products")
      router.refresh()
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div className="grid gap-2">
        <Label htmlFor="name">Product name</Label>
        <Input id="name" value={name} required onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="image">Image URL</Label>
        <Input
          id="image"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://..."
        />
        {imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl || "/placeholder.svg"}
            alt="Preview"
            className="mt-2 h-32 w-32 object-cover rounded-md border"
            onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
          />
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="price">Price ({currency})</Label>
          <Input
            id="price"
            type="number"
            step="0.01"
            min="0"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="compare">Compare-at price</Label>
          <Input
            id="compare"
            type="number"
            step="0.01"
            min="0"
            value={comparePrice}
            onChange={(e) => setComparePrice(e.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="stock">Stock quantity</Label>
          <Input
            id="stock"
            type="number"
            min="0"
            value={stock}
            onChange={(e) => setStock(Number(e.target.value))}
          />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="category">Category</Label>
        {!showNewCat ? (
          <div className="flex gap-2">
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger id="category" className="flex-1">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No category</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button type="button" variant="outline" onClick={() => setShowNewCat(true)}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="flex gap-2">
            <Input
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="New category name"
            />
            <Button type="button" variant="outline" onClick={() => setShowNewCat(false)}>
              Cancel
            </Button>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between rounded-md border p-4">
        <div>
          <Label htmlFor="active" className="font-medium">
            Visible in store
          </Label>
          <p className="text-xs text-muted-foreground mt-0.5">Hidden products are saved but not shown.</p>
        </div>
        <Switch id="active" checked={active} onCheckedChange={setActive} />
      </div>
      <div className="flex justify-between gap-2">
        {isEdit && (
          <Button type="button" variant="destructive" onClick={remove} disabled={deleting}>
            <Trash2 className="mr-2 h-4 w-4" />
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        )}
        <div className="flex gap-2 ml-auto">
          <Button type="submit" disabled={loading}>
            {loading ? "Saving..." : isEdit ? "Save changes" : "Create product"}
          </Button>
        </div>
      </div>
    </form>
  )
}

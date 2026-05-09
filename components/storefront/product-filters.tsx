"use client"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useRouter, useSearchParams } from "next/navigation"
import { Search, X } from "lucide-react"
import { useState, useEffect } from "react"

export function ProductFilters({
  categories,
  slug,
}: {
  categories: any[]
  slug: string
}) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [query, setQuery] = useState(searchParams.get("q") || "")
  const activeCategory = searchParams.get("category") || ""

  useEffect(() => {
    setQuery(searchParams.get("q") || "")
  }, [searchParams])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams(searchParams.toString())
    if (query) params.set("q", query)
    else params.delete("q")
    router.push(`/s/${slug}?${params.toString()}`)
  }

  const setCategory = (id: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (id) params.set("category", id)
    else params.delete("category")
    router.push(`/s/${slug}?${params.toString()}`)
  }

  return (
    <div className="space-y-3">
      <form onSubmit={submit} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products..."
            className="pl-9"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("")
                const params = new URLSearchParams(searchParams.toString())
                params.delete("q")
                router.push(`/s/${slug}?${params.toString()}`)
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <Button type="submit">Search</Button>
      </form>

      {categories.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          <Button
            size="sm"
            variant={!activeCategory ? "default" : "outline"}
            onClick={() => setCategory("")}
          >
            All
          </Button>
          {categories.map((c) => (
            <Button
              key={c.id}
              size="sm"
              variant={activeCategory === c.id ? "default" : "outline"}
              onClick={() => setCategory(c.id)}
            >
              {c.name}
            </Button>
          ))}
        </div>
      )}
    </div>
  )
}

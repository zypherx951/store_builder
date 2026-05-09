"use client"

import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

export function BootstrapButton() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const claim = async () => {
    setLoading(true)
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("Not signed in")

      // Double-check that no admin exists
      const { count } = await supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("role", "admin")

      if (count && count > 0) {
        toast.error("An admin already exists.")
        router.push("/dashboard")
        return
      }

      const { error } = await supabase.from("profiles").update({ role: "admin" }).eq("id", user.id)
      if (error) throw error
      toast.success("You are now the platform admin.")
      router.push("/admin")
      router.refresh()
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button onClick={claim} disabled={loading} className="w-full">
      {loading ? "Claiming..." : "Claim admin role"}
    </Button>
  )
}

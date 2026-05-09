import { createClient } from "@/lib/supabase/server"
import { WalletsManager } from "@/components/admin/wallets-manager"
import { BanksManager } from "@/components/admin/banks-manager"

export const dynamic = "force-dynamic"

export default async function AdminPaymentMethodsPage() {
  const supabase = await createClient()
  const [{ data: wallets }, { data: banks }] = await Promise.all([
    supabase.from("crypto_wallets").select("*").order("created_at", { ascending: false }),
    supabase.from("bank_accounts").select("*").order("created_at", { ascending: false }),
  ])

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Payment Methods</h1>
        <p className="text-sm text-muted-foreground">
          Manage the wallet addresses and bank accounts users will pay subscriptions to.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Crypto wallets</h2>
        <WalletsManager wallets={wallets ?? []} />
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Bank accounts</h2>
        <BanksManager banks={banks ?? []} />
      </section>
    </div>
  )
}

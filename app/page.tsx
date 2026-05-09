import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Store,
  Package,
  Truck,
  Users,
  ShoppingBag,
  CreditCard,
  Check,
  ArrowRight,
  BarChart3,
  Globe,
} from "lucide-react"
import Link from "next/link"
import { formatCurrency } from "@/lib/format"

export default async function LandingPage() {
  const supabase = await createClient()
  const { data: plans } = await supabase.from("plans").select("*").eq("active", true).order("price")

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/60 bg-background/80 backdrop-blur sticky top-0 z-40">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-6xl">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
              <Store className="h-4 w-4" />
            </div>
            <span className="font-semibold text-lg tracking-tight">Storeful</span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm">
            <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors">
              Features
            </a>
            <a href="#pricing" className="text-muted-foreground hover:text-foreground transition-colors">
              Pricing
            </a>
            <a href="#how" className="text-muted-foreground hover:text-foreground transition-colors">
              How it works
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link href="/auth/login">Sign in</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/auth/sign-up">Get started</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="container mx-auto px-4 max-w-6xl py-20 md:py-28">
        <div className="flex flex-col items-center text-center gap-6 max-w-3xl mx-auto">
          <Badge variant="secondary" className="rounded-full px-4 py-1">
            Cash on delivery checkout included
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-balance">
            Launch your online store in minutes
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground text-pretty max-w-2xl leading-relaxed">
            The simplest way to sell online. Create your store, add products, share your link, and start receiving
            orders — with cash on delivery built in.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 mt-2">
            <Button asChild size="lg">
              <Link href="/auth/sign-up">
                Start your store
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href="#pricing">View pricing</a>
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">No credit card required to sign up</p>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="container mx-auto px-4 max-w-6xl py-16 md:py-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Everything you need to sell</h2>
          <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
            A complete toolkit for running a small online business — without the bloat.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              icon: Store,
              title: "Custom storefront",
              desc: "Get a clean, mobile-friendly store at your own link. Share it anywhere.",
            },
            {
              icon: Package,
              title: "Product management",
              desc: "Add unlimited categories, manage stock, set sale prices and product images.",
            },
            {
              icon: ShoppingBag,
              title: "Order management",
              desc: "View, confirm, ship and complete orders from one simple dashboard.",
            },
            {
              icon: Truck,
              title: "Delivery tracking",
              desc: "Update tracking info and customers can follow their order in real time.",
            },
            {
              icon: Users,
              title: "Customer accounts",
              desc: "Customers can create accounts, view their orders and reorder easily.",
            },
            {
              icon: CreditCard,
              title: "Cash on delivery",
              desc: "No payment setup needed. Customers pay you when they receive their order.",
            },
          ].map((f) => (
            <Card key={f.title} className="border-border/60">
              <CardHeader>
                <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-2">
                  <f.icon className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">{f.title}</CardTitle>
                <CardDescription>{f.desc}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="bg-muted/40 border-y border-border/60">
        <div className="container mx-auto px-4 max-w-6xl py-16 md:py-24">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">From signup to first order</h2>
            <p className="text-muted-foreground mt-3 max-w-xl mx-auto">Get up and running in three simple steps.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                num: "01",
                title: "Sign up & subscribe",
                desc: "Create your account and pick a plan that fits your business. Subscriptions are activated by our team after payment.",
              },
              {
                num: "02",
                title: "Create your store",
                desc: "Set up your storefront, add categories, upload products and customize your branding.",
              },
              {
                num: "03",
                title: "Share & sell",
                desc: "Share your store link with customers. Manage orders, update delivery info and grow your business.",
              },
            ].map((s) => (
              <Card key={s.num} className="border-border/60">
                <CardHeader>
                  <div className="text-4xl font-bold text-primary/30">{s.num}</div>
                  <CardTitle className="text-xl">{s.title}</CardTitle>
                  <CardDescription className="leading-relaxed">{s.desc}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="container mx-auto px-4 max-w-6xl py-16 md:py-24">
        <div className="text-center mb-12">
          <Badge variant="secondary" className="rounded-full mb-3">
            Pricing
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Simple plans for every stage</h2>
          <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
            Pick the plan that fits. Upgrade or downgrade anytime.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {plans?.map((plan, idx) => {
            const features = (plan.features as string[]) || []
            const isFeatured = idx === 1
            return (
              <Card
                key={plan.id}
                className={isFeatured ? "border-primary shadow-lg relative" : "border-border/60"}
              >
                {isFeatured && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">Most popular</Badge>
                )}
                <CardHeader>
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                  <div className="mt-4">
                    <span className="text-4xl font-bold">{formatCurrency(plan.price)}</span>
                    <span className="text-muted-foreground"> / month</span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button asChild className="w-full" variant={isFeatured ? "default" : "outline"}>
                    <Link href="/auth/sign-up">Get started</Link>
                  </Button>
                  <ul className="space-y-2 pt-2">
                    {features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm">
                        <Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 max-w-4xl py-16 md:py-24">
        <Card className="border-border/60 bg-primary text-primary-foreground">
          <CardContent className="p-10 md:p-14 flex flex-col items-center text-center gap-4">
            <BarChart3 className="h-10 w-10" />
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-balance">
              Ready to grow your business online?
            </h2>
            <p className="text-primary-foreground/80 max-w-lg leading-relaxed">
              Join business owners using Storeful to launch their stores and reach more customers.
            </p>
            <Button asChild size="lg" variant="secondary" className="mt-2">
              <Link href="/auth/sign-up">
                Create your store
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/60">
        <div className="container mx-auto px-4 max-w-6xl py-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-md bg-primary text-primary-foreground flex items-center justify-center">
              <Store className="h-4 w-4" />
            </div>
            <span className="font-semibold">Storeful</span>
            <span className="text-muted-foreground text-sm">© {new Date().getFullYear()}</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link href="/auth/login">Sign in</Link>
            <Link href="/auth/sign-up">Sign up</Link>
            <a href="#pricing">Pricing</a>
            <span className="flex items-center gap-1">
              <Globe className="h-3.5 w-3.5" /> Global
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}

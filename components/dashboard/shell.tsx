"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  Store,
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Settings,
  CreditCard,
  ExternalLink,
  LogOut,
  Menu,
  Shield,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetHeader } from "@/components/ui/sheet"
import { useState } from "react"
import { Badge } from "@/components/ui/badge"

type Props = {
  user: { email: string; name: string }
  role: string
  store: any
  subscription: any
  children: React.ReactNode
}

export function DashboardShell({ user, role, store, subscription, children }: Props) {
  const [open, setOpen] = useState(false)
  const initials = (user.name || user.email).slice(0, 2).toUpperCase()

  const navItems = [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/products", label: "Products", icon: Package },
    { href: "/dashboard/orders", label: "Orders", icon: ShoppingBag },
    { href: "/dashboard/customers", label: "Customers", icon: Users },
    { href: "/dashboard/store", label: "Store settings", icon: Settings },
    { href: "/dashboard/subscription", label: "Subscription", icon: CreditCard },
  ]

  const subStatus = subscription?.status

  return (
    <div className="min-h-svh bg-muted/30">
      <header className="border-b bg-background sticky top-0 z-40">
        <div className="flex items-center justify-between h-14 px-4 md:px-6">
          <div className="flex items-center gap-3">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-72">
                <SheetHeader className="p-4 border-b">
                  <SheetTitle className="flex items-center gap-2">
                    <Store className="h-5 w-5" />
                    Storeful
                  </SheetTitle>
                </SheetHeader>
                <SidebarNav
                  items={navItems}
                  role={role}
                  store={store}
                  onNavigate={() => setOpen(false)}
                />
              </SheetContent>
            </Sheet>
            <Link href="/dashboard" className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
                <Store className="h-4 w-4" />
              </div>
              <span className="font-semibold hidden sm:inline">Storeful</span>
            </Link>
            {subStatus && (
              <Badge
                variant={subStatus === "active" ? "default" : "secondary"}
                className="hidden sm:inline-flex capitalize"
              >
                {subStatus}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2">
            {store && (
              <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex bg-transparent">
                <Link href={`/s/${store.slug}`} target="_blank">
                  View store <ExternalLink className="ml-1.5 h-3 w-3" />
                </Link>
              </Button>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="text-xs bg-primary/10 text-primary">{initials}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col">
                    <span className="font-medium">{user.name}</span>
                    <span className="text-xs text-muted-foreground font-normal">{user.email}</span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {role === "admin" && (
                  <DropdownMenuItem asChild>
                    <Link href="/admin">
                      <Shield className="mr-2 h-4 w-4" />
                      Admin panel
                    </Link>
                  </DropdownMenuItem>
                )}
                {store && (
                  <DropdownMenuItem asChild>
                    <Link href={`/s/${store.slug}`} target="_blank">
                      <ExternalLink className="mr-2 h-4 w-4" />
                      View store
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <a href="/auth/logout">
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign out
                  </a>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <div className="flex">
        <aside className="hidden md:flex w-60 lg:w-64 shrink-0 border-r bg-background min-h-[calc(100svh-3.5rem)] sticky top-14">
          <SidebarNav items={navItems} role={role} store={store} />
        </aside>
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  )
}

function SidebarNav({
  items,
  role,
  store,
  onNavigate,
}: {
  items: { href: string; label: string; icon: any }[]
  role: string
  store: any
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  return (
    <nav className="flex flex-col w-full p-3 gap-1">
      {items.map((item) => {
        const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href))
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors",
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground hover:bg-muted",
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        )
      })}
      {role === "admin" && (
        <>
          <div className="text-xs font-medium text-muted-foreground px-3 mt-4 mb-1">Admin</div>
          <Link
            href="/admin"
            onClick={onNavigate}
            className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <Shield className="h-4 w-4" />
            Admin panel
          </Link>
        </>
      )}
      {store && (
        <Link
          href={`/s/${store.slug}`}
          target="_blank"
          onClick={onNavigate}
          className="flex items-center gap-3 px-3 py-2 mt-2 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          <ExternalLink className="h-4 w-4" />
          Public storefront
        </Link>
      )}
    </nav>
  )
}

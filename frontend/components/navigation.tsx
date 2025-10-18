"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BarChart3, ClipboardList, Package, PersonStanding } from "lucide-react"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/", label: "Métricas", icon: BarChart3 },
  { href: "/pedidos", label: "Pedidos", icon: ClipboardList },
  { href: "/stock", label: "Stock", icon: Package },
  { href: "/clients", label: "Clientes", icon: PersonStanding },
]

export function Navigation() {
  const pathname = usePathname()

  return (
    <nav className="border-b border-rose-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-rose-400 to-pink-400 flex items-center justify-center">
              <span className="text-white text-xl font-bold">🎂</span>
            </div>
            <h1 className="text-xl font-semibold text-rose-900">Minitortas - Luly Di Nella</h1>
          </div>

          <div className="flex gap-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg transition-all",
                    isActive ? "bg-rose-100 text-rose-700 font-medium" : "text-rose-600 hover:bg-rose-50",
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{item.label}</span>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </nav>
  )
}

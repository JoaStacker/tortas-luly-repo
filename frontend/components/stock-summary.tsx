import { Card, CardContent } from "@/components/ui/card"
import type { Stock } from "@/lib/types"
import { formatCurrency } from "@/lib/utils-cake"
import { Package, TrendingDown, DollarSign } from "lucide-react"

interface StockSummaryProps {
  stock: Stock[]
}

export function StockSummary({ stock }: StockSummaryProps) {
  const totalUnits = stock.reduce((sum, s) => sum + s.quantity, 0)
  const lowStockItems = stock.filter((s) => s.quantity <= s.minStock).length
  const totalValue = stock.reduce((sum, s) => sum + s.quantity * s.price, 0)

  const summaryItems = [
    {
      label: "Total de Unidades",
      value: totalUnits,
      icon: Package,
      color: "from-rose-400 to-pink-400",
    },
    {
      label: "Productos con Stock Bajo",
      value: lowStockItems,
      icon: TrendingDown,
      color: "from-amber-400 to-orange-400",
    },
    {
      label: "Valor Total del Inventario",
      value: formatCurrency(totalValue),
      icon: DollarSign,
      color: "from-purple-400 to-pink-400",
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      {summaryItems.map((item) => {
        const Icon = item.icon
        return (
          <Card key={item.label} className="border-rose-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-rose-600 mb-1">{item.label}</p>
                  <p className="text-2xl font-bold text-rose-900">{item.value}</p>
                </div>
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center`}
                >
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

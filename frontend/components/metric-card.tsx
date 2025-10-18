import { Card, CardContent } from "@/components/ui/card"
import type { LucideIcon } from "lucide-react"

interface MetricCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  trend?: string
  color?: "rose" | "pink" | "purple" | "amber"
}

export function MetricCard({ title, value, icon: Icon, trend, color = "rose" }: MetricCardProps) {
  const colorClasses = {
    rose: "from-rose-400 to-pink-400",
    pink: "from-pink-400 to-rose-300",
    purple: "from-purple-400 to-pink-400",
    amber: "from-amber-400 to-rose-400",
  }

  return (
    <Card className="border-rose-200 hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-rose-600 mb-1">{title}</p>
            <p className="text-3xl font-bold text-rose-900">{value}</p>
            {trend && <p className="text-xs text-rose-500 mt-2">{trend}</p>}
          </div>
          <div
            className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colorClasses[color]} flex items-center justify-center`}
          >
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

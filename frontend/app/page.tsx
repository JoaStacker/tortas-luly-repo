"use client"

import { useEffect, useState } from "react"
import { MetricCard } from "@/components/metric-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
// Removed localStorage import - using API only
import { formatCurrency, getCakeName } from "@/lib/utils-cake"
import { apiController } from "@/lib/api-controller"
import type { Metrics, CakeType } from "@/lib/types"
import { DollarSign, ShoppingCart, Clock, CheckCircle, AlertTriangle, TrendingUp } from "lucide-react"

export default function MetricsPage() {
  const [metrics, setMetrics] = useState<Metrics | null>(null)
  const [cakeStats, setCakeStats] = useState<Record<CakeType, number>>({
    "con-nueces": 0,
    "sin-nueces": 0
  })

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        // Fetch metrics from API
        const metricsData = await apiController.getMetrics()
        setMetrics(metricsData)

        // Fetch orders for cake stats calculation
        const orders = await apiController.getOrders()
        
        // Calcular torta más vendida
        const cakeCounts: Record<CakeType, number> = {
          "con-nueces": 0,
          "sin-nueces": 0
        }

        orders.forEach((order) => {
          if (order.cakeType in cakeCounts) {
            cakeCounts[order.cakeType] += order.quantity
          }
        })

        setCakeStats(cakeCounts)
      } catch (error) {
        console.error('Error fetching metrics:', error)
        // Set default values if API fails
        setMetrics({
          totalOrders: 0,
          totalRevenue: 0,
          pendingOrders: 0,
          completedOrders: 0,
          lowStock: 0,
          topSellingCake: 'con-nueces',
        })
        setCakeStats({
          "con-nueces": 0,
          "sin-nueces": 0
        })
      }
    }

    fetchMetrics()
  }, [])

  if (!metrics) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-rose-400">Cargando métricas...</div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-rose-900 mb-2">Panel de Métricas</h2>
        <p className="text-rose-600">Resumen general del mejor emprendimiento de repostería de Tucumán</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <MetricCard
          title="Ingresos Totales"
          value={formatCurrency(metrics.totalRevenue)}
          icon={DollarSign}
          color="rose"
          trend="De pedidos completados"
        />
        <MetricCard
          title="Total de Pedidos"
          value={metrics.totalOrders}
          icon={ShoppingCart}
          color="pink"
          trend="Todos los estados"
        />
        <MetricCard
          title="Pedidos Pendientes"
          value={metrics.pendingOrders}
          icon={Clock}
          color="amber"
          trend="Requieren atención"
        />
        <MetricCard
          title="Pedidos Completados"
          value={metrics.completedOrders}
          icon={CheckCircle}
          color="purple"
          trend="Entregados exitosamente"
        />
        <MetricCard
          title="Stock Bajo"
          value={metrics.lowStock}
          icon={AlertTriangle}
          color="amber"
          trend="Productos por reponer"
        />
        <MetricCard
          title="Más Vendida"
          value={getCakeName(metrics.topSellingCake)}
          icon={TrendingUp}
          color="rose"
          trend="Producto estrella"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-rose-200">
          <CardHeader>
            <CardTitle className="text-rose-900">Ventas por Tipo de Torta</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {(Object.keys(cakeStats) as CakeType[]).map((type) => {
                const total = Object.values(cakeStats).reduce((a, b) => a + b, 0)
                const percentage = total > 0 ? (cakeStats[type] / total) * 100 : 0

                return (
                  <div key={type}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-rose-700">{getCakeName(type)}</span>
                      <span className="text-sm text-rose-600">
                        {cakeStats[type]} unidades ({percentage.toFixed(0)}%)
                      </span>
                    </div>
                    <div className="w-full bg-rose-100 rounded-full h-2.5">
                      <div
                        className="bg-gradient-to-r from-rose-400 to-pink-400 h-2.5 rounded-full transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        <Card className="border-rose-200">
          <CardHeader>
            <CardTitle className="text-rose-900">Estado de Pedidos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { status: "pendiente", label: "Pendientes", color: "from-amber-400 to-orange-400" },
                { status: "en-proceso", label: "En Proceso", color: "from-blue-400 to-cyan-400" },
                { status: "completado", label: "Completados", color: "from-green-400 to-emerald-400" },
                { status: "cancelado", label: "Cancelados", color: "from-red-400 to-rose-400" },
              ].map(({ status, label, color }) => {
                // Use metrics data for order status counts
                const count = status === "pendiente" ? metrics.pendingOrders :
                             status === "completado" ? metrics.completedOrders :
                             status === "en-proceso" ? (metrics.totalOrders - metrics.pendingOrders - metrics.completedOrders) :
                             0 // cancelled orders
                const percentage = metrics.totalOrders > 0 ? (count / metrics.totalOrders) * 100 : 0

                return (
                  <div key={status}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-rose-700">{label}</span>
                      <span className="text-sm text-rose-600">
                        {count} pedidos ({percentage.toFixed(0)}%)
                      </span>
                    </div>
                    <div className="w-full bg-rose-100 rounded-full h-2.5">
                      <div
                        className={`bg-gradient-to-r ${color} h-2.5 rounded-full transition-all`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

"use client"

import { useEffect, useState } from "react"
import { StockCard } from "@/components/stock-card"
import { StockSummary } from "@/components/stock-summary"
import { apiController } from "@/lib/api-controller"
import type { Stock } from "@/lib/types"

export default function StockPage() {
  const [stock, setStock] = useState<Stock[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStock = async () => {
      try {
        const stockData = await apiController.getStock()
        setStock(stockData)
      } catch (error) {
        console.error('Error fetching stock:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchStock()
  }, [])

  const handleStockUpdate = async (cakeType: Stock["cakeType"], newQuantity: number) => {
    try {
      await apiController.updateStock(cakeType, newQuantity)
      const updatedStock = stock.map((s) => (s.cakeType === cakeType ? { ...s, quantity: newQuantity } : s))
      setStock(updatedStock)
    } catch (error) {
      console.error('Error updating stock:', error)
      alert('Error al actualizar el stock')
    }
  }

  const handlePriceUpdate = async (cakeType: Stock["cakeType"], newPrice: number) => {
    try {
      // Note: The current API doesn't support price updates, so we'll update locally
      // You might want to add a price update endpoint to the Flask backend
      const updatedStock = stock.map((s) => (s.cakeType === cakeType ? { ...s, price: newPrice } : s))
      setStock(updatedStock)
      console.warn('Price update not persisted to database - consider adding price update endpoint')
    } catch (error) {
      console.error('Error updating price:', error)
      alert('Error al actualizar el precio')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-rose-400">Cargando inventario...</div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-rose-900 mb-2">Control de Stock</h2>
        <p className="text-rose-600">Administra el inventario de tus productos</p>
      </div>

      <StockSummary stock={stock} />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stock.map((item) => (
          <StockCard key={item.cakeType} stock={item} onUpdate={handleStockUpdate} onPriceUpdate={handlePriceUpdate} />
        ))}
      </div>
    </div>
  )
}

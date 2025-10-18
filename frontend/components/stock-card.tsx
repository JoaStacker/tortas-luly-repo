"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { getCakeName, formatCurrency } from "@/lib/utils-cake"
import type { Stock } from "@/lib/types"
import { Plus, Minus, AlertTriangle, Package } from "lucide-react"

interface StockCardProps {
  stock: Stock
  onUpdate: (cakeType: Stock["cakeType"], newQuantity: number) => void
  onPriceUpdate: (cakeType: Stock["cakeType"], newPrice: number) => void
}

export function StockCard({ stock, onUpdate, onPriceUpdate }: StockCardProps) {
  const [isEditingPrice, setIsEditingPrice] = useState(false)
  const [newPrice, setNewPrice] = useState(stock.price.toString())
  const [addAmount, setAddAmount] = useState("1")

  const isLowStock = stock.quantity <= stock.minStock
  const stockPercentage = (stock.quantity / (stock.minStock * 3)) * 100

  const handlePriceUpdate = () => {
    const price = Number.parseFloat(newPrice)
    if (price > 0) {
      onPriceUpdate(stock.cakeType, price)
      setIsEditingPrice(false)
    }
  }

  const handleAddStock = () => {
    const amount = Number.parseInt(addAmount)
    if (amount > 0) {
      onUpdate(stock.cakeType, stock.quantity + amount)
      setAddAmount("1")
    }
  }

  const handleRemoveStock = () => {
    const amount = Number.parseInt(addAmount)
    if (amount > 0 && stock.quantity >= amount) {
      onUpdate(stock.cakeType, stock.quantity - amount)
      setAddAmount("1")
    }
  }

  return (
    <Card className={`border-2 transition-all ${isLowStock ? "border-amber-300 bg-amber-50/50" : "border-rose-200"}`}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-xl font-bold text-rose-900 mb-1">{getCakeName(stock.cakeType)}</h3>
            {isEditingPrice ? (
              <div className="flex items-center gap-2 mt-2">
                <Input
                  type="number"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  className="w-32 h-8 border-rose-200"
                  step="0.01"
                />
                <Button size="sm" onClick={handlePriceUpdate} className="h-8 bg-rose-500 hover:bg-rose-600">
                  Guardar
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setIsEditingPrice(false)
                    setNewPrice(stock.price.toString())
                  }}
                  className="h-8"
                >
                  Cancelar
                </Button>
              </div>
            ) : (
              <button
                onClick={() => setIsEditingPrice(true)}
                className="text-sm text-rose-600 hover:text-rose-700 hover:underline"
              >
                {formatCurrency(stock.price)} por unidad
              </button>
            )}
          </div>
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-rose-400 to-pink-400 flex items-center justify-center">
            <Package className="w-7 h-7 text-white" />
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-rose-700">Stock Actual</span>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-rose-900">{stock.quantity}</span>
                {isLowStock && (
                  <Badge className="bg-amber-100 text-amber-700 border-amber-300" variant="outline">
                    <AlertTriangle className="w-3 h-3 mr-1" />
                    Bajo
                  </Badge>
                )}
              </div>
            </div>
            <div className="w-full bg-rose-100 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all ${
                  isLowStock
                    ? "bg-gradient-to-r from-amber-400 to-orange-400"
                    : "bg-gradient-to-r from-rose-400 to-pink-400"
                }`}
                style={{ width: `${Math.min(stockPercentage, 100)}%` }}
              />
            </div>
            <p className="text-xs text-rose-500 mt-1">Stock mínimo: {stock.minStock} unidades</p>
          </div>

          <div className="border-t border-rose-200 pt-4">
            <p className="text-sm font-medium text-rose-700 mb-3">Ajustar Inventario</p>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                min="1"
                value={addAmount}
                onChange={(e) => setAddAmount(e.target.value)}
                className="w-20 border-rose-200"
              />
              <Button onClick={handleAddStock} size="sm" className="flex-1 bg-green-500 hover:bg-green-600 text-white">
                <Plus className="w-4 h-4 mr-1" />
                Agregar
              </Button>
              <Button
                onClick={handleRemoveStock}
                size="sm"
                variant="outline"
                className="flex-1 border-rose-300 text-rose-700 hover:bg-rose-50 bg-transparent"
              >
                <Minus className="w-4 h-4 mr-1" />
                Quitar
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

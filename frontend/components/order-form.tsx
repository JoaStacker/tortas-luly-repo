"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { apiController } from "@/lib/api-controller"
import { getCakeName, formatCurrency } from "@/lib/utils-cake"
import type { CakeType, Order, Stock } from "@/lib/types"
import { Plus } from "lucide-react"

interface OrderFormProps {
  onOrderCreated: (order: Omit<Order, 'id'>) => void
}

export function OrderForm({ onOrderCreated }: OrderFormProps) {
  const [customerName, setCustomerName] = useState("")
  const [cakeType, setCakeType] = useState<CakeType | "">("")
  const [quantity, setQuantity] = useState("1")
  const [deliveryDate, setDeliveryDate] = useState("")
  const [notes, setNotes] = useState("")
  const [stock, setStock] = useState<Stock[]>([])
  const [clientId, setClientId] = useState<number>()
  const [clientsList, setClientsList] = useState<{ label: string, value: string }[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStock = async () => {
      try {
        const stockData = await apiController.getStock()
        const clientSelectorData = await apiController.getClientsSelector()
        console.log(clientSelectorData)
        
        setStock(stockData)
        setClientsList(clientSelectorData)
      } catch (error) {
        console.error('Error fetching stock:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchStock()
  }, [])

  const selectedStock = stock.find((s) => s.cakeType === cakeType)
  const totalPrice = selectedStock ? selectedStock.price * Number.parseInt(quantity || "0") : 0

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!customerName || !cakeType || !deliveryDate) {
      alert("Por favor completa todos los campos requeridos")
      return
    }

    const qty = Number.parseInt(quantity)
    if (qty <= 0) {
      alert("La cantidad debe ser mayor a 0")
      return
    }

    // Verificar stock disponible
    if (selectedStock && selectedStock.quantity < qty) {
      alert(`Stock insuficiente. Solo hay ${selectedStock.quantity} unidades disponibles.`)
      return
    }

    const newOrder: Omit<Order, 'id'> = {
      customerName,
      cakeType: cakeType as CakeType,
      quantity: qty,
      totalPrice,
      status: "pendiente",
      orderDate: new Date().toISOString().split("T")[0],
      deliveryDate,
      notes: notes || undefined,
    }

    // Update stock locally (the backend will handle the actual stock update)
    if (selectedStock) {
      const updatedStock = stock.map((s) => (s.cakeType === cakeType ? { ...s, quantity: s.quantity - qty } : s))
      setStock(updatedStock)
    }

    onOrderCreated(newOrder)

    // Limpiar formulario
    setCustomerName("")
    setCakeType("")
    setQuantity("1")
    setDeliveryDate("")
    setNotes("")
  }

  if (loading) {
    return (
      <Card className="border-rose-200">
        <CardContent className="p-6">
          <div className="text-rose-400">Cargando stock...</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-rose-200">
      <CardHeader>
        <CardTitle className="text-rose-900 flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Nuevo Pedido
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="customerName" className="text-rose-700">
              Nombre del Cliente *
            </Label>
            <Input
              id="customerName"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Ej: María González"
              className="border-rose-200 focus:border-rose-400 focus:ring-rose-400"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cakeType" className="text-rose-700">
                Tipo de Torta *
              </Label>
              <Select value={cakeType} onValueChange={(value) => setCakeType(value as CakeType)}>
                <SelectTrigger className="border-rose-200 focus:border-rose-400 focus:ring-rose-400">
                  <SelectValue placeholder="Selecciona una torta" />
                </SelectTrigger>
                <SelectContent>
                  {stock.map((s) => (
                    <SelectItem key={s.cakeType} value={s.cakeType}>
                      {getCakeName(s.cakeType)} - {formatCurrency(s.price)} (Stock: {s.quantity})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="quantity" className="text-rose-700">
                Cantidad *
              </Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="border-rose-200 focus:border-rose-400 focus:ring-rose-400"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="deliveryDate" className="text-rose-700">
              Fecha de Entrega *
            </Label>
            <Input
              id="deliveryDate"
              type="date"
              value={deliveryDate}
              onChange={(e) => setDeliveryDate(e.target.value)}
              className="border-rose-200 focus:border-rose-400 focus:ring-rose-400"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes" className="text-rose-700">
              Notas Adicionales
            </Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ej: Sin azúcar, decoración especial..."
              className="border-rose-200 focus:border-rose-400 focus:ring-rose-400 min-h-20"
            />
          </div>

          {totalPrice > 0 && (
            <div className="bg-rose-50 border border-rose-200 rounded-lg p-4">
              <p className="text-sm text-rose-600 mb-1">Total del Pedido</p>
              <p className="text-2xl font-bold text-rose-900">{formatCurrency(totalPrice)}</p>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="clientSelect" className="text-rose-700">
              Seleccionar Cliente
            </Label>
            <Select
              onValueChange={(val) => setClientId(Number(val))}
              value={clientId ? String(clientId) : ""}
              name="client"
            >
              <SelectTrigger id="clientSelect" className="border-rose-200 focus:border-rose-400 focus:ring-rose-400">
                <SelectValue placeholder="Elige un cliente..." />
              </SelectTrigger>
              <SelectContent>
                {/* Cargar la lista de clientes con formato {label, value} */}
                {clientsList.length === 0 ? (
                  <SelectItem value="" disabled>
                    Cargando clientes...
                  </SelectItem>
                ) : (
                  // Usamos el endpoint getClientsSelector
                  // Hay que cargar los clientes al montar:
                  // Agregamos un useEffect para cargar clientsSelector
                  // Mostramos las opciones aquí
                  (clientsList ?? []).map((client) => (
                    <SelectItem key={client.value} value={client.value}>{client.label}</SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <Button
            type="submit"
            className="w-full bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white"
          >
            Crear Pedido
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

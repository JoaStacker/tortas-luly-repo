"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select"
import { getCakeName, formatCurrency, formatDate } from "@/lib/utils-cake"
import type { Order } from "@/lib/types"
import { Trash2 } from "lucide-react"

interface OrdersTableProps {
  orders: Order[]
  onStatusChange: (orderId: string, newStatus: Order["status"]) => void
  onDelete: (orderId: string) => void
}

const statusColors = {
  pendiente: "bg-amber-100 text-amber-700 border-amber-300",
  "en-proceso": "bg-blue-100 text-blue-700 border-blue-300",
  completado: "bg-green-100 text-green-700 border-green-300",
  cancelado: "bg-red-100 text-red-700 border-red-300",
}

const statusLabels = {
  pendiente: "Pendiente",
  "en-proceso": "En Proceso",
  completado: "Completado",
  cancelado: "Cancelado",
}

export function OrdersTable({ orders, onStatusChange, onDelete }: OrdersTableProps) {
  if (orders.length === 0) {
    return (
      <Card className="border-rose-200">
        <CardContent className="py-12">
          <div className="text-center text-rose-400">
            <p className="text-lg mb-2">No hay pedidos registrados</p>
            <p className="text-sm">Crea tu primer pedido usando el formulario</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-rose-200">
      <CardHeader>
        <CardTitle className="text-rose-900">Lista de Pedidos</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-rose-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-rose-700">Cliente</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-rose-700">Torta</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-rose-700">Cantidad</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-rose-700">Total</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-rose-700">Entrega</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-rose-700">Estado</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-rose-700">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-rose-100 hover:bg-rose-50 transition-colors">
                  <td className="py-3 px-4">
                    <div>
                      <p className="font-medium text-rose-900">{order.customerName}</p>
                      {order.notes && <p className="text-xs text-rose-500 mt-1">{order.notes}</p>}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-rose-700">{getCakeName(order.cakeType)}</td>
                  <td className="py-3 px-4 text-rose-700">{order.quantity}</td>
                  <td className="py-3 px-4 font-semibold text-rose-900">{formatCurrency(order.totalPrice)}</td>
                  <td className="py-3 px-4 text-rose-700 text-sm">{formatDate(order.deliveryDate)}</td>
                  <td className="py-3 px-4">
                    <Select
                      value={order.status}
                      onValueChange={(value) => onStatusChange(order.id, value as Order["status"])}
                    >
                      <SelectTrigger className="w-36 border-rose-200">
                        <Badge className={statusColors[order.status]} variant="outline">
                          {statusLabels[order.status]}
                        </Badge>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pendiente">Pendiente</SelectItem>
                        <SelectItem value="en-proceso">En Proceso</SelectItem>
                        <SelectItem value="completado">Completado</SelectItem>
                        <SelectItem value="cancelado">Cancelado</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="py-3 px-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDelete(order.id)}
                      className="text-rose-600 hover:text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}

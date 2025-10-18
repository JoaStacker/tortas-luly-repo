"use client"

import { useEffect, useState } from "react"
import { OrderForm } from "@/components/order-form"
import { OrdersTable } from "@/components/orders-table"
import { apiController } from "@/lib/api-controller"
import type { Order } from "@/lib/types"

export default function PedidosPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const ordersData = await apiController.getOrders()
        setOrders(ordersData)
      } catch (error) {
        console.error('Error fetching orders:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchOrders()
  }, [])

  const handleOrderCreated = async (newOrder: Omit<Order, 'id'>) => {
    try {
      const createdOrder = await apiController.createOrder(newOrder)
      setOrders([createdOrder, ...orders])
    } catch (error) {
      console.error('Error creating order:', error)
      alert('Error al crear el pedido')
    }
  }

  const handleStatusChange = async (orderId: string, newStatus: Order["status"]) => {
    try {
      await apiController.updateOrder(orderId, { status: newStatus })
      const updatedOrders = orders.map((order) => {
        if (order.id === orderId) {
          return { ...order, status: newStatus }
        }
        return order
      })
      setOrders(updatedOrders)
    } catch (error) {
      console.error('Error updating order status:', error)
      alert('Error al actualizar el estado del pedido')
    }
  }

  const handleDelete = async (orderId: string) => {
    if (!confirm("¿Estás segura de eliminar este pedido?")) return

    try {
      await apiController.deleteOrder(orderId)
      const updatedOrders = orders.filter((order) => order.id !== orderId)
      setOrders(updatedOrders)
    } catch (error) {
      console.error('Error deleting order:', error)
      alert('Error al eliminar el pedido')
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-rose-900 mb-2">Gestión de Pedidos</h2>
        <p className="text-rose-600">Crea y administra los pedidos de tus clientes</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-rose-400">Cargando pedidos...</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-1">
            <OrderForm onOrderCreated={handleOrderCreated} />
          </div>
          <div className="lg:col-span-2">
            <OrdersTable orders={orders} onStatusChange={handleStatusChange} onDelete={handleDelete} />
          </div>
        </div>
      )}
    </div>
  )
}

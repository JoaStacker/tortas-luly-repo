"use client"

import { useEffect, useState } from "react"
import { OrderForm } from "@/components/order-form"
import { OrdersTable } from "@/components/orders-table"
import { apiController } from "@/lib/api-controller"
import type { Client } from "@/lib/types"
import { ClientsTable } from "@/components/clients-table"

export default function PedidosPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const clientsData = await apiController.getClients()
        setClients(clientsData)
      } catch (error) {
        console.error('Error fetching orders:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchOrders()
  }, [])

//   const handleOrderCreated = async (newClient: Omit<Client, 'id'>) => {
//     try {
//       const createdClient = await apiController.createClient(newClient)
//       setClients([createdClient, ...clients])
//     } catch (error) {
//       console.error('Error creating order:', error)
//       alert('Error al crear el pedido')
//     }
//   }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-rose-900 mb-2">Gestión de Clientes</h2>
        <p className="text-rose-600">Crea y administra los clientes</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-rose-400">Cargando pedidos...</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2">
            <ClientsTable clients={clients} />
          </div>
        </div>
      )}
    </div>
  )
}

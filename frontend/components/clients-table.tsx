"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCurrency } from "@/lib/utils-cake"
import type { Client } from "@/lib/types"
import { Trash2 } from "lucide-react"

interface ClientsTableProps {
  clients: Client[]
}

export function ClientsTable({ clients }: ClientsTableProps) {
  if (clients.length === 0) {
    return (
      <Card className="border-rose-200">
        <CardContent className="py-12">
          <div className="text-center text-rose-400">
            <p className="text-lg mb-2">No hay clients registrados</p>
            <p className="text-sm">Crea tu primer cliente usando el formulario</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-rose-200">
      <CardHeader>
        <CardTitle className="text-rose-900">Lista de Clientes</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-rose-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-rose-700">Nombre completo</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-rose-700">Telefono</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-rose-700">Direccion</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-rose-700">Ingresos totales</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => (
                <tr key={client.id} className="border-b border-rose-100 hover:bg-rose-50 transition-colors">
                  <td className="py-3 px-4">
                    <div>
                      <p className="font-medium text-rose-900">{client.fullName}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-rose-700">{client.phoneNumber}</td>
                  <td className="py-3 px-4 text-rose-700">{client.address}</td>
                  <td className="py-3 px-4 font-semibold text-rose-900">{formatCurrency(client.totalIncome)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}

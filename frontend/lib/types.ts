export type CakeType = "con-nueces" | "sin-nueces"

export interface Order {
  id: string
  customerName: string
  cakeType: CakeType
  quantity: number
  totalPrice: number
  status: "pendiente" | "en-proceso" | "completado" | "cancelado"
  orderDate: string
  deliveryDate: string
  notes?: string
}

export interface Stock {
  cakeType: CakeType
  quantity: number
  minStock: number
  price: number
}

export interface Metrics {
  totalOrders: number
  totalRevenue: number
  pendingOrders: number
  completedOrders: number
  lowStock: number
  topSellingCake: CakeType
}

export interface Client {
  id: string
  fullName: string
  phoneNumber: string
  address: string
  totalIncome: number
}
import { type Order, type Stock, type Metrics, type CakeType, Client } from "./types"

// Base URL for API endpoints - Flask backend
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

// HTTP Client class for managing API requests
export class ApiController {
  private baseUrl: string

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl
  }

  // Generic HTTP request method
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`
    
    const defaultOptions: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    }

    const config = { ...defaultOptions, ...options }

    try {
      const response = await fetch(url, config)
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      return data
    } catch (error) {
      console.error(`API request failed for ${endpoint}:`, error)
      throw error
    }
  }

  // GET request helper
  private async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' })
  }

  // POST request helper
  private async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  // PUT request helper
  private async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  // DELETE request helper
  private async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' })
  }

  // Metrics endpoints
  async getMetrics(): Promise<Metrics> {
    return this.get<Metrics>('/metrics')
  }

  // Orders endpoints
  async getOrders(): Promise<Order[]> {
    return this.get<Order[]>('/orders')
  }

  async getOrder(id: string): Promise<Order> {
    return this.get<Order>(`/orders/${id}`)
  }

  async createOrder(order: Omit<Order, 'id'>): Promise<Order> {
    return this.post<Order>('/orders', order)
  }

  async updateOrder(id: string, order: Partial<Order>): Promise<Order> {
    return this.put<Order>(`/orders/${id}`, order)
  }

  async deleteOrder(id: string): Promise<void> {
    return this.delete<void>(`/orders/${id}`)
  }

  // Stock endpoints
  async getStock(): Promise<Stock[]> {
    return this.get<Stock[]>('/stock')
  }

  async updateStock(cakeType: CakeType, quantity: number): Promise<Stock> {
    return this.put<Stock>(`/stock/${cakeType}`, { quantity })
  }

  // Health check
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return this.get<{ status: string; timestamp: string }>('/health')
  }

  // Client endpoints
  async getClients(): Promise<Client[]> {
    return this.get<Client[]>('/clients')
  }

  async getClientsSelector(): Promise<{ label: string, value: string }[]> {
    return this.get<{ label: string, value: string }[]>('/clients_selector')
  }
}

// Export a default instance
export const apiController = new ApiController()

// Export individual methods for convenience
export const {
  getMetrics,
  getOrders,
  getOrder,
  createOrder,
  updateOrder,
  deleteOrder,
  getStock,
  updateStock,
  healthCheck,
  getClients,
  getClientsSelector,
} = apiController

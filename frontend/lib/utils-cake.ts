import type { CakeType } from "./types"

export const getCakeName = (type: CakeType): string => {
  const names: Record<CakeType, string> = {
    "con-nueces": "Torta con Nueces",
    "sin-nueces": "Torta sin Nueces",
  }
  return names[type]
}

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    minimumFractionDigits: 0,
  }).format(amount)
}

export const formatDate = (date: string): string => {
  return new Date(date).toLocaleDateString("es-AR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

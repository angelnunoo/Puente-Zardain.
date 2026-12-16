// Formas que devuelve el backend (solo lo que usa el frontend).
export type Role = 'USER' | 'ADMIN'

export type User = { id: string; email: string; name?: string; phone?: string; role: Role }

export type Product = {
  id: string
  name: string
  description?: string | null
  price: number
  category: string
  image?: string | null
  stock?: number
  active?: boolean
  ingredients?: { id: string; name: string }[]
}

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'DELIVERED' | 'CANCELLED'
export type PaymentMethod = 'CASH' | 'CARD' | 'STRIPE'

export type OrderItem = {
  id?: string
  productId: string
  quantity: number
  price?: number
  customizations?: string | null
  product?: { name: string }
}

export type Order = {
  id: string
  orderNumber?: number
  userId?: string
  status: OrderStatus
  paymentStatus?: string
  paymentMethod?: string
  total: number
  delivery: boolean
  address?: string | null
  createdAt: string
  items?: OrderItem[]
  user?: { id?: string; name?: string; email?: string; phone?: string }
}

export type OrderPreview = {
  items: { productId: string; name: string; price: number; quantity: number; customizations?: string }[]
  subtotal: number
  tax: number
  deliveryFee: number
  discount: number
  total: number
}

export type ScheduleWindow = {
  id: string
  dayOfWeek: number
  shift: number
  openTime: string
  closeTime: string
  active: boolean
  note?: string | null
}

export type SpecialDay = {
  id: string
  date: string
  openTime?: string | null
  closeTime?: string | null
  isClosed: boolean
  note?: string | null
}

export type PublicSchedule = {
  regular: ScheduleWindow[]
  special: SpecialDay[]
  isOpenNow: boolean
  nextOpenTime?: string
  nextCloseTime?: string
}

export type ZardasBalance = { available: number; total: number; pending?: number; expired?: number; league?: string }
export type ZardasEntry = { id: string; amount: number; type: string; reason: string; createdAt: string }

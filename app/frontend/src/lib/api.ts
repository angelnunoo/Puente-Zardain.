import { readSession, writeSession } from './session'
import type {
  Order,
  OrderPreview,
  OrderStatus,
  PaymentMethod,
  Product,
  PublicSchedule,
  ScheduleWindow,
  SpecialDay,
  User,
  ZardasBalance,
  ZardasEntry,
} from './types'

// El backend publica las rutas sin prefijo. Si se usa API_PREFIX, hay que incluirlo en la variable.
export const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001').replace(/\/+$/, '')
export const WS_URL = process.env.NEXT_PUBLIC_WS_URL || API_BASE.replace(/\/api(\/.*)?$/, '')

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message)
  }
}

type Options = { method?: string; body?: unknown; auth?: boolean }

async function send(path: string, { method = 'GET', body }: Options, token?: string) {
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    return await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    })
  } catch {
    throw new ApiError('No podemos conectar con el restaurante ahora mismo. Inténtalo en un momento.', 0)
  } finally {
    clearTimeout(timer)
  }
}

let refreshing: Promise<string | null> | null = null

// Una sola renovación a la vez. Solo se cierra la sesión si el servidor rechaza el token.
function refreshAccess(): Promise<string | null> {
  refreshing ??= (async () => {
    const session = readSession()
    if (!session) return null
    const res = await send('/auth/refresh', { method: 'POST', body: { refreshToken: session.refreshToken } })
    if (res.status === 400 || res.status === 401 || res.status === 403) {
      writeSession(null)
      return null
    }
    if (!res.ok) throw new ApiError('No se ha podido renovar la sesión.', res.status)
    const data = await res.json()
    writeSession({ ...session, token: data.access_token, refreshToken: data.refresh_token ?? session.refreshToken })
    return data.access_token as string
  })().finally(() => {
    refreshing = null
  })
  return refreshing
}

export async function request<T>(path: string, options: Options = {}): Promise<T> {
  let token: string | undefined
  if (options.auth) {
    token = readSession()?.token
    if (!token) throw new ApiError('Inicia sesión para continuar.', 401)
  }
  let res = await send(path, options, token)
  if (res.status === 401 && options.auth) {
    const fresh = await refreshAccess()
    if (!fresh) throw new ApiError('Tu sesión ha caducado. Vuelve a iniciar sesión.', 401)
    res = await send(path, options, fresh)
  }

  const text = await res.text()
  let data: any = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    if (res.ok) throw new ApiError('Respuesta no válida del servidor.', res.status)
  }
  if (!res.ok) {
    const msg = Array.isArray(data?.message) ? data.message.join('. ') : data?.message
    const fallback = res.status === 403 ? 'No tienes permiso para hacer esto.' : 'No se ha podido completar la petición.'
    throw new ApiError(msg && res.status < 500 ? msg : fallback, res.status)
  }
  return data as T
}

const get = <T>(path: string, auth = true) => request<T>(path, { auth })
const post = <T>(path: string, body?: unknown, auth = true) => request<T>(path, { method: 'POST', body, auth })
const put = <T>(path: string, body?: unknown) => request<T>(path, { method: 'PUT', body, auth: true })
const del = <T>(path: string) => request<T>(path, { method: 'DELETE', auth: true })
const id = encodeURIComponent

export const authApi = {
  login: (email: string, password: string) =>
    post<{ access_token: string; refresh_token: string; user: User }>('/auth/login', { email, password }, false),
  register: (data: { name: string; email: string; phone: string; password: string }) =>
    post('/auth/register', data, false),
  logout: (refreshToken: string) => post('/auth/logout', { refreshToken }, false),
  me: () => post<{ userId: string; email: string; role: string }>('/auth/profile'),
}

export type OrderPayload = {
  items: { productId: string; quantity: number; customizations?: string }[]
  delivery: boolean
  address?: string
  redemption?: { discountAmount: number }
}

export const ordersApi = {
  preview: (payload: OrderPayload) => post<OrderPreview>('/orders/preview', payload),
  create: (payload: OrderPayload & { paymentMethod: PaymentMethod }) => post<Order>('/orders', payload),
  list: () => get<Order[]>('/orders'),
  estimate: () => get<{ queueLength: number; estimatedMinutes: number }>('/orders/estimate', false),
  setStatus: (orderId: string, status: OrderStatus) => put<Order>(`/orders/${id(orderId)}/status`, { status }),
}

export const chatApi = {
  history: (orderId: string) => get<any[]>(`/chat/history/${id(orderId)}`),
  quickReplies: () => get<string[]>('/chat/quick-replies'),
}

export const paymentsApi = {
  stripeIntent: (orderId: string) => post<{ clientSecret?: string }>('/payments/stripe/intent', { orderId }),
}

export const productsApi = {
  list: (activeOnly = false) => get<Product[]>(`/products${activeOnly ? '?activeOnly=true' : ''}`, false),
  create: (data: Partial<Product>) => post<Product>('/products', data),
  update: (productId: string, data: Partial<Product>) => put<Product>(`/products/${id(productId)}`, data),
  toggle: (productId: string) => put<Product>(`/products/${id(productId)}/toggle`),
  remove: (productId: string) => del(`/products/${id(productId)}`),
}

export const scheduleApi = {
  public: () => get<PublicSchedule>('/schedule/public', false),
  admin: () => get<{ regular: ScheduleWindow[]; special: SpecialDay[] }>('/schedule/admin'),
  createWindow: (data: Omit<ScheduleWindow, 'id'>) => post('/schedule/window', data),
  updateWindow: (windowId: string, data: Partial<ScheduleWindow>) => put(`/schedule/window/${id(windowId)}`, data),
  deleteWindow: (windowId: string) => del(`/schedule/window/${id(windowId)}`),
  createSpecial: (data: Omit<SpecialDay, 'id'>) => post('/schedule/special', data),
  deleteSpecial: (specialId: string) => del(`/schedule/special/${id(specialId)}`),
}

export const kitchenApi = {
  metrics: () => get<Record<string, any>>('/kitchen/metrics'),
  setStatus: (status: string) => put<{ status: string }>('/kitchen/status', { status }),
}

export const analyticsApi = {
  dashboard: (query = '') => get<any>(`/analytics/dashboard${query ? `?${query}` : ''}`),
}

export const incidentsApi = {
  list: () => get<{ incidents: any[] }>('/incidents'),
  setStatus: (incidentId: string, status: string, adminNotes?: string) =>
    put(`/incidents/${id(incidentId)}/status`, { status, adminNotes }),
}

// Estas rutas llevan el id en la URL; el backend debe comprobar que coincide con el token (o que es admin).
export const zardasApi = {
  balance: (userId: string) => get<ZardasBalance>(`/zardas/${id(userId)}/balance`),
  history: (userId: string) => get<ZardasEntry[]>(`/zardas/${id(userId)}/history`),
  adjust: (userId: string, amount: number, reason: string) => post(`/zardas/${id(userId)}/adjust`, { amount, reason }),
}

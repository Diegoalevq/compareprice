export type Health = { status: "ok" }

export type User = {
  id: string
  name: string | null
  email: string
  role: "admin" | "consumer"
  createdAt: string
}
export type Session = { user: User; token: string; expiresIn: 3600 }
export type Category = { id: string; name: string }
export type Product = Category & { categoryId: string; brand?: string; unit?: string }
export type Branch = { id: string; name: string; address: string }
export type Store = { id: string; name: string; revision: string; branches: Branch[] }
export type Price = { id: string; productId: string; storeId: string; priceCents: number; date: string }
export type Impact = { id: string; revision: string; prices: Price[]; branches: Branch[] }
export type ImportReport = {
  processed: number
  accepted: number
  rejected: number
  errors: { row: number; reason: string }[]
}

export type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
  body?: unknown
  signal?: AbortSignal
  protected?: { token: string; onUnauthorized?: () => void }
}

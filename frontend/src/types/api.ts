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
export type StoreRef = Pick<Store, "id" | "name">
export type Offer = { store: StoreRef; priceCents: number | null; date: string | null }
type ComparisonStatus = "sufficient" | "insufficient" | "noData"
export type Comparison = {
  product: Product
  offers: Offer[]
  minCents: number | null
  maxCents: number | null
  winnerStoreIds: string[]
  savingsCents: number | null
  status: ComparisonStatus
}
export type Point = { date: string; priceCents: number }
export type Series = {
  store: StoreRef
  points: Point[]
  changePercent: number | null
  status: ComparisonStatus
}
export type History = { product: Product; series: Series[] }
export type Item = { productId: string; quantity: number }
export type List = { id: string; name: string; items: Item[]; createdAt: string }
export type Complete = { store: StoreRef; totalCents: number }
export type Incomplete = { store: StoreRef; missingProductIds: string[] }
export type ListComparison = {
  listId: string
  status: "sufficient" | "insufficient" | "empty"
  ranking: Complete[]
  incomplete: Incomplete[]
  winnerStoreIds: string[]
  savingsCents: number | null
}
export type Totals = { productCount: number; storeCount: number; recordCount: number }
export type ProductReport = {
  product: Product
  bars: Offer[]
  minCents: number | null
  maxCents: number | null
  series: Series[]
}
export type Summary = { status: "ok" | "noData"; totals: Totals | null; products: ProductReport[] }
export type Change = { product: Product; store: StoreRef; changePercent: number }
export type Changes = { increases: Change[]; decreases: Change[] }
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

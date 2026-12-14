export type Health = { status: "ok" }

export type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
  body?: unknown
  signal?: AbortSignal
  protected?: { token: string; onUnauthorized?: () => void }
}

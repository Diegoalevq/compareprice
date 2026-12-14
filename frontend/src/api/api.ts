import type { Health, RequestOptions } from "../types/api"

export class ApiError extends Error {
  constructor(
    public readonly kind: "configuration" | "network" | "http" | "unexpected",
    message: string,
    public readonly status?: number,
    public readonly code?: string,
    public readonly details?: unknown,
  ) {
    super(message)
  }
}

function endpoint(path: string) {
  const base = import.meta.env.VITE_API_URL
  if (!base || !/^https?:\/\/[^/?#\\\s]+\/api\/?$/.test(base) || !URL.canParse(base) || base.includes("@")) {
    throw new ApiError("configuration", "Revisa VITE_API_URL en frontend/.env.")
  }

  // Solo se aceptan rutas relativas a la API, incluso al enviar un Bearer.
  const relative = path.replace(/^\/?(?:api\/)?/, "")
  const url = new URL(base.replace(/\/$/, "") + "/" + relative)
  if (/^(\/|[a-z]+:)/i.test(relative) || /[\\#]/.test(path) || !url.pathname.startsWith("/api/")) {
    throw new ApiError("unexpected", "Ruta de API inválida.")
  }
  return url
}

function httpError(status: number, data: unknown) {
  const error = data && typeof data === "object" && "error" in data ? data.error : null
  if (error && typeof error === "object" &&
      "code" in error && typeof error.code === "string" &&
      "message" in error && typeof error.message === "string") {
    const details = error.code === "CONFIRM_REQUIRED" && "details" in error ? error.details : undefined
    return new ApiError("http", error.message, status, error.code, details)
  }
  return new ApiError("http", "La API rechazó la solicitud.", status)
}

export async function request(path: string, options: RequestOptions = {}) {
  const url = endpoint(path)
  const { method = "GET", signal, protected: auth } = options
  const headers = new Headers({ Accept: "application/json" })
  if (auth?.token) headers.set("Authorization", `Bearer ${auth.token}`)
  let body
  if (options.body instanceof FormData) {
    body = options.body
  } else if (options.body !== undefined) {
    headers.set("Content-Type", "application/json")
    body = JSON.stringify(options.body)
  }

  let response: Response
  let raw: string
  try {
    response = await fetch(url, { method, headers, body, signal, redirect: "error", credentials: "omit" })
    raw = await response.text()
  } catch {
    signal?.throwIfAborted()
    throw new ApiError("network", "No se pudo conectar con la API.")
  }

  let data: unknown
  if (response.headers.get("content-type")?.split(";")[0].trim() === "application/json") {
    try {
      data = JSON.parse(raw)
    } catch {
      // Conservar el estado HTTP sin mostrar el cuerpo inválido.
    }
  }
  if (!response.ok) {
    if (response.status === 401) auth?.onUnauthorized?.()
    throw httpError(response.status, data)
  }
  if (data === undefined) {
    throw new ApiError("unexpected", "Respuesta inesperada de la API.", response.status)
  }
  return { status: response.status, data }
}

export async function checkHealth(signal: AbortSignal): Promise<Health> {
  const { status, data } = await request("health", { signal })
  if (status !== 200 || !data || typeof data !== "object" || !("status" in data) || data.status !== "ok") {
    throw new ApiError("unexpected", "Respuesta inesperada de la API.", status)
  }
  return { status: "ok" }
}

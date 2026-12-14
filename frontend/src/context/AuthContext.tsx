import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import { ApiError, request } from "../api/api"
import type { RequestOptions, Session, User } from "../types/api"

type ActiveSession = Session & { controller: AbortController; deadline: number }
type Auth = {
  user?: User
  expired: boolean
  login: (email: string, password: string, signal: AbortSignal) => Promise<void>
  logout: () => void
  api: (path: string, options?: Omit<RequestOptions, "protected">) => ReturnType<typeof request>
}

const AuthContext = createContext<Auth | null>(null)

export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error("Falta el proveedor de sesión.")
  return auth
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<ActiveSession>()
  const [expired, setExpired] = useState(false)
  const current = useRef<ActiveSession | undefined>(undefined)

  const close = useCallback((target: ActiveSession, timedOut: boolean) => {
    // Dos inicios de sesión pueden incluso recibir el mismo JWT en el mismo segundo.
    if (current.current !== target) return
    current.current = undefined
    target.controller.abort()
    setSession(undefined)
    setExpired(timedOut)
  }, [])

  useEffect(() => {
    if (!session) return
    const timer = window.setTimeout(() => close(session, true), session.deadline - Date.now())
    function checkExpiry() {
      if (session && Date.now() >= session.deadline) close(session, true)
    }
    document.addEventListener("visibilitychange", checkExpiry)
    return () => {
      clearTimeout(timer)
      document.removeEventListener("visibilitychange", checkExpiry)
    }
  }, [session, close])

  async function login(email: string, password: string, signal: AbortSignal) {
    const start = Date.now()
    const result = await request("auth/login", { method: "POST", body: { email, password }, signal })
    const { token, expiresIn } = result.data as Session
    if (!token || expiresIn !== 3600) throw new ApiError("unexpected", "Sesión inválida.")
    const { data } = await request("auth/me", { protected: { token }, signal })
    signal.throwIfAborted()
    const user = data as User
    if (user?.role !== "admin" && user?.role !== "consumer") {
      throw new ApiError("unexpected", "Perfil inválido.")
    }
    const next = { user, token, expiresIn, controller: new AbortController(), deadline: start + expiresIn * 1000 }
    current.current?.controller.abort()
    current.current = next
    setExpired(false)
    setSession(next)
  }

  const api = useCallback<Auth["api"]>(async (path, options = {}) => {
    if (!session || current.current !== session) throw new DOMException("Sesión cerrada", "AbortError")
    const lifetime = session.controller.signal
    const signal = options.signal ? AbortSignal.any([lifetime, options.signal]) : lifetime
    const response = await request(path, {
      ...options, signal,
      protected: { token: session.token, onUnauthorized: () => close(session, true) },
    })
    signal.throwIfAborted()
    return response
  }, [session, close])

  return (
    <AuthContext.Provider value={{ user: session?.user, expired, login, api, logout: () => session && close(session, false) }}>
      {children}
    </AuthContext.Provider>
  )
}

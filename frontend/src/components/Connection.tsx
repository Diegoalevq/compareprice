import { useEffect, useState } from "react"
import { ApiError, checkHealth } from "../api/api"

const messages = {
  loading: "Comprobando conexión…",
  available: "API disponible",
  unavailable: "API no disponible",
  network: "Error de conexión",
  configuration: "Configuración incorrecta. Revisa VITE_API_URL en frontend/.env.",
  unexpected: "Respuesta inesperada de la API",
}

export function Connection() {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<keyof typeof messages>("loading")
  const loading = state === "loading"

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    checkHealth(signal).then(
      () => {
        if (!signal.aborted) setState("available")
      },
      (error: unknown) => {
        if (signal.aborted) return
        if (error instanceof ApiError) {
          setState(error.kind === "http" ? "unavailable" : error.kind)
        } else {
          setState("unexpected")
        }
      },
    )
    return () => controller.abort()
  }, [attempt])

  return (
    <section aria-labelledby="connection" className="mt-7 flex flex-col gap-5 rounded-3xl border border-ink/10 bg-white p-5 shadow-[0_8px_28px_#12392e08] sm:mt-12 sm:flex-row sm:items-center sm:justify-between sm:p-8">
      <div className="flex items-center gap-4">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-13 shrink-0 rounded-2xl bg-mint p-3 text-leaf"
          fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 12h5l3-9 4 18 3-9h5" />
        </svg>
        <div>
          <h2 id="connection" className="text-lg font-semibold tracking-tight sm:text-xl">Conexión con la API</h2>
          <p role="status" className={`mt-1 flex items-center gap-2 text-sm font-medium ${loading ? "text-muted" : state === "available" ? "text-leaf" : "text-red-800"}`}>
            <span className="size-2 shrink-0 rounded-full bg-current" />
            {messages[state]}
          </p>
        </div>
      </div>
      <button type="button" disabled={loading} onClick={() => {
        setState("loading")
        setAttempt(value => value + 1)
      }} className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-leaf px-5 font-semibold text-white hover:bg-ink disabled:cursor-wait disabled:bg-muted">
        <svg aria-hidden="true" viewBox="0 0 24 24" className={`size-5 ${loading ? "motion-safe:animate-spin" : ""}`}
          fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 10a9 9 0 1 0-2 8m2-14v6h-6" />
        </svg>
        Volver a comprobar
      </button>
    </section>
  )
}

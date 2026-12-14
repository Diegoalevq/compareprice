import { useEffect, useState } from "react"
import { useAuth } from "../context/AuthContext"
import { ApiError } from "../api/api"

export function message(error: unknown) {
  return error instanceof ApiError ? error.message : "No se pudo completar la operación."
}

export function useQuery<T>(path: string) {
  const { api } = useAuth()
  const [version, setVersion] = useState(0)
  const [result, setResult] = useState<{ path: string; version: number; data?: T; error?: string }>()
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    api(path, { signal }).then(
      ({ data }) => {
        if (!signal.aborted) setResult({ path, version, data: data as T })
      },
      error => {
        if (!signal.aborted) setResult({ path, version, error: message(error) })
      },
    )
    return () => controller.abort()
  }, [api, path, version])
  const active = result?.path === path && result.version === version ? result : undefined
  return { data: active?.data, error: active?.error, reload: () => setVersion(v => v + 1) }
}

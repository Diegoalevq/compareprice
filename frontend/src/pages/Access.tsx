import { useEffect, useRef, useState, type FormEvent } from "react"
import { Link, Navigate, useLocation, useNavigate } from "react-router"
import { request } from "../api/api"
import { useAuth } from "../context/AuthContext"
import { message } from "../hooks/useQuery"
import { Field, Notice } from "../components/Controls"

export function Access({ register = false }: { register?: boolean }) {
  const { user, login, expired } = useAuth()
  const navigate = useNavigate()
  const { state } = useLocation()
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const pending = useRef<AbortController | null>(null)
  useEffect(() => () => pending.current?.abort(), [])
  if (user) return <Navigate replace to={user.role === "admin" ? "/admin/categories" : "/products"} />

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const fields = new FormData(form)
    const email = String(fields.get("email")).trim().toLowerCase()
    const name = String(fields.get("name") ?? "").trim()
    const password = String(fields.get("password"))
    const input = form.elements.namedItem("password") as HTMLInputElement
    input.value = ""
    setError("")
    const min = register ? 8 : 1
    if ([...password].length < min || [...password].length > 128) {
      setError(`La contraseña debe tener entre ${min} y 128 caracteres.`)
      return
    }
    if (email.length > 254 || [...name].length > 120) {
      setError("El correo admite hasta 254 caracteres y el nombre hasta 120.")
      return
    }
    pending.current = new AbortController()
    const { signal } = pending.current
    setBusy(true)
    try {
      if (register) {
        await request("auth/register", { method: "POST", body: { email, password, name: name || undefined }, signal })
        if (!signal.aborted) navigate("/login", { replace: true, state: { registered: true } })
      } else {
        await login(email, password, signal)
      }
    } catch (error) {
      if (!signal.aborted) setError(message(error))
    } finally {
      if (!signal.aborted) setBusy(false)
    }
  }

  return (
    <section className="panel mx-auto max-w-md">
      <h1>{register ? "Crear cuenta" : "Iniciar sesión"}</h1>
      <p className="mt-2 text-muted">{register ? "Regístrate como consumidor." : "Accede a tu cuenta de ComparePrice."}</p>
      <form onSubmit={submit} method="post" className="mt-6 grid gap-4">
        {!register && !error && <Notice text={state?.registered ? "Cuenta creada. Ya puedes iniciar sesión." : expired ? "La sesión expiró. Vuelve a ingresar." : ""} />}
        {register && <Field label="Nombre (opcional)" name="name" autoComplete="name" />}
        <Field label="Correo electrónico" name="email" type="email" required autoComplete="username" />
        <Field label="Contraseña" name="password" type="password" required
          autoComplete={register ? "new-password" : "current-password"} />
        {register && <p className="text-sm text-muted">Usa entre 8 y 128 caracteres. Los espacios cuentan.</p>}
        <Notice error text={error} />
        <button className="primary" disabled={busy}>{busy ? "Enviando…" : register ? "Crear cuenta" : "Iniciar sesión"}</button>
      </form>
      <p className="mt-6 text-center text-sm">{register ? "¿Ya tienes cuenta?" : "¿Aún no tienes cuenta?"}{" "}
        <Link className="font-semibold text-leaf underline" to={register ? "/login" : "/register"}>
          {register ? "Iniciar sesión" : "Crear cuenta"}
        </Link>
      </p>
    </section>
  )
}

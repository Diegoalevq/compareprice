import { useEffect, useRef, useState, type ComponentProps, type FormEvent, type ReactNode } from "react"
import { ApiError } from "../api/api"
import { message, useQuery } from "../hooks/useQuery"
import type { Category } from "../types/api"
import { InputError } from "../utils/money"

type FieldProps = ComponentProps<"input"> & { label: string; limit?: number }

export function Field({ label, limit, ...props }: FieldProps) {
  return <label>{label}<input {...props} onInput={({ currentTarget }) => {
    if (!limit) return
    const value = currentTarget.value.trim()
    const invalid = (props.required && !value) || [...value].length > limit
    currentTarget.setCustomValidity(invalid ? `Escribe un valor de hasta ${limit} caracteres.` : "")
  }} /></label>
}

type SelectProps = {
  label: string
  name: string
  items: Category[]
  value?: string
  filter?: boolean
}

export function Select({ label, name, items, value, filter }: SelectProps) {
  return <label>{label}
    <select name={name} defaultValue={value ?? ""} required={!filter}>
      <option value="">{filter ? "Sin filtro" : "Selecciona una opción"}</option>
      {items.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
    </select>
  </label>
}

export function Notice({ text, error = false }: { text?: string; error?: boolean }) {
  if (!text) return null
  return <p role={error ? "alert" : "status"}
    className={`rounded-xl p-3 text-sm ${error ? "bg-red-50 text-red-900" : "bg-mint text-ink"}`}>{text}</p>
}

type Query = { data?: unknown[]; error?: string; reload: () => void }

export function Load<T>({ path, children }: { path: string; children: (data: T) => ReactNode }) {
  const { data, error, reload } = useQuery<T>(path)
  if (error) return <div className="actions">
    <Notice error text={error} /><button className="secondary" onClick={reload}>Reintentar</button>
  </div>
  if (data === undefined) return <p role="status">Cargando…</p>
  return children(data)
}

export function Results({ queries, empty, children }: { queries: Query[]; empty: string; children: ReactNode }) {
  const failed = queries.find(q => q.error)
  if (failed) return <div className="actions">
    <Notice error text={failed.error} /><button className="secondary" onClick={failed.reload}>Reintentar</button>
  </div>
  if (queries.some(q => !q.data)) return <p role="status">Cargando…</p>
  if (!queries[0].data?.length) return <Notice text={empty} />
  return children
}

export function Table({ headers, children }: { headers: string[]; children: ReactNode }) {
  return <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white" tabIndex={0}>
    <table className="w-full min-w-max text-sm">
      <thead><tr>{headers.map(name => <th key={name} scope="col">{name}</th>)}</tr></thead>
      <tbody>{children}</tbody>
    </table>
  </div>
}

export function RowActions({ edit, remove }: { edit: () => void; remove: () => void }) {
  return <div className="actions font-semibold">
    <button className="py-2 text-leaf hover:underline" onClick={edit}>Editar</button>
    <button className="py-2 text-red-800 hover:underline" onClick={remove}>Eliminar</button>
  </div>
}

export type ModalActions = {
  cancel: () => void
  finish: (message: string) => void
  reload: () => void
}

type ModalProps = ModalActions & {
  title: string
  submit: (form: FormData) => Promise<string | void>
  action?: string
  destructive?: boolean
  children: ReactNode
}

export function Modal({ title, submit, action = "Guardar", destructive, children, cancel, finish, reload }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [conflict, setConflict] = useState(false)
  useEffect(() => {
    const node = ref.current!
    node.showModal()
    return () => node.close()
  }, [])

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || conflict) return
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError("")
    try {
      const result = await submit(form)
      if (result) finish(result)
    } catch (err) {
      if (err instanceof InputError) {
        setError(err.message)
      } else if (err instanceof ApiError && err.code === "PRODUCT_IN_LIST") {
        setError("No se puede eliminar el producto porque está en una lista de compras.")
      } else if (err instanceof ApiError && err.code === "WRITE_CONFLICT") {
        setConflict(true)
        setError("Conflicto de escritura. Recarga los datos antes de editar de nuevo.")
      } else if (err instanceof ApiError && (err.kind === "network" || err.kind === "unexpected" || err.status === 500)) {
        setError(message(err) + " Verifica los datos antes de repetir la operación.")
        setConflict(true)
      } else {
        setError(message(err))
      }
    } finally {
      setBusy(false)
    }
  }

  return <dialog ref={ref} aria-labelledby="modal-title" onCancel={e => {
    e.preventDefault()
    if (!busy) cancel()
  }} className="panel m-auto max-h-[90dvh] w-[min(36rem,94vw)] text-ink backdrop:bg-ink/50">
    <h2 id="modal-title" className="mb-5">{title}</h2>
    <form onSubmit={send}>
      <fieldset disabled={busy} className="grid min-w-0 gap-4">
        {children}
        <Notice error text={error} />
        <div className="actions justify-end">
          <button type="button" className="secondary" onClick={cancel}>Cancelar</button>
          {conflict ? <button type="button" className="primary" onClick={reload}>Recargar datos</button> :
            <button className={destructive ? "danger" : "primary"}>{busy ? "Procesando…" : action}</button>}
        </div>
      </fieldset>
    </form>
  </dialog>
}

export function textField(form: FormData, key: string) {
  return String(form.get(key) ?? "").trim()
}

export function filters(form: HTMLFormElement) {
  const params = new URLSearchParams()
  new FormData(form).forEach((value, key) => {
    if (typeof value === "string" && value.trim()) params.set(key, value.trim())
  })
  return params.size ? "?" + params.toString() : ""
}

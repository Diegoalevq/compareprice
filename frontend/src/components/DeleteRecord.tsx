import { useState } from "react"
import { ApiError } from "../api/api"
import { useAuth } from "../context/AuthContext"
import { useQuery } from "../hooks/useQuery"
import type { Category, Impact } from "../types/api"
import { money } from "../utils/money"
import { Modal, type ModalActions } from "./Controls"

type Props = ModalActions & { resource: "products" | "categories" | "stores" | "prices" | "lists"; item: Category }

function ImpactDetails({ impact, product }: { impact: Impact; product: boolean }) {
  const references = useQuery<Category[]>(product ? "stores" : "products")
  const names = new Map(references.data?.map(item => [item.id, item.name]))
  return <ul className="max-h-52 divide-y divide-ink/10 overflow-y-auto text-sm" tabIndex={0}>
    {impact.branches.map(b => <li className="py-2" key={b.id}>{b.name} · {b.address}</li>)}
    {impact.prices.map(p => {
      const id = product ? p.storeId : p.productId
      return <li className="py-2" key={p.id}>
        {p.date} · {money(p.priceCents)} · {names.get(id) ?? id}
      </li>
    })}
  </ul>
}

export function DeleteRecord({ resource, item, ...actions }: Props) {
  const { api } = useAuth()
  const [impact, setImpact] = useState<Impact>()
  const [changed, setChanged] = useState(false)

  async function remove() {
    const query = impact ? "?confirm=true&revision=" + encodeURIComponent(impact.revision) : ""
    try {
      await api(resource + "/" + item.id + query, { method: "DELETE" })
      return "Registro eliminado."
    } catch (err) {
      if (!(err instanceof ApiError) || err.code !== "CONFIRM_REQUIRED" ||
          (resource !== "stores" && resource !== "products")) throw err
      const next = err.details as Impact
      if (next?.id !== item.id || !/^[0-9a-f]{24}$/.test(next.revision) ||
          !Array.isArray(next.prices) || !Array.isArray(next.branches)) throw err
      setChanged(Boolean(impact))
      setImpact(next)
    }
  }

  return <Modal {...actions} key={impact?.revision ?? "initial"} title="Confirmar eliminación" destructive
    action={impact ? "Confirmar eliminación definitiva" : "Eliminar"} submit={remove}>
    <p>¿Quieres eliminar <strong>{item.name}</strong>?</p>
    {impact && <>
      <p role="alert" className="font-semibold text-red-800">
        {changed && "El impacto cambió. Revisa los datos de nuevo. "}
        Se eliminarán {impact.prices.length} precios, incluidos los históricos, y {impact.branches.length} sucursales.
      </p>
      <ImpactDetails impact={impact} product={resource === "products"} />
    </>}
  </Modal>
}

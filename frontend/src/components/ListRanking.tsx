import { useState } from "react"
import type { ListComparison, Product } from "../types/api"
import { money } from "../utils/money"
import { Bars } from "./Charts"
import { Load, Notice, Table } from "./Controls"

type Props = { path: string; products: Product[] }

export function ListRanking({ path, products }: Props) {
  const [revision, setRevision] = useState(0)
  const names = new Map(products.map(p => [p.id, p.name]))
  return <div className="grid min-w-0 gap-4">
    <div className="actions justify-between">
      <p className="text-sm text-muted">Totales con precios vigentes de todos los productos de la lista.</p>
      <button className="secondary" onClick={() => setRevision(r => r + 1)}>Actualizar comparación</button>
    </div>
    <Load<ListComparison> key={path + ":" + revision} path={path}>{result => {
      if (result.status === "empty") return <Notice text="La lista está vacía. Agrega productos para comparar." />
      return <>
        {result.status === "sufficient" && result.savingsCents !== null ?
          <p className="rounded-xl bg-mint p-4">Ahorro potencial <strong className="text-xl text-leaf">{money(result.savingsCents)}</strong></p> :
          <Notice text="Se necesitan al menos dos supermercados completos para calcular el ahorro." />}
        {result.ranking.length ? <>
          <h2>Supermercados completos</h2>
          <Bars rows={result.ranking} label="Total de la lista" />
          <Table headers={["Supermercado", "Total"]}>
            {result.ranking.map(({ store, totalCents }) => {
              const best = result.winnerStoreIds.includes(store.id)
              return <tr key={store.id} className={best ? "bg-mint/60 font-semibold text-leaf" : ""}>
                <td className="max-w-72">{store.name}
                  {best && <span className="block text-xs">{result.ranking.length === 1 ? "Único completo" : "Menor total"}</span>}
                </td>
                <td>{money(totalCents)}</td>
              </tr>
            })}
          </Table>
        </> : <p>Ningún supermercado cubre toda la lista.</p>}
        {!!result.incomplete.length && <section className="rounded-xl bg-amber-50 p-4 text-amber-950">
          <h2>Supermercados incompletos</h2>
          {result.incomplete.map(({ store, missingProductIds }) =>
            <p className="mt-2" key={store.id}><strong>{store.name}</strong> · Sin precio para {missingProductIds.map(id => names.get(id) ?? id).join(", ")}</p>)}
        </section>}
      </>
    }}</Load>
  </div>
}

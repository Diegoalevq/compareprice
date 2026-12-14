import type { Offer } from "../types/api"
import { money } from "../utils/money"
import { Table } from "./Controls"

type Props = {
  offers: Offer[]
  minCents: number | null
  maxCents: number | null
  winners?: string[]
}

export function Offers({ offers, minCents, maxCents, winners }: Props) {
  return <>
    {minCents !== null && maxCents !== null && <p className="actions text-sm">
      <span>Mínimo <strong>{money(minCents)}</strong></span>
      <span>Máximo <strong>{money(maxCents)}</strong></span>
    </p>}
    {offers.length > 0 && <Table headers={["Supermercado", "Precio", "Fecha"]}>
      {offers.map(({ store, priceCents, date }) => {
        const best = winners?.includes(store.id)
        return <tr key={store.id} className={best ? "bg-mint/60 font-semibold text-leaf" : ""}>
          <td className="max-w-56">{store.name}{best && <span className="block text-xs">Precio mínimo</span>}</td>
          <td>{priceCents === null ? "Sin precio" : money(priceCents)}</td>
          <td>{date ?? "—"}</td>
        </tr>
      })}
    </Table>}
  </>
}

import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import type { Complete, Offer, Series } from "../types/api"
import { money } from "../utils/money"
import { Notice, Table } from "./Controls"

const colors = ["#08764b", "#3057b5", "#b6490b", "#813a98", "#126d80"]
const priceLabel = (value: unknown) => money(Number(value))

export function percent(value: number) {
  return (value > 0 ? "+" : "") + value.toFixed(2) + " %"
}

export function Bars({ rows, label }: { rows: Offer[] | Complete[]; label: string }) {
  const data = rows.flatMap(row => {
    const cents = "priceCents" in row ? row.priceCents : row.totalCents
    return cents === null ? [] : [{ name: row.store.name, cents }]
  })
  if (!data.length) return null
  return <figure aria-label={label} className="min-w-0 text-xs">
    <ResponsiveContainer width="100%" height={data.length * 55 + 50}>
      <BarChart data={data} layout="vertical" margin={{ right: 32, left: 0 }}>
        <CartesianGrid horizontal={false} stroke="#dde6df" />
        <XAxis type="number" tickFormatter={priceLabel} allowDecimals={false} minTickGap={16} />
        <YAxis type="category" dataKey="name" width={94} interval={0} />
        <Tooltip formatter={priceLabel} />
        <Bar dataKey="cents" name={label} fill="#08764b" radius={[0, 7, 7, 0]} maxBarSize={32} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  </figure>
}

export function HistoryChart({ series }: { series: Series[] }) {
  // Una fecha observada en otra tienda deja un hueco en las series sin registro.
  const dates = new Map<string, Record<string, number>>()
  for (const { store, points } of series) {
    for (const { date, priceCents } of points) {
      const row = dates.get(date) ?? {}
      row[store.id] = priceCents
      dates.set(date, row)
    }
  }
  if (!dates.size) return <Notice text="Sin registros para el periodo seleccionado." />
  const data = [...dates.keys()].sort().map(date => ({ date, ...dates.get(date) }))
  return <div className="grid min-w-0 gap-4">
    <figure aria-label="Precios por fecha y supermercado" className="min-w-0 text-xs">
      <ResponsiveContainer width="100%" height={270}>
        <LineChart data={data} margin={{ top: 10, left: 2, right: 16 }}>
          <CartesianGrid stroke="#dde6df" vertical={false} />
          <XAxis dataKey="date" minTickGap={16} />
          <YAxis tickFormatter={priceLabel} allowDecimals={false} width={82} domain={["auto", "auto"]} />
          <Tooltip formatter={priceLabel} />
          {series.map(({ store, points }, index) => points.length > 0 &&
            <Line key={store.id} dataKey={store.id} name={store.name} stroke={colors[index % colors.length]}
              strokeWidth={2.5} dot={{ r: 4 }} connectNulls={false} isAnimationActive={false} />)}
        </LineChart>
      </ResponsiveContainer>
    </figure>
    <ul className="grid gap-2 text-sm">
      {series.map(({ store, status, changePercent }, index) =>
        <li className="flex flex-wrap items-center justify-between gap-1" key={store.id}>
          <span className="flex items-center gap-2">
            <span className="size-3 shrink-0 rounded-full" style={{ background: colors[index % colors.length] }} />
            {store.name}
          </span>
          <strong>{status === "noData" ? "Sin registros" : changePercent === null
            ? "Datos insuficientes para la variación" : percent(changePercent)}</strong>
        </li>)}
    </ul>
    <details>
      <summary className="mb-2 cursor-pointer font-semibold text-leaf">Ver observaciones</summary>
      <Table headers={["Supermercado", "Fecha", "Precio"]}>
        {series.map(({ store, points }) => points.map(point =>
          <tr key={store.id + point.date}><td>{store.name}</td><td>{point.date}</td><td>{money(point.priceCents)}</td></tr>))}
      </Table>
    </details>
  </div>
}

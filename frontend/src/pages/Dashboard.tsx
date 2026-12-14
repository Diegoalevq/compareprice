import { useState } from "react"
import { Link } from "react-router"
import { Bars, HistoryChart, percent } from "../components/Charts"
import { Load, Notice, Table } from "../components/Controls"
import { ListRanking } from "../components/ListRanking"
import { Offers } from "../components/Offers"
import { Period } from "../components/Period"
import { useQuery } from "../hooks/useQuery"
import type { Category, Change, Changes, List, Product, ProductReport, Store, Summary } from "../types/api"

function Highlights({ title, rows }: { title: string; rows: Change[] }) {
  return <section className="min-w-0">
    <h2 className="mb-3">{title}</h2>
    {!rows.length ? <Notice text="Sin cambios de este tipo." /> :
      <Table headers={["Producto", "Supermercado", "Variación"]}>
        {rows.map(({ product, store, changePercent }) =>
          <tr key={product.id + store.id}>
            <td className="max-w-44">{product.name}</td>
            <td className="max-w-36">{store.name}</td>
            <td className="font-semibold tabular-nums">{percent(changePercent)}</td>
          </tr>)}
      </Table>}
  </section>
}

function Reports({ reports }: { reports: ProductReport[] }) {
  const [selected, setSelected] = useState("")
  const report = reports.find(r => r.product.id === selected) ?? reports.find(r => r.minCents !== null) ?? reports[0]
  if (!report) return null
  return <section className="grid min-w-0 gap-4">
    {reports.length > 1 ?
      <label className="max-w-md">Producto para los gráficos
        <select value={report.product.id} onChange={e => setSelected(e.target.value)}>
          {reports.map(({ product }) => <option value={product.id} key={product.id}>{product.name}</option>)}
        </select>
      </label> : <h2>{report.product.name}</h2>}
    {report.minCents === null ? <Notice text="Este producto no tiene registros en el periodo." /> :
      <div className="grid gap-4 lg:grid-cols-2" key={report.product.id}>
        <section className="panel grid min-w-0 content-start gap-4">
          <h2>Último precio del periodo</h2>
          <Bars rows={report.bars} label="Precio" />
          <Offers offers={report.bars} minCents={report.minCents} maxCents={report.maxCents} />
        </section>
        <section className="panel grid min-w-0 content-start gap-4">
          <h2>Historial y variación</h2>
          <HistoryChart series={report.series} />
        </section>
      </div>}
  </section>
}

function Analytics({ query }: { query: string }) {
  return <Load<Summary> path={"dashboard/summary" + query}>{summary => {
    const { totals } = summary
    if (summary.status === "noData" || !totals) return <Notice text="Sin registros para los filtros seleccionados." />
    return <div className="grid min-w-0 gap-6">
      <dl className="grid gap-3 sm:grid-cols-3">
        {[["Productos con datos", totals.productCount], ["Supermercados con datos", totals.storeCount],
          ["Registros de precios", totals.recordCount]].map(([label, count]) =>
          <div key={label} className="flex items-center justify-between gap-2 rounded-2xl bg-mint p-5">
            <dt className="text-sm font-semibold">{label}</dt>
            <dd className="text-3xl font-bold text-leaf">{count}</dd>
          </div>)}
      </dl>
      <Reports reports={summary.products} />
      <Load<Changes> path={"dashboard/top-changes" + query}>{changes =>
        <div className="grid gap-4 lg:grid-cols-2">
          <Highlights title="5 mayores aumentos" rows={changes.increases} />
          <Highlights title="5 mayores disminuciones" rows={changes.decreases} />
        </div>}
      </Load>
    </div>
  }}</Load>
}

function PersonalRanking({ products }: { products: Product[] }) {
  const [listId, setListId] = useState("")
  return <section className="panel mt-8 grid min-w-0 gap-4">
    <h2>Comparar una lista</h2>
    <p className="text-sm text-muted">Esta comparación es independiente de los filtros del dashboard.</p>
    <Load<List[]> path="lists">{lists => lists.length ? <>
      <label className="max-w-md">Lista personal
        <select value={listId} onChange={e => setListId(e.target.value)}>
          <option value="">Selecciona una lista</option>
          {lists.map(list => <option key={list.id} value={list.id}>{list.name}</option>)}
        </select>
      </label>
      {listId && <ListRanking products={products} path={"dashboard/store-ranking?listId=" + encodeURIComponent(listId)} />}
    </> : <Link to="/lists" className="font-semibold text-leaf underline">Crear mi primera lista</Link>}</Load>
  </section>
}

export default function Dashboard() {
  const products = useQuery<Product[]>("products")
  const categories = useQuery<Category[]>("categories")
  const stores = useQuery<Store[]>("stores")
  const failed = [products, categories, stores].find(q => q.error)
  return <>
    <h1 className="mb-6">Dashboard</h1>
    {failed ? <div className="actions">
      <Notice error text={failed.error} /><button className="secondary" onClick={failed.reload}>Reintentar</button>
    </div> : products.data && categories.data && stores.data ?
      <Period products={products.data} categories={categories.data} stores={stores.data}>
        {query => <Analytics key={query} query={query} />}
      </Period> : <p role="status">Cargando…</p>}
    {products.data && <PersonalRanking products={products.data} />}
  </>
}

import { Link, useParams } from "react-router"
import { Load, Notice } from "../components/Controls"
import { Offers } from "../components/Offers"
import { HistoryChart } from "../components/Charts"
import { Period } from "../components/Period"
import type { Comparison, History, Store } from "../types/api"
import { money } from "../utils/money"

export default function ProductPrices() {
  const { productId, id } = useParams()
  const target = productId ?? id
  if (!target || !/^[0-9a-f]{24}$/.test(target)) return <Notice error text="Producto inválido." />
  return <>
    <div className="heading">
      <h1>{productId ? "Precios vigentes" : "Historial de precios"}</h1>
      <div className="actions">
        <Link to="/compare" className="secondary">Cambiar producto</Link>
        {productId ? <Link to={"/products/" + target + "/history"} className="primary">Ver historial</Link>
          : <Link to={"/compare/" + target} className="primary">Comparar</Link>}
      </div>
    </div>
    {productId ? <Load<Comparison> path={"compare/" + target}>{result =>
      <section className="panel grid min-w-0 gap-4">
        <h2>{result.product.name}</h2>
        {result.status === "sufficient" && result.savingsCents !== null
          ? <p className="rounded-xl bg-mint p-4">Ahorro por unidad <strong className="text-xl text-leaf">{money(result.savingsCents)}</strong></p>
          : <Notice text={result.status === "noData" ? "Sin precios disponibles. No hay datos suficientes para calcular el ahorro."
            : "Datos insuficientes para calcular el ahorro. Solo hay un precio disponible."} />}
        <Offers offers={result.offers} minCents={result.minCents} maxCents={result.maxCents} winners={result.winnerStoreIds} />
      </section>}
    </Load> : <Load<Store[]> path="stores">{stores =>
      <Period stores={stores}>{query =>
        <Load<History> key={query} path={"products/" + target + "/history" + query}>{history =>
          <section className="panel grid min-w-0 gap-4">
            <h2>{history.product.name}</h2>
            <p className="text-sm text-muted">Evolución y variación por supermercado durante el periodo seleccionado.</p>
            <HistoryChart series={history.series} />
          </section>}
        </Load>}
      </Period>}
    </Load>}
  </>
}

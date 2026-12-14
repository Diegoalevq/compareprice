import { useState, type ReactNode } from "react"
import type { Category, Product, Store } from "../types/api"
import { Field, filters, Notice, Select } from "./Controls"

type Props = {
  stores: Store[]
  products?: Product[]
  categories?: Category[]
  children: (query: string) => ReactNode
}

export function Period({ stores, products, categories, children }: Props) {
  const [query, setQuery] = useState("")
  const params = new URLSearchParams(query)
  const from = params.get("from")
  const to = params.get("to")
  return <>
    <form className={products ? "filters lg:grid-cols-3" : "filters lg:grid-cols-[1fr_auto_auto_auto]"}
      onSubmit={event => event.preventDefault()}
      onChange={event => setQuery(filters(event.currentTarget))} onReset={() => setQuery("")}>
      {products && <Select label="Producto" name="productId" items={products} filter />}
      {categories && <Select label="Categoría" name="categoryId" items={categories} filter />}
      <Select label="Supermercado" name="storeId" items={stores} filter />
      <Field type="date" label="Desde" name="from" min="0001-01-01" max="9999-12-31" />
      <Field type="date" label="Hasta" name="to" min="0001-01-01" max="9999-12-31" />
      <button type="reset" className="secondary">Limpiar filtros</button>
    </form>
    {from && to && from > to
      ? <Notice error text="La fecha inicial no puede ser posterior a la fecha final." />
      : children(query)}
  </>
}

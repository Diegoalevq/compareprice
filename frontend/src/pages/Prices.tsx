import { useState } from "react"
import { Field, filters, Modal, Notice, Results, RowActions, Select, Table, textField, type ModalActions } from "../components/Controls"
import { DeleteRecord } from "../components/DeleteRecord"
import { ImportPrices, Report } from "../components/ImportPrices"
import { useAuth } from "../context/AuthContext"
import { useEditor } from "../hooks/useEditor"
import { useQuery } from "../hooks/useQuery"
import type { Category, ImportReport, Price, Product, Store } from "../types/api"
import { InputError, money, parseCents } from "../utils/money"

function today() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Panama" }).format(new Date())
}

type Options = { products: Category[]; stores: Category[] }

function References({ products, stores, filter }: Options & { filter?: boolean }) {
  return <>
    <Select label="Producto" name="productId" items={products} filter={filter} />
    <Select label="Supermercado" name="storeId" items={stores} filter={filter} />
  </>
}

function PriceForm({ products, stores, price, ...actions }: Options & ModalActions & { price?: Price }) {
  const { api } = useAuth()
  async function save(form: FormData) {
    const priceCents = parseCents(textField(form, "amount"))
    if (price) {
      await api("prices/" + price.id, { method: "PUT", body: { priceCents } })
      return "Precio corregido."
    }
    const date = textField(form, "date")
    if (!date || date > today()) throw new InputError("Selecciona una fecha hasta hoy en Panamá.")
    const body = { productId: textField(form, "productId"), storeId: textField(form, "storeId"), priceCents, date }
    const { status } = await api("prices", { method: "POST", body })
    return status === 201 ? "Precio registrado." : "Se sustituyó el precio existente para esa fecha."
  }

  return <Modal {...actions} title={price ? "Corregir precio" : "Registrar precio"} submit={save}>
    {price ? <p>{products.find(p => p.id === price.productId)?.name} · {stores.find(s => s.id === price.storeId)?.name} · {price.date}</p> :
      <>
        <References products={products} stores={stores} />
        <Field label="Fecha en Panamá" type="date" name="date" required min="0001-01-01" max={today()} defaultValue={today()} />
        <p className="text-sm text-muted">Si ya existe un precio para el mismo producto, supermercado y fecha, se sustituirá su importe.</p>
      </>}
    <Field label="Importe en USD" name="amount" inputMode="decimal" required placeholder="0.00"
      defaultValue={price ? (price.priceCents / 100).toFixed(2) : ""} />
  </Modal>
}

export function Prices() {
  const [search, setSearch] = useState("")
  const [report, setReport] = useState<ImportReport>()
  const products = useQuery<Product[]>("products")
  const stores = useQuery<Store[]>("stores")
  const prices = useQuery<Price[]>("prices" + search)
  const options = { products: products.data ?? [], stores: stores.data ?? [] }
  const { editor, row, actions, notice, create, upload } = useEditor<Price>(() => {
    prices.reload()
  })
  const productName = (p: Price) => options.products.find(item => item.id === p.productId)?.name
  const storeName = (p: Price) => options.stores.find(item => item.id === p.storeId)?.name

  return <>
    <div className="heading">
      <h1>Precios</h1>
      <div className="actions">
        <button className="secondary" onClick={() => { setReport(undefined); upload() }}>Importar CSV</button>
        <button className="primary" onClick={create}>Registrar precio</button>
      </div>
    </div>
    <form className="filters lg:grid-cols-[1fr_1fr_auto_auto]" onSubmit={event => {
      event.preventDefault()
      setSearch(filters(event.currentTarget))
    }} onReset={() => setSearch("")}>
      <References {...options} filter />
      <Field type="date" name="from" label="Desde" min="0001-01-01" max="9999-12-31" />
      <Field type="date" name="to" label="Hasta" min="0001-01-01" max="9999-12-31" />
      <div className="actions sm:col-span-2">
        <button className="primary">Filtrar</button><button type="reset" className="secondary">Limpiar</button>
      </div>
    </form>
    <div className="grid min-w-0 gap-4">
      <Notice text={notice} />
      {report && <Report report={report} />}
      <Results queries={[prices, products, stores]} empty="No se encontraron precios.">
        <Table headers={["Fecha", "Producto", "Supermercado", "Importe", "Acciones"]}>
          {prices.data?.map(price => <tr key={price.id}>
            <td>{price.date}</td><td className="max-w-64 font-semibold">{productName(price)}</td>
            <td>{storeName(price)}</td><td className="tabular-nums">{money(price.priceCents)}</td>
            <td><RowActions {...row(price)} /></td>
          </tr>)}
        </Table>
      </Results>
    </div>
    {editor?.mode === "import" && <ImportPrices {...actions} onReport={setReport} />}
    {editor?.mode === "delete" && <DeleteRecord {...actions} resource="prices" item={{
      id: editor.item.id, name: [productName(editor.item), storeName(editor.item), editor.item.date, money(editor.item.priceCents)].join(" · "),
    }} />}
    {(editor?.mode === "create" || editor?.mode === "edit") &&
      <PriceForm {...actions} {...options} price={editor.mode === "edit" ? editor.item : undefined} />}
  </>
}

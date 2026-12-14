import { useState } from "react"
import { Link, useMatch } from "react-router"
import { Field, filters, Modal, Notice, Results, RowActions, Select, Table, textField } from "../components/Controls"
import { DeleteRecord } from "../components/DeleteRecord"
import { useAuth } from "../context/AuthContext"
import { useEditor } from "../hooks/useEditor"
import { useQuery } from "../hooks/useQuery"
import type { Category, Product } from "../types/api"

export function Catalog({ categoriesOnly = false }: { categoriesOnly?: boolean }) {
  const categories = useQuery<Category[]>("categories")
  if (categoriesOnly) return <CatalogList categories={categories} />
  return <Products categories={categories} />
}

type Categories = ReturnType<typeof useQuery<Category[]>>

function isProduct(item: Category): item is Product {
  return "categoryId" in item
}

function Products({ categories }: { categories: Categories }) {
  const [search, setSearch] = useState("")
  const products = useQuery<Product[]>("products" + search)
  return <CatalogList categories={categories} products={products} setSearch={setSearch} />
}

type Props = {
  categories: Categories
  products?: ReturnType<typeof useQuery<Product[]>>
  setSearch?: (query: string) => void
}

function CatalogList({ categories, products, setSearch }: Props) {
  const comparing = useMatch("/compare")
  const { user, api } = useAuth()
  const admin = user?.role === "admin"
  const resource = products ? "products" : "categories"
  const noun = products ? "producto" : "categoría"
  const options = categories.data ?? []
  const { editor, actions, notice, row, create } = useEditor<Category | Product>(() => {
    if (products) products.reload()
    else categories.reload()
  })
  const editing = editor?.mode === "edit" ? editor.item : undefined
  const product = editing && isProduct(editing) ? editing : undefined
  const categoryName = (item: Product) => options.find(c => c.id === item.categoryId)?.name

  async function save(form: FormData) {
    const name = textField(form, "name")
    const body = products ? {
      name, categoryId: textField(form, "categoryId"),
      brand: textField(form, "brand") || undefined, unit: textField(form, "unit") || undefined,
    } : { name }
    await api(editing ? resource + "/" + editing.id : resource, { method: editing ? "PUT" : "POST", body })
    return editing ? "Cambios guardados." : "Registro creado."
  }

  return <>
    <div className="heading">
      <h1>{comparing ? "Comparador" : products ? admin ? "Productos" : "Catálogo" : "Categorías"}</h1>
      {admin && <button className="primary" onClick={create}>Crear {noun}</button>}
    </div>
    {products && <form className="filters lg:grid-cols-[2fr_1fr_auto]" onSubmit={event => {
      event.preventDefault()
      setSearch?.(filters(event.currentTarget))
    }} onReset={() => setSearch?.("")}>
      <Field label="Buscar por nombre" name="q" type="search" placeholder="Escribe el nombre del producto" />
      <Select label="Categoría" name="categoryId" items={options} filter />
      <div className="actions"><button className="primary">Buscar</button>
        <button type="reset" className="secondary">Limpiar</button></div>
    </form>}
    <div className="grid min-w-0 gap-4">
      <Notice text={notice} />
      <Results queries={products ? [products, categories] : [categories]}
        empty={products ? "No se encontraron productos." : "No hay categorías registradas."}>
        {comparing ? <div className="divide-y divide-ink/10 rounded-2xl border border-ink/10 bg-white">
          {products?.data?.map(item => <div key={item.id} className="actions justify-between p-4">
            <div><strong>{item.name}</strong><p className="text-sm text-muted">{categoryName(item)}</p></div>
            <Link className="primary" to={"/compare/" + item.id}>Comparar</Link>
          </div>)}
        </div> : !admin ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products?.data?.map(item => <article className="panel flex flex-col items-start" key={item.id}>
            <span className="rounded-lg bg-mint px-2 py-1 text-xs font-semibold text-leaf">{categoryName(item)}</span>
            <h2 className="mt-3">{item.name}</h2>
            <p className="mt-2 text-sm text-muted">{[item.brand, item.unit].filter(Boolean).join(" · ")}</p>
            <div className="actions mt-auto pt-5">
              <Link className="primary" to={"/compare/" + item.id}>Comparar</Link>
              <Link className="secondary" to={"/products/" + item.id + "/history"}>Historial</Link>
            </div>
          </article>)}
        </div> : <Table headers={products ? ["Producto", "Categoría", "Marca", "Presentación", "Acciones"] : ["Categoría", "Acciones"]}>
          {(products ? products.data : options)?.map(item => <tr key={item.id}>
            <td className="max-w-72 font-semibold">{item.name}</td>
            {isProduct(item) && <>
              <td>{categoryName(item)}</td><td>{item.brand ?? "—"}</td><td>{item.unit ?? "—"}</td>
            </>}
            <td><RowActions {...row(item)} /></td>
          </tr>)}
        </Table>}
      </Results>
    </div>
    {editor?.mode === "delete" && <DeleteRecord {...actions} resource={resource} item={editor.item} />}
    {(editor?.mode === "create" || editing) && <Modal {...actions} submit={save}
      title={(editing ? "Editar " : "Crear ") + noun}>
      <Field label={products ? "Nombre completo" : "Nombre"} name="name" limit={products ? 180 : 120} required defaultValue={editing?.name} />
      {products && <>
        <Select label="Categoría" name="categoryId" items={options} value={product?.categoryId} />
        {!options.length && <Notice text="Primero debes disponer de una categoría." />}
        <Field label="Marca (opcional)" name="brand" limit={80} defaultValue={product?.brand} />
        <Field label="Presentación (opcional)" name="unit" limit={60} defaultValue={product?.unit} />
        <p className="text-sm text-muted">Incluye la marca y la presentación en el nombre completo si las indicas.</p>
      </>}
    </Modal>}
  </>
}

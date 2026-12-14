import { Link, useParams } from "react-router"
import { Field, Modal, Notice, Results, RowActions, Select, Table, textField } from "../components/Controls"
import { DeleteRecord } from "../components/DeleteRecord"
import { useAuth } from "../context/AuthContext"
import { useEditor } from "../hooks/useEditor"
import { useQuery } from "../hooks/useQuery"
import type { Item, List, Product } from "../types/api"
import { InputError } from "../utils/money"

export function Lists() {
  const { api } = useAuth()
  const lists = useQuery<List[]>("lists")
  const { editor, row, create, notice, actions } = useEditor<List>(lists.reload)
  const editing = editor?.mode === "edit" ? editor.item : undefined

  async function save(form: FormData) {
    const name = textField(form, "name")
    if (!name) throw new InputError("Escribe un nombre para la lista.")
    await api(editing ? "lists/" + editing.id : "lists", { method: editing ? "PUT" : "POST", body: { name } })
    return editing ? "Nombre actualizado." : "Lista creada."
  }

  return <>
    <div className="heading">
      <h1>Mis listas</h1>
      <button className="primary" onClick={create}>Crear lista</button>
    </div>
    <div className="grid gap-4">
      <Notice text={notice} />
      <Results queries={[lists]} empty="Aún no tienes listas. Crea una para agregar productos.">
        {lists.data?.map(list => <article key={list.id} className="panel actions justify-between">
          <div>
            <h2><Link className="hover:underline" to={"/lists/" + list.id}>{list.name}</Link></h2>
            <p className="text-sm text-muted">{list.items.length === 1 ? "1 producto" : list.items.length + " productos"}</p>
          </div>
          <div className="actions">
            <button className="text-sm font-semibold text-leaf" onClick={row(list).edit}>Renombrar</button>
            <button className="text-sm font-semibold text-red-800" onClick={row(list).remove}>Eliminar</button>
            <Link className="secondary" to={"/lists/" + list.id}>Abrir</Link>
            <Link className="primary" to={"/lists/" + list.id + "/compare"}>Comparar</Link>
          </div>
        </article>)}
      </Results>
    </div>
    {(editor?.mode === "create" || editing) && <Modal {...actions} title={editing ? "Renombrar lista" : "Crear lista"} submit={save}>
      <Field label="Nombre de la lista" name="name" required limit={120} defaultValue={editing?.name} />
    </Modal>}
    {editor?.mode === "delete" && <DeleteRecord {...actions} resource="lists" item={editor.item} />}
  </>
}

export function ListDetail() {
  const { id } = useParams()
  if (!id || !/^[0-9a-f]{24}$/.test(id)) return <Notice error text="Lista inválida." />
  return <Contents key={id} path={"lists/" + id} />
}

function Contents({ path }: { path: string }) {
  const { api } = useAuth()
  const { data: list, error, reload } = useQuery<List>(path)
  const catalog = useQuery<Product[]>("products")
  const { editor, row, create, notice, actions } = useEditor<Item>(reload)
  if (error || catalog.error) return <div className="actions">
    <Notice error text={error || catalog.error} />
    <button className="secondary" onClick={error ? reload : catalog.reload}>Reintentar</button>
  </div>
  if (!list || !catalog.data) return <p role="status">Cargando…</p>
  const products = catalog.data
  const names = new Map(products.map(p => [p.id, p.name]))
  const selected = editor && "item" in editor ? editor.item : undefined

  async function save(form: FormData) {
    if (!list) throw new InputError("Recarga la lista.")
    const productId = selected?.productId ?? textField(form, "productId")
    const itemPath = path + "/items"
    if (editor?.mode === "delete") {
      await api(itemPath + "/" + productId, { method: "DELETE" })
      return "Producto retirado."
    }
    const raw = textField(form, "quantity")
    const quantity = Number(raw)
    const existing = list.items.find(item => item.productId === productId)
    const previous = selected ? 0 : existing?.quantity ?? 0
    if (!/^\d+$/.test(raw) || quantity < 1 || quantity + previous > 10000) {
      throw new InputError("La cantidad final debe ser un entero entre 1 y 10000 unidades.")
    }
    if (!existing && list.items.length >= 1000) {
      throw new InputError("La lista ya tiene 1000 productos distintos.")
    }
    if (selected) await api(itemPath + "/" + productId, { method: "PUT", body: { quantity } })
    else await api(itemPath, { method: "POST", body: { productId, quantity } })
    return selected ? "Cantidad actualizada." : "Producto agregado."
  }

  return <>
    <Link className="font-semibold text-leaf underline" to="/lists">Mis listas</Link>
    <div className="heading mt-3">
      <h1>{list.name}</h1>
      <div className="actions">
        <button className="secondary" onClick={create}>Agregar producto</button>
        <Link className="primary" to={"/" + path + "/compare"}>Comparar</Link>
      </div>
    </div>
    <div className="grid min-w-0 gap-4">
      <Notice text={notice} />
      {!list.items.length ? <Notice text="La lista está vacía." /> :
        <Table headers={["Producto", "Unidades", "Acciones"]}>
          {list.items.map(item => <tr key={item.productId}>
            <td className="max-w-80 font-semibold">{names.get(item.productId)}</td>
            <td>{item.quantity}</td><td><RowActions {...row(item)} /></td>
          </tr>)}
        </Table>}
    </div>
    {editor?.mode === "delete" && <Modal {...actions} title="Retirar producto" action="Retirar" destructive submit={save}>
      <p>¿Quieres retirar {names.get(editor.item.productId)} de la lista?</p>
    </Modal>}
    {(editor?.mode === "create" || editor?.mode === "edit") &&
      <Modal {...actions} title={selected ? "Modificar cantidad" : "Agregar producto"} submit={save}>
        {selected ? <strong>{names.get(selected.productId)}</strong> :
          <>
            <Select label="Producto" name="productId" items={products} />
            {!products.length && <Notice text="No hay productos disponibles." />}
            <p className="text-sm text-muted">Si el producto ya está en tu lista, se sumarán las unidades.</p>
          </>}
        <Field label={selected ? "Cantidad total" : "Unidades para agregar"} name="quantity" inputMode="numeric"
          required defaultValue={selected?.quantity ?? 1} />
      </Modal>}
  </>
}

import { useState } from "react"
import { Field, Modal, Notice, Results, RowActions, textField, type ModalActions } from "../components/Controls"
import { DeleteRecord } from "../components/DeleteRecord"
import { useAuth } from "../context/AuthContext"
import { useEditor } from "../hooks/useEditor"
import { useQuery } from "../hooks/useQuery"
import type { Store } from "../types/api"

export function Stores() {
  const { user } = useAuth()
  const admin = user?.role === "admin"
  const stores = useQuery<Store[]>("stores")
  const { editor, create, row, actions, notice } = useEditor<Store>(stores.reload)
  return <>
    <div className="heading">
      <h1>Supermercados</h1>
      {admin && <button className="primary" onClick={create}>Crear supermercado</button>}
    </div>
    <div className="grid gap-4">
      <Notice text={notice} />
      <Results queries={[stores]} empty="No hay supermercados registrados.">
        {stores.data?.map(store => <article className="panel" key={store.id}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2>{store.name}</h2>
            {admin && <RowActions {...row(store)} />}
          </div>
          {!store.branches.length ? <p className="mt-3 text-muted">Sin sucursales registradas.</p> :
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {store.branches.map(b => <li key={b.id} className="rounded-xl bg-stone-50 p-4">
                <strong>{b.name}</strong><p className="text-sm text-muted">{b.address}</p>
              </li>)}
            </ul>}
        </article>)}
      </Results>
    </div>
    {editor?.mode === "delete" && <DeleteRecord {...actions} resource="stores" item={editor.item} />}
    {(editor?.mode === "edit" || editor?.mode === "create") &&
      <StoreForm {...actions} store={editor.mode === "edit" ? editor.item : undefined} />}
  </>
}

function StoreForm({ store, ...actions }: ModalActions & { store?: Store }) {
  const { api } = useAuth()
  const [branches, setBranches] = useState(() => store?.branches.map(b => ({
    ...b, key: b.id, id: b.id as string | undefined,
  })) ?? [])

  async function save(form: FormData) {
    const body = {
      name: textField(form, "name"),
      revision: store?.revision,
      branches: branches.map(b => ({
        id: b.id, name: textField(form, "name-" + b.key), address: textField(form, "address-" + b.key),
      })),
    }
    await api(store ? "stores/" + store.id : "stores", { method: store ? "PUT" : "POST", body })
    return "Supermercado guardado."
  }

  return <Modal {...actions} title={store ? "Editar supermercado" : "Crear supermercado"} submit={save}>
    <Field label="Nombre del supermercado" name="name" limit={120} defaultValue={store?.name} required />
    <p className="text-sm text-muted">Retirar una sucursal solo se aplica al guardar y conserva los precios del supermercado.</p>
    {branches.map((b, index) => <fieldset key={b.key} className="grid gap-3 rounded-xl bg-stone-50 p-4">
      <legend className="font-semibold">Sucursal {index + 1}</legend>
      <Field label="Nombre" name={"name-" + b.key} limit={120} defaultValue={b.name} required />
      <Field label="Dirección" name={"address-" + b.key} limit={240} defaultValue={b.address} required />
      <button type="button" className="justify-self-start text-sm font-semibold text-red-800"
        onClick={() => setBranches(branches.filter(item => item.key !== b.key))}>Retirar sucursal</button>
    </fieldset>)}
    {branches.length < 1000 && <button type="button" className="secondary" onClick={() =>
      setBranches([...branches, { key: crypto.randomUUID(), id: undefined, name: "", address: "" }])}>
      Agregar sucursal
    </button>}
  </Modal>
}

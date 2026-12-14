import { useAuth } from "../context/AuthContext"
import type { ImportReport } from "../types/api"
import { InputError } from "../utils/money"
import { Field, Modal, Table, type ModalActions } from "./Controls"

const header = "producto,supermercado,precio,fecha"
const reasons: Record<string, string> = {
  INVALID_ROW: "Fila incompleta o con formato inválido",
  UNKNOWN_PRODUCT: "Producto desconocido",
  AMBIGUOUS_PRODUCT: "Producto ambiguo",
  UNKNOWN_STORE: "Supermercado desconocido",
  AMBIGUOUS_STORE: "Supermercado ambiguo",
  INVALID_PRICE: "Precio inválido",
  INVALID_DATE: "Fecha inválida",
  FUTURE_DATE: "Fecha futura",
}

export function ImportPrices({ onReport, ...actions }: ModalActions & { onReport: (report: ImportReport) => void }) {
  const { api } = useAuth()

  async function upload(form: FormData) {
    const file = form.get("file")
    if (!(file instanceof File) || !file.size || file.size > 1024 * 1024) {
      throw new InputError("Selecciona un CSV no vacío de hasta 1 MiB.")
    }
    let text: string
    try {
      text = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer())
    } catch {
      throw new InputError("No se pudo leer el archivo en UTF-8.")
    }
    const lines = text.replace(/\r?\n$/, "").split(/\r?\n/, 1002)
    if (lines[0] !== header || lines.length < 2 || lines.length > 1001) {
      throw new InputError("Usa el encabezado de la plantilla y entre 1 y 1000 filas de datos.")
    }
    const { data } = await api("prices/import", { method: "POST", body: form })
    onReport(data as ImportReport)
    return "Archivo procesado."
  }

  return <Modal {...actions} title="Importar precios" action="Importar" submit={upload}>
    <a className="font-semibold text-leaf underline" download="plantilla-precios.csv"
      href={"data:text/csv;charset=utf-8," + encodeURIComponent(header + "\r\n")}>Descargar plantilla CSV</a>
    <p className="text-sm text-muted">Usa UTF-8, comas y nombres exactos, incluidas las mayúsculas.
      Indica el precio con punto decimal y la fecha en formato AAAA-MM-DD. Máximo 1000 filas y 1 MiB.</p>
    <p className="text-sm">Las filas válidas se guardan incluso si hay rechazos. Para el mismo producto, supermercado y fecha prevalece la última fila válida.</p>
    <Field label="Archivo CSV" name="file" type="file" accept=".csv,text/csv" required />
  </Modal>
}

export function Report({ report }: { report: ImportReport }) {
  const errors = new Map(report.errors.map(e => [e.row, e.reason]))
  return <section className="panel">
    <h2>Resultado de la importación</h2>
    <p className="my-3" role="status">{report.processed} procesadas · {report.accepted} aceptadas · {report.rejected} rechazadas</p>
    <details open={report.rejected > 0}>
      <summary className="mb-3 cursor-pointer font-semibold text-leaf">Ver filas y motivos</summary>
      <div className="max-h-64 overflow-y-auto">
        <Table headers={["Fila", "Resultado", "Motivo"]}>
          {Array.from({ length: report.processed }, (_, i) => {
            const row = i + 2
            const reason = errors.get(row)
            return <tr key={row}><td>{row}</td><td>{reason ? "Rechazada" : "Aceptada"}</td>
              <td>{reason ? reasons[reason] ?? reason : "—"}</td></tr>
          })}
        </Table>
      </div>
    </details>
  </section>
}

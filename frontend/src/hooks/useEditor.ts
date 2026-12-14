import { useState } from "react"

type Editor<T> = { mode: "create" | "import" } | { mode: "edit" | "delete"; item: T }

export function useEditor<T>(refresh: () => void) {
  const [editor, setEditor] = useState<Editor<T>>()
  const [notice, setNotice] = useState("")
  function open(next: Editor<T>) {
    setNotice("")
    setEditor(next)
  }
  function finish(text: string) {
    setEditor(undefined)
    setNotice(text)
    refresh()
  }
  const actions = { cancel: () => setEditor(undefined), finish, reload: () => finish("") }
  return {
    editor, notice, actions,
    create: () => open({ mode: "create" }),
    upload: () => open({ mode: "import" }),
    row: (item: T) => ({
      edit: () => open({ mode: "edit", item }),
      remove: () => open({ mode: "delete", item }),
    }),
  }
}

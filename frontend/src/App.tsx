import { AppRoutes } from "./routes/AppRoutes"
import { Link, NavLink } from "react-router"
import { useAuth } from "./context/AuthContext"

const links = {
  admin: [["/admin/categories", "Categorías"], ["/admin/products", "Productos"], ["/admin/stores", "Supermercados"], ["/admin/prices", "Precios"]],
  consumer: [["/products", "Catálogo"], ["/compare", "Comparador"], ["/stores", "Supermercados"],
    ["/lists", "Mis listas"], ["/dashboard", "Dashboard"]],
}

export default function App() {
  const { user, logout } = useAuth()
  return (
    <div className="mx-auto flex min-h-dvh max-w-6xl flex-col px-5 sm:px-10">
      <header className="flex items-center justify-between border-b border-ink/10 py-5 sm:py-7">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-tight sm:text-2xl">
          <svg aria-hidden="true" viewBox="0 0 32 32" className="size-10 rounded-xl bg-leaf p-1 text-white"
            fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 13h26l-3 13H6zM9 13l5-8m9 8-5-8M12 18v3m8-3v3" />
          </svg>
          <span>Compare<span className="text-leaf">Price</span></span>
        </Link>
        {user ? <div className="flex min-w-0 items-center gap-4">
          <div className="hidden min-w-0 text-right text-sm sm:block">
            <p className="truncate font-semibold">{user.name || user.email}</p>
            <p className="text-muted">{user.role === "admin" ? "Administrador" : "Consumidor"}</p>
          </div>
          <button className="secondary shrink-0" onClick={logout}>Salir</button>
        </div> : <div className="flex items-center gap-1.5 text-sm font-medium text-muted">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4 text-leaf">
            <path d="M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0Z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          Panamá
        </div>}
      </header>
      {user && <nav aria-label="Principal" className="flex flex-wrap gap-2 pt-5">
        {links[user.role].map(([to, label]) => <NavLink key={to} to={to}
          className="rounded-xl px-3 py-2 text-sm font-semibold hover:bg-mint aria-[current=page]:bg-ink aria-[current=page]:text-white">{label}</NavLink>)}
      </nav>}
      <main className={user ? "flex-1 py-8" : "my-auto py-9 sm:py-14"}>
        <AppRoutes />
      </main>
      <footer className="border-t border-ink/10 py-5 text-center text-sm text-muted">
        Proyecto académico de la Universidad Tecnológica de Panamá. Los datos de demostración son simulados.
      </footer>
    </div>
  )
}

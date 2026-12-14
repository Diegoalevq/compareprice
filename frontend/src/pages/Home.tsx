import { Connection } from "../components/Connection"
import groceries from "../groceries.svg"
import { Link } from "react-router"
import { useAuth } from "../context/AuthContext"

export function Home() {
  const { user } = useAuth()
  return (
    <>
      <div className="grid items-center gap-5 text-center md:grid-cols-[1.35fr_1fr] md:text-left">
        <div>
          <h1 className="text-[clamp(2rem,8.8vw,3.5rem)] leading-[1.08] font-bold tracking-[-0.05em] md:text-[clamp(2.7rem,5.45vw,4rem)]">
            Compara precios,<br />
            <span className="relative inline-block text-leaf">
              ahorra más.
              <svg aria-hidden="true" className="absolute top-full left-0 w-full fill-[#91d790]" viewBox="0 0 300 12">
                <path d="M2 10Q106 -8 298 7Q300 10 291 10Q152 4 5 12Z" />
              </svg>
            </span>
          </h1>
          <p className="mx-auto mt-7 max-w-md text-base leading-relaxed text-muted sm:text-xl md:mx-0">
            Consulta y compara los precios de los supermercados de Panamá para planificar tus compras y cuidar tu presupuesto.
          </p>
          {!user && <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
            <Link className="primary" to="/login">Iniciar sesión</Link>
            <Link className="secondary" to="/register">Crear cuenta</Link>
          </div>}
        </div>
        <img src={groceries} alt="" width="440" height="340" className="mx-auto w-56 sm:w-72 md:w-full" />
      </div>
      <Connection />
    </>
  )
}

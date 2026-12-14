import { Link, Route, Routes } from "react-router"
import { Home } from "../pages/Home"

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="*" element={
        <div className="text-center">
          <h1 className="mb-4 text-3xl font-bold">Página no encontrada</h1>
          <Link to="/" className="font-semibold text-leaf underline">Volver al inicio</Link>
        </div>
      } />
    </Routes>
  )
}

import { Link, Navigate, Outlet, Route, Routes } from "react-router"
import { useAuth } from "../context/AuthContext"
import { Access } from "../pages/Access"
import { Catalog } from "../pages/Catalog"
import { Stores } from "../pages/Stores"
import { Prices } from "../pages/Prices"
import type { User } from "../types/api"
import { Home } from "../pages/Home"

function Guard({ role }: { role: User["role"] }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <h1>Acceso denegado</h1>
  return <Outlet />
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Access key="login" />} />
      <Route path="/register" element={<Access key="register" register />} />
      <Route element={<Guard role="admin" />}>
        <Route path="/admin/categories" element={<Catalog key="categories" categoriesOnly />} />
        <Route path="/admin/products" element={<Catalog key="products" />} />
        <Route path="/admin/stores" element={<Stores />} />
        <Route path="/admin/prices" element={<Prices />} />
      </Route>
      <Route element={<Guard role="consumer" />}>
        <Route path="/products" element={<Catalog />} />
        <Route path="/stores" element={<Stores />} />
      </Route>
      <Route path="*" element={
        <div className="text-center">
          <h1 className="mb-4 text-3xl font-bold">Página no encontrada</h1>
          <Link to="/" className="font-semibold text-leaf underline">Volver al inicio</Link>
        </div>
      } />
    </Routes>
  )
}

import { lazy, Suspense } from "react"
import { Link, Navigate, Outlet, Route, Routes } from "react-router"
import { useAuth } from "../context/AuthContext"
import { Access } from "../pages/Access"
import { Catalog } from "../pages/Catalog"
import { Stores } from "../pages/Stores"
import { Prices } from "../pages/Prices"
import type { User } from "../types/api"
import { Home } from "../pages/Home"
import { ListDetail, Lists } from "../pages/Lists"

const ProductPrices = lazy(() => import("../pages/ProductPrices"))
const CompareList = lazy(() => import("../pages/CompareList"))
const Dashboard = lazy(() => import("../pages/Dashboard"))

function Guard({ role }: { role: User["role"] }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <h1>Acceso denegado</h1>
  return <Suspense fallback={<p role="status">Cargando…</p>}><Outlet /></Suspense>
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
        <Route path="/compare" element={<Catalog />} />
        <Route path="/compare/:productId" element={<ProductPrices />} />
        <Route path="/products/:id/history" element={<ProductPrices />} />
        <Route path="/stores" element={<Stores />} />
        <Route path="/lists" element={<Lists />} />
        <Route path="/lists/:id" element={<ListDetail />} />
        <Route path="/lists/:id/compare" element={<CompareList />} />
        <Route path="/dashboard" element={<Dashboard />} />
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

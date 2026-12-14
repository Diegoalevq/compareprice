import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Evita una recarga al abrir por primera vez una ruta con gráficos y perder la sesión.
  optimizeDeps: { include: ["recharts"] },
  server: { port: 5173, strictPort: true },
})

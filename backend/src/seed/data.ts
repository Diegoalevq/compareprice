import { ObjectId } from "mongodb";
import type { Category, Price, Product, Store } from "../db/collections";

// Datos académicos simulados. Las columnas de junio son Norte, Sur y Oeste, en centavos.
type Entry = [string, string, number | null, number | null, number | null];
const catalog: { category: string; brand: string; entries: Entry[] }[] = [
  { category: "Granos y pastas", brand: "Isluna", entries: [
    ["Arroz", "1 kg", 10, 10, 5],
    ["Pasta", "500 g", 150, 150, 175],
    ["Lentejas", "450 g", 180, 180, 180],
    ["Frijoles", "500 g", 205, 195, 210],
    ["Garbanzos", "400 g", 210, 215, 200],
    ["Avena", "350 g", 120, 115, 125],
  ] },
  { category: "Lácteos", brand: "Pradera Azul", entries: [
    ["Leche", "1 L", 10, 11, null],
    ["Yogur natural", "500 g", 240, 265, 250],
    ["Queso blanco", "250 g", 315, 295, 300],
    ["Mantequilla", "200 g", 225, 230, 235],
    ["Crema", "250 ml", 165, 170, 155],
    ["Queso crema", "150 g", 180, 195, 175],
  ] },
  { category: "Panadería", brand: "Trigal Claro", entries: [
    ["Pan integral", "500 g", 255, 245, 265],
    ["Pan blanco", "450 g", 220, 215, 210],
    ["Tortillas", "8 unidades", 230, 240, 225],
    ["Galletas de avena", "200 g", 170, 175, 165],
    ["Tostadas", "180 g", 145, 135, 140],
    ["Pan de centeno", "400 g", 315, 320, 310],
  ] },
  { category: "Conservas", brand: "Huerta Coral", entries: [
    ["Atún en agua", "140 g", 135, 145, 140],
    ["Sardinas", "155 g", 125, 115, 135],
    ["Maíz dulce", "300 g", 115, 120, 105],
    ["Guisantes", "300 g", 110, 100, 115],
    ["Tomate triturado", "400 g", 180, 185, 175],
    ["Aceitunas", "200 g", 250, 265, 245],
  ] },
  { category: "Bebidas", brand: "Nube Dorada", entries: [
    ["Agua", "1 L", 95, 90, 85],
    ["Jugo de naranja", "1 L", 225, 210, 215],
    ["Jugo de piña", "1 L", 225, 215, 220],
    ["Café molido", "250 g", 420, 400, 435],
    ["Té verde", "20 sobres", 230, null, null],
    ["Cacao", "200 g", null, null, null],
  ] },
];

const dates = ["2025-01-15", "2025-02-15", "2025-03-15", "2025-04-15", "2025-05-15", "2025-06-15"];

// Posiciones fijas, con prefijos por tipo según data-model.md. No reordenar el catálogo.
function fixedId(kind: number, position: number) {
  return new ObjectId(String(kind) + String(position).padStart(23, "0"));
}

export const adminId = fixedId(1, 1);

function entry(kind: number, position: number, name: string) {
  return { _id: fixedId(kind, position), name, nameKey: name.trim().toLowerCase(), revision: new ObjectId() };
}

export function buildSeedData() {
  const categories: Category[] = catalog.map(({ category }, i) => entry(2, i + 1, category));
  const stores: Store[] = ["Norte", "Sur", "Oeste"].map((zone, i) => ({
    ...entry(4, i + 1, "Mercado " + zone),
    branches: ["Centro", "Parque"].map((site, j) => ({
      _id: fixedId(5, i * 2 + j + 1),
      name: site + " " + zone,
      address: `Avenida ${zone}, local ${j + 1}`,
    })),
  }));
  const products: Product[] = [];
  const prices: Price[] = [];
  for (const [i, { brand, entries }] of catalog.entries()) {
    for (const [label, unit, ...offers] of entries) {
      const position = products.length + 1;
      const product = {
        ...entry(3, position, `${label} ${brand} ${unit}`),
        categoryId: categories[i]!._id, brand, unit,
      };
      products.push(product);
      const singlePoint = offers.filter(value => value !== null).length === 1;
      stores.forEach((store, j) => {
        const last = offers[j];
        if (last == null) return;
        // Alternar aumentos, reducciones y estabilidad hasta el valor de junio.
        const step = [1, -1, 0][(position - 1 + j) % 3]!;
        dates.forEach((date, month) => {
          const remaining = dates.length - 1 - month;
          if (singlePoint && remaining > 0) return;
          prices.push({
            _id: fixedId(6, position * 100 + (j + 1) * 10 + month + 1),
            productId: product._id, storeId: store._id, date,
            priceCents: last - remaining * step,
          });
        });
      });
    }
  }
  return { categories, stores, products, prices };
}

export type SeedData = ReturnType<typeof buildSeedData>;

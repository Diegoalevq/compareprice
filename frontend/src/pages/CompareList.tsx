import { Link, useParams } from "react-router"
import { Load, Notice } from "../components/Controls"
import { ListRanking } from "../components/ListRanking"
import type { List, Product } from "../types/api"

export default function CompareList() {
  const { id } = useParams()
  if (!id || !/^[0-9a-f]{24}$/.test(id)) return <Notice error text="Lista inválida." />
  return <Load<List> key={id} path={"lists/" + id}>{list => <>
    <div className="heading">
      <h1>{list.name}</h1>
      <Link className="secondary" to={"/lists/" + id}>Editar lista</Link>
    </div>
    <section className="panel">
      <Load<Product[]> path="products">{products =>
        <ListRanking path={"lists/" + id + "/compare"} products={products} />}
      </Load>
    </section>
  </>}</Load>
}

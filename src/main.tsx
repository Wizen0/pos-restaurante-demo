import { StrictMode, useReducer, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { type Category, type Product, getOrderLines, MAX_QUANTITY, money, orderReducer, products, summarizeOrder } from './order.ts'
import './styles.css'

const filters: readonly ('Todos' | Category)[] = ['Todos', 'Cocina', 'Bebidas', 'Postres']
const marks: Record<Product['mark'], string> = {
  flame: 'M13 2c1 5-4 6-4 10 0 1 1 2 2 2 1 0 2-1 2-3 3 2 4 4 4 6a5 5 0 1 1-10 0c-3-5 1-9 6-15Z',
  bun: 'M3 9c0-4 4-6 9-6s9 2 9 6H3Zm0 5h18M3 18h18v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1ZM8 6h.01M12 5h.01M16 6h.01',
  taco: 'M2 17a10 10 0 0 1 20 0H2Zm3 0a7 7 0 0 1 14 0M9 12h.01M13 10h.01M16 13h.01',
  cup: 'M5 8h14l-2 13H7L5 8Zm8 0 2-5 4-1M7 13h10',
  bottle: 'M9 3h6M10 3v5l-3 4v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-8l-3-4V3M7 14h10M7 18h10',
  slice: 'M4 11 15 3l5 8H4Zm0 0v9h16v-9M4 15h16M11 7l2 2',
}

function Icon({ path, size = 24 }: { path: string; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round"><path d={path} /></svg>
}

function App() {
  const [filter, setFilter] = useState<(typeof filters)[number]>('Todos')
  const [order, dispatch] = useReducer(orderReducer, {})
  const lines = getOrderLines(order)
  const { count, totalCents } = summarizeOrder(order)
  const change = (id: string, delta: -1 | 1) => dispatch({ type: 'change', id, delta })
  const menu = products.filter(product => filter === 'Todos' || product.category === filter)

  return <>
    <header className="site-header">
      <div className="shell header-inner">
        <div className="brand">
          <span className="brand-mark"><Icon path={marks.flame} size={22} /></span>
          <div><div className="brand-name">Comal &amp; Miga</div><div className="brand-subtitle">COCINA DE BARRIO</div></div>
        </div>
        <span className="badge"><span /> Entorno de prueba</span>
      </div>
    </header>

    <main className="shell">
      <div className="intro">
        <p className="eyebrow">MOSTRADOR</p>
        <h1>Punto de venta</h1>
        <p>Elige productos del menú y ajusta las cantidades antes de revisar el total.</p>
        {count > 0 && <a className="order-link" href="#pedido">Ver pedido · {count} {count === 1 ? 'unidad' : 'unidades'}</a>}
      </div>

      <div className="workbench">
        <section aria-labelledby="menu-title">
          <div className="section-title"><h2 id="menu-title">Menú</h2><span>{menu.length} productos</span></div>
          <div className="filters" role="group" aria-label="Filtrar por categoría">
            {filters.map(item => <button key={item} className="filter" aria-pressed={item === filter} onClick={() => setFilter(item)}>{item}</button>)}
          </div>
          <div className="catalogue">
            {menu.map(product => <article key={product.id} className="product">
              <div className={`product-illustration ${product.category.toLowerCase()}`}>
                <span className="orbit"><Icon path={marks[product.mark]} size={40} /></span>
                <span className="product-category">{product.category}</span>
              </div>
              <div className="product-body">
                <h3>{product.name}</h3>
                <p>{product.description}</p>
                <div className="product-footer">
                  <strong>{money(product.priceCents)}</strong>
                  <button className="add-button" aria-label={`Agregar ${product.name}`} disabled={(order[product.id] ?? 0) >= MAX_QUANTITY} onClick={() => change(product.id, 1)}><Icon path="M12 5v14M5 12h14" size={19} /><span>Agregar</span></button>
                </div>
              </div>
            </article>)}
          </div>
        </section>

        <section className="order" aria-labelledby="order-title" id="pedido">
          <div className="order-top"><div className="order-icon"><Icon path="M6 3h12v18l-3-2-3 2-3-2-3 2V3Zm3 5h6m-6 4h6" size={21} /></div><div><h2 id="order-title">Pedido actual</h2><p>{count} {count === 1 ? 'unidad' : 'unidades'}</p></div></div>
          {lines.length > 0 ? <ul className="order-lines">
            {lines.map(({ product, quantity, lineCents }) => <li key={product.id} className="line-item">
              <div className="line-data"><strong>{product.name}</strong><span>{money(product.priceCents)} por unidad</span></div>
              <div className="line-bottom">
                <div className="stepper" role="group" aria-label={`Cantidad de ${product.name}`}>
                  <button type="button" aria-label={`Quitar una unidad de ${product.name}`} onClick={() => change(product.id, -1)}>−</button>
                  <span>{quantity}</span>
                  <button type="button" aria-label={`Agregar una unidad de ${product.name}`} disabled={quantity >= MAX_QUANTITY} onClick={() => change(product.id, 1)}>+</button>
                </div>
                <strong>{money(lineCents)}</strong>
              </div>
            </li>)}
          </ul> : <div className="empty"><Icon path="M4 8h16l-1 12H5L4 8Zm4 0V7a4 4 0 0 1 8 0v1" size={29} /><p>El pedido está vacío.</p><span>Agrega un producto para empezar.</span></div>}
          <div className="order-total" role="status" aria-live="polite" aria-atomic="true"><div><strong>Total</strong><span>MXN</span></div><span>{money(totalCents)}</span></div>
          <button className="clear-button" type="button" disabled={count === 0} onClick={() => dispatch({ type: 'clear' })}>Vaciar pedido</button>
          <p className="order-note">Esta demo no realiza cobros.</p>
        </section>
      </div>

      <footer className="site-footer">Proyecto de portafolio · Negocio y catálogo ficticios</footer>
    </main>
  </>
}

const root = document.getElementById('root')
if (!root) throw new Error('No se encontró el contenedor del punto de venta.')
createRoot(root).render(<StrictMode><App /></StrictMode>)

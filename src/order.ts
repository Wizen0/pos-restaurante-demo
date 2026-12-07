export type Category = 'Cocina' | 'Bebidas' | 'Postres'
export type Product = Readonly<{
  id: string
  name: string
  description: string
  category: Category
  priceCents: number
  mark: 'flame' | 'bun' | 'taco' | 'cup' | 'bottle' | 'slice'
}>

export const products: readonly Product[] = [
  { id: 'quesadilla', name: 'Quesadilla de comal', description: 'Tortilla dorada, queso y salsa tatemada.', category: 'Cocina', priceCents: 7900, mark: 'flame' },
  { id: 'sandwich', name: 'Torta de pollo', description: 'Pollo asado, aguacate y cebolla curtida.', category: 'Cocina', priceCents: 11200, mark: 'bun' },
  { id: 'tacos', name: 'Tacos de hongos', description: 'Tres tacos con hongos al ajillo y limón.', category: 'Cocina', priceCents: 9500, mark: 'taco' },
  { id: 'limonada', name: 'Limonada de la casa', description: 'Limón fresco con hierbabuena.', category: 'Bebidas', priceCents: 3850, mark: 'cup' },
  { id: 'jamaica', name: 'Agua de jamaica', description: 'Infusión fría de flor de jamaica.', category: 'Bebidas', priceCents: 2900, mark: 'bottle' },
  { id: 'pan', name: 'Pan de elote', description: 'Rebanada con una cucharada de crema.', category: 'Postres', priceCents: 4800, mark: 'slice' },
]

export type Order = Readonly<Record<string, number>>
export type Action =
  | { type: 'change'; id: string; delta: -1 | 1 }
  | { type: 'clear' }

const catalogue = new Map(products.map(product => [product.id, product]))
export const MAX_QUANTITY = 99

export function orderReducer(order: Order, action: Action): Order {
  if (action.type === 'clear') return {}
  if (!catalogue.has(action.id)) return order
  const previous = order[action.id] ?? 0
  const quantity = Math.max(0, Math.min(MAX_QUANTITY, previous + action.delta))
  if (quantity === previous) return order
  const next = { ...order }
  if (quantity === 0) delete next[action.id]
  else next[action.id] = quantity
  return next
}

export function getOrderLines(order: Order) {
  return products.flatMap(product => {
    const quantity = order[product.id] ?? 0
    return quantity > 0 ? [{ product, quantity, lineCents: product.priceCents * quantity }] : []
  })
}

export function summarizeOrder(order: Order) {
  return getOrderLines(order).reduce(
    (summary, line) => ({ count: summary.count + line.quantity, totalCents: summary.totalCents + line.lineCents }),
    { count: 0, totalCents: 0 },
  )
}

const currency = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })
export const money = (cents: number) => currency.format(cents / 100)

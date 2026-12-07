import assert from 'node:assert/strict'
import test from 'node:test'
import { getOrderLines, MAX_QUANTITY, orderReducer, summarizeOrder } from './order.ts'

test('un pedido vacío empieza en cero', () => {
  assert.deepEqual(summarizeOrder({}), { count: 0, totalCents: 0 })
})
test('dos productos distintos suman sin redondeos intermedios', () => {
  const order = orderReducer({ quesadilla: 2 }, { type: 'change', id: 'limonada', delta: 1 })
  assert.deepEqual(summarizeOrder(order), { count: 3, totalCents: 19650 })
  assert.deepEqual(getOrderLines(order).map(line => line.lineCents), [15800, 3850])
})
test('modificar cantidad deja intacto el estado anterior', () => {
  const before = Object.freeze({ pan: 1 })
  assert.deepEqual(orderReducer(before, { type: 'change', id: 'pan', delta: 1 }), { pan: 2 })
  assert.equal(before.pan, 1)
})
test('restar la última unidad elimina el renglón', () => {
  assert.deepEqual(orderReducer({ pan: 1, jamaica: 2 }, { type: 'change', id: 'pan', delta: -1 }), { jamaica: 2 })
})
test('una unidad ausente no baja de cero y un producto desconocido no entra', () => {
  const before = {}
  assert.strictEqual(orderReducer(before, { type: 'change', id: 'pan', delta: -1 }), before)
  assert.strictEqual(orderReducer(before, { type: 'change', id: 'desconocido', delta: 1 }), before)
})
test('el pedido tiene un límite de unidades por producto', () => {
  const before = { pan: MAX_QUANTITY }
  assert.strictEqual(orderReducer(before, { type: 'change', id: 'pan', delta: 1 }), before)
})
test('vaciar restablece el pedido', () => {
  assert.deepEqual(orderReducer({ pan: 2 }, { type: 'clear' }), {})
})

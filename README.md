# Comal & Miga · Punto de venta demo

Un mostrador sencillo para un restaurante ficticio. La interfaz muestra un menú por categorías y un pedido que se puede editar desde el celular o la computadora. El catálogo, el negocio y los importes son ficticios: el proyecto no reutiliza código, marcas ni datos de clientes.

![Punto de venta de Comal & Miga, con tres unidades y un total de $196.50 MXN](docs/pos.jpg)

## Pruébalo

[Abre la demo interactiva en tu navegador](https://wizen0.github.io/pos-restaurante-demo/). Si prefieres ejecutarla localmente, sigue los pasos de abajo.

Necesitas Node.js 22.12+ (rama 22) o Node.js 24, y npm.

```bash
npm ci
npm run dev
```

Abre la dirección que imprime Vite. Agrega dos quesadillas y una limonada: el pedido debe mostrar **3 unidades y $196.50 MXN**. Resta una quesadilla y el total baja a **$117.50 MXN**. Al vaciar el pedido, vuelve a cero.

```bash
npm test         # Pruebas de estado, cantidades y aritmética
npm run build    # Comprobación de tipos y versión lista para publicar en dist/
npm run preview  # Vista previa local del build
```

## Decisiones de implementación

- **Cálculo separado de la interfaz.** El catálogo, el reductor y los totales viven en `src/order.ts`. Las pruebas llaman esas funciones sin montar una pantalla.
- **Centavos enteros.** El precio y el total solo se convierten a pesos para mostrarlos con el formato de México. El total se deriva del catálogo y las cantidades: no se guarda una cifra adicional que pueda quedar desactualizada.
- **Controles para móvil y teclado.** Los botones tienen nombres que incluyen el producto y los cambios de total se anuncian en una región de estado.
- **Alcance.** El pedido se mantiene solo en la pestaña. No hay base de datos, conexión con impresoras, validación fiscal ni procesamiento de pagos.

## Publicar en GitHub Pages

Activa **Settings → Pages → Source → GitHub Actions** y ejecuta manualmente **Demo en GitHub Pages** desde *Actions*. El flujo instala dependencias, corre las pruebas, compila y publica `dist/`. El enlace aparece en el entorno `github-pages` después de un despliegue correcto.

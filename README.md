# CartaQR 2027 — Menú Digital Multi-Cliente (Cloudflare Pages + KV)

Aplicación web multi-cliente construida con **React + Vite + Tailwind CSS + Cloudflare Pages Functions + Cloudflare KV (`MENUS_KV`)**. Permite a negocios locales (cafeterías, restaurantes, comidas rápidas, barberías y tiendas) ofrecer un catálogo móvil con QR, pedidos estructurados a **WhatsApp** y un **Mini-Panel de Dueño en Tiempo Real** protegido por PIN para actualizar precios 2027 desde el celular.

---

## 🔗 Rutas Principales

- **Menú público mobile-first:** `/?c=demo-cafe`
- **Póster QR listo para imprimir (PNG + PDF):** `/?c=demo-cafe&qr=1`
- **Panel de dueño en tiempo real (PIN `2027`):** `/?c=demo-cafe&admin=1`
- **API Serverless (Pages Functions + KV):**
  - `GET /api/menu?c=<slug>` — Lee `client:<slug>` desde `MENUS_KV` con respaldo automático a [`src/data/seedClientes.js`](./src/data/seedClientes.js).
  - `POST /api/menu?c=<slug>` — Valida `{ pin, data }` contra `pinAdmin` (`HTTP 401` si no coincide) y persiste el catálogo actualizado en `MENUS_KV`.

---

## 🚀 Desarrollo y Despliegue en Cloudflare Pages

```bash
# Instalar dependencias
npm install

# Compilar build de producción
npm run build

# Probar localmente con Cloudflare Pages Functions + KV local
npx wrangler pages dev dist --kv MENUS_KV

# Desplegar a Cloudflare Pages en producción
npx wrangler pages deploy dist --project-name carta-qr-2027
```

---

## 🛠️ Cómo añadir un nuevo cliente

1. Agrega el cliente inicial en [`src/data/seedClientes.js`](./src/data/seedClientes.js) con su `slug`, `pinAdmin` (4 dígitos), `whatsapp` (`57300...`), `colorPrimario` y arreglo `productos`, **o** publícalo directamente en `MENUS_KV` bajo la clave `client:<slug>`.
2. Comparte con el dueño sus 3 enlaces:
   - Menú público: `https://<tu-dominio>.pages.dev/?c=<slug>`
   - Póster QR: `https://<tu-dominio>.pages.dev/?c=<slug>&qr=1`
   - Panel Admin: `https://<tu-dominio>.pages.dev/?c=<slug>&admin=1`

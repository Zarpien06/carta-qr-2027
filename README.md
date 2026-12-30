# CartaQR 2027 — V2 Blindada (Cloudflare Pages + D1)

Plataforma multi-cliente para restaurantes, cafeterías y comercios en Colombia: **Carta digital rápida + Carta física imprimible sincronizada + Pedidos por WhatsApp con llave Bre-B / Nequi**.

## Arquitectura V2

- **Frontend:** React + Vite + Tailwind CSS (sin `backdrop-filter`, compatible con Android gama baja >= 320px, botones >= 48px, 2 layouts × 3 estilos).
- **Base de datos:** Cloudflare D1 (`carta_qr_db`, binding `DB`) con esquema en [`schema.sql`](./schema.sql) (`clients`, `login_attempts`, `audit_logs`).
- **Ahorro de cuota:** [`public/_routes.json`](./public/_routes.json) enruta únicamente `/api/*` a Pages Functions; todo el tráfico estático es ilimitado y gratuito.
- **Seguridad:** Web Crypto API (`SHA-256` + `pin_salt` + `SESSION_SECRET`), sesiones `HMAC-SHA256` en cookies `HttpOnly; Secure; SameSite=Lax`, bloqueo de 15 min tras 5 intentos fallidos y control optimista de versiones (`expectedVersion` → HTTP `409`).

## Rutas

- `/` — Landing de ventas con acceso a demos en vivo
- `/<slug>` — Catálogo público y checkout colombiano por WhatsApp
- `/<slug>/carta` — Carta física imprimible Carta/A4 sincronizada (Color / B&N)
- `/<slug>/qr` — Póster QR imprimible y descargable en PNG (Color / B&N)
- `/<slug>/admin` — Panel de dueño con edición en borrador (PIN demos: `202700`)
- `/master` — Panel Maestro (altas, Kill-Switch, reset PIN y respaldos JSON)

# Frontend - Puente de Zardaín

Next.js 13 (App Router), React 18 y Tailwind 3.

## Arranque

Desde la carpeta `app`:

```bash
npm run dev -w frontend
```

Variables en `.env.local` (ver `.env.example`). El backend publica bajo `/api/v1`;
si `NEXT_PUBLIC_API_URL` solo indica el host, se añade automáticamente.

## Carta

- Con backend: se muestran sus productos (las categorías de bebidas se ocultan) y se puede pedir.
- Sin backend o sin productos: se muestra la carta publicada (`src/lib/carta.ts`), sin pedidos online.

## Estructura

- `src/lib`: cliente de la API, sesión, tipos y carta.
- `src/context`: sesión, carrito (local al navegador) y avisos.
- `src/components`: cabecera, pie, puente animado y estados comunes.
- `src/app/admin`: gestión; el acceso se comprueba contra `/auth/profile`.

Las animaciones se desactivan con `prefers-reduced-motion`.

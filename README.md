# GHT Tenis — Frontend

Sistema de gestión de reservas de canchas de tenis del Municipio de Puente Alto.

## Stack

- React 18 + Vite
- Tailwind CSS
- TanStack Query (React Query v5)
- React Router v6
- date-fns
- lucide-react

## Instalación local

```bash
# 1. Instalar dependencias
pnpm install

# 2. Crear archivo de variables de entorno
cp .env.example .env
# Editar .env y completar VITE_SECRET_TOKEN con el valor real

# 3. Levantar servidor de desarrollo
pnpm dev
```

Abre [http://localhost:5173](http://localhost:5173) en el navegador.

## Variables de entorno

| Variable | Descripción |
|---|---|
| `VITE_API_URL` | URL base de la API (default: `https://ght-booking.onrender.com`) |
| `VITE_SECRET_TOKEN` | Token secreto para endpoints POST (`/ejecutar`, `/retry`) |

> **Importante:** el archivo `.env` está en `.gitignore`. Nunca subas el token al repositorio.

## Build para producción

```bash
pnpm build
# Los archivos quedan en dist/
```

## Deploy

### Vercel (recomendado)

1. Sube el repositorio a GitHub.
2. Ve a [vercel.com](https://vercel.com) → **Add New Project** → importa el repo.
3. En **Environment Variables** agrega `VITE_API_URL` y `VITE_SECRET_TOKEN`.
4. Haz clic en **Deploy**. Vercel detecta Vite automáticamente.

Cada push a `main` dispara un re-deploy automático.

### Netlify

1. Sube el repositorio a GitHub.
2. Ve a [app.netlify.com](https://app.netlify.com) → **Add new site** → **Import from Git**.
3. En **Build settings**:
   - Build command: `pnpm build`
   - Publish directory: `dist`
4. En **Environment variables** agrega `VITE_API_URL` y `VITE_SECRET_TOKEN`.
5. Haz clic en **Deploy site**.

Crea un archivo `netlify.toml` en la raíz si necesitas SPA routing:

```toml
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### GitHub Pages

```bash
# 1. Instalar plugin
pnpm add -D gh-pages

# 2. Agregar en package.json:
#   "homepage": "https://<usuario>.github.io/<repo>",
#   "scripts": { "deploy": "gh-pages -d dist" }

# 3. Ajustar base en vite.config.js:
#   base: '/<repo>/'

# 4. Build y deploy
pnpm build && pnpm deploy
```

> Nota: GitHub Pages no soporta variables de entorno en tiempo de build desde la UI.
> Usa los Secrets de GitHub Actions si quieres automatizarlo.

## Estructura del proyecto

```
src/
├── components/
│   ├── ui/
│   │   ├── Badge.jsx          # BadgeEstado + Badge
│   │   ├── Card.jsx           # Contenedor reutilizable
│   │   ├── ColdStartBanner.jsx # Banner de cold start
│   │   ├── Spinner.jsx        # Loading spinner
│   │   └── Toast.jsx          # Notificaciones toast
│   └── layout/
│       ├── Layout.jsx         # Wrapper con Navbar
│       └── Navbar.jsx         # Navegación + ping /health
├── hooks/
│   ├── useApi.js              # apiGet / apiPost con timeout
│   ├── useConfig.js
│   ├── useDisponibilidad.js
│   ├── useHistorial.js
│   └── useProximaReserva.js
├── pages/
│   ├── Dashboard.jsx
│   ├── Disponibilidad.jsx
│   ├── Historial.jsx
│   └── Configuracion.jsx
├── utils/
│   ├── constants.js           # Colores y labels de estados
│   └── formatters.js          # Formateo de fechas
├── App.jsx
├── index.css
└── main.jsx
```

## Características

- **Dark mode** como único tema (slate-900 / slate-800)
- **Cold start detection**: banner amarillo si el servicio tarda >5 s en responder
- **Ping de estado** en la Navbar cada 30 segundos a `/health`
- **Responsive**: mobile-first, menú hamburguesa, tablas con scroll horizontal
- **Toasts** de éxito/error con auto-dismiss a los 5 segundos
- **React Query** para caché automática y re-fetch inteligente

# Cuncuna – Play & Music 🐛🎶

Web de **Cuncuna**, un espacio de estimulación musical y juego consciente para la primera infancia (6 meses a 4 años, junto a sus adultos significativos) en Tucumán.

- **`/client`**: landing pública + panel de administración (React, Vite, Tailwind, Framer Motion, Zustand).
- **`/server`**: API REST (Express en CommonJS, MongoDB/Mongoose, JWT, Cloudinary).

---

## 1. Requisitos

- Node.js 18 o superior (probado con Node 24)
- Una base de MongoDB (recomendado: [MongoDB Atlas](https://www.mongodb.com/atlas), plan gratuito)
- Una cuenta de [Cloudinary](https://cloudinary.com) (plan gratuito)

## 2. Instalación local

Todo se maneja desde la carpeta raíz del proyecto:

```bash
cp server/.env.example server/.env   # completá las variables (ver sección 3)
cp client/.env.example client/.env   # en desarrollo podés dejar VITE_API_URL vacío

npm install      # instala todo (raíz, server y client)
npm run seed     # solo la primera vez: crea el admin y carga los 3 recursos iniciales
npm run dev      # levanta la API (:4100) y la web (:5173) juntas
```

| Comando (desde la raíz) | Qué hace |
|---|---|
| `npm run dev` | API y web juntas, con los logs marcados como `[api]` y `[web]` |
| `npm run dev:server` / `npm run dev:client` | Solo una de las dos |
| `npm run seed` | `seed:admin` + `seed:resources` |
| `npm run build` | Build de producción del frontend |

En desarrollo, Vite redirige `/api` a `http://localhost:4100`, así que no hace falta configurar CORS para probar.

- Landing: `http://localhost:5173/`
- Panel: `http://localhost:5173/admin` (te lleva a `/admin/login`)

## 3. Variables de entorno

### `server/.env`

| Variable | Descripción |
|---|---|
| `PORT` | Puerto local (solo en desarrollo). Por defecto `4100`. |
| `CLIENT_URL` | Dominio(s) del frontend permitidos por CORS, separados por coma y sin barra final. Ej: `https://cuncuna.vercel.app,https://www.cuncuna.com.ar` |
| `MONGODB_URI` | Cadena de conexión de MongoDB. |
| `JWT_SECRET` | Secreto largo y aleatorio para firmar las sesiones. Generalo con `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `JWT_EXPIRES_IN` | Duración de la sesión del admin. Por defecto `7d`. |
| `CLOUDINARY_CLOUD_NAME` | Cloud name (Cloudinary → Dashboard). |
| `CLOUDINARY_API_KEY` | API key. |
| `CLOUDINARY_API_SECRET` | API secret. **Nunca sale del servidor.** |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | Datos del usuario que crea `npm run seed:admin`. La contraseña debe tener 8 caracteres o más. Si volvés a correr el script, se actualiza la contraseña. |
| `RESOURCE_1_URL` | Link del recurso "Juego, música y estimulación en casa" (lo usa `npm run seed:resources`). |

### `client/.env`

| Variable | Descripción |
|---|---|
| `VITE_API_URL` | URL pública de la API, terminada en `/api`. Ej: `https://cuncuna-api.vercel.app/api`. Vacío = proxy local. |
| `VITE_CLOUDINARY_CLOUD_NAME` | Cloud name. Solo se usa en el helper `getCloudinaryUrl(publicId, options)`. |

## 4. Cloudinary

Las imágenes, videos y audios se suben **directo del navegador a Cloudinary** con subidas firmadas (signed uploads):

1. El panel pide una firma a `POST /api/cloudinary/signature` (protegida con JWT) indicando la carpeta.
2. El servidor devuelve `signature`, `timestamp`, `apiKey`, `cloudName` y `folder`.
3. El navegador sube el archivo a `https://api.cloudinary.com/v1_1/<cloud_name>/<tipo>/upload`.
4. El panel guarda los metadatos en `POST /api/media` (acepta un array para subidas masivas).

Carpetas: `cuncuna/logo`, `cuncuna/hero`, `cuncuna/process`, `cuncuna/compositions`, `cuncuna/resources`, `cuncuna/team`, `cuncuna/gallery`.

Los audios se guardan en Cloudinary como `resource_type: video` (así funciona Cloudinary). Los PDF de recursos se suben como `image`, lo que permite forzar la descarga con `fl_attachment`.

> ⚠️ **Importante para los PDF**: en las cuentas nuevas de Cloudinary la entrega de PDF está bloqueada por defecto. Activala en **Settings → Security → "Allow delivery of PDF and ZIP files"**. Si no lo hacés, los recursos en PDF van a dar error 401 al abrirlos.

Optimización: todas las imágenes se sirven con `f_auto,q_auto` y `srcset` responsivo (`w_400`, `w_800`, `w_1200`). Los videos se sirven con `q_auto` y un poster generado por Cloudinary (`so_0`). Ver `client/src/lib/cloudinary.js`.

## 5. Panel de administración

Ruta: `/admin`. No hay registro público: el único usuario es el que crea `npm run seed:admin`. El login tiene rate limit (8 intentos cada 15 minutos).

Cada ítem del menú es una categoría que corresponde a una sección de la web:

| Categoría | Qué hace | Dónde se ve en la web |
|---|---|---|
| **Logo** | Un solo archivo: cualquier imagen (JPG, PNG, SVG, WebP…) o archivo de diseño (PDF, AI, PSD), hasta 20 MB. Al subir uno nuevo se reemplaza el anterior y se borra de Cloudinary. | Navbar y footer |
| **Proceso creativo** | Canciones y cuentos musicalizados (audios MP3/WAV/M4A/OGG de hasta 50 MB), con tipo, título, autora/s, descripción y portada (se puede arrastrar directo en la lista). | Reproductor "Canciones y cuentos musicalizados" |
| **Recursos para familias** | Formulario (link o archivo), con opción de mostrar u ocultar cada recurso. | Tarjetas de recursos |
| **Equipo** | Una tarjeta por profesora: arrastrás la foto sobre su tarjeta. También hay subida masiva que asigna cada foto por el nombre del archivo. | "Nuestro equipo" |
| **Galería** | Fotos y videos de las clases (también carpetas enteras). Con “⭐ Inicio” elegís qué fotos o videos se muestran a pantalla completa en el Inicio (si son varios, se alternan). | "Momentos de nuestras clases" y fotos del Inicio |

Límites de tamaño: imágenes 10 MB, videos 100 MB, audios 50 MB, archivos de recursos 20 MB. Se suben hasta 3 archivos a la vez.

**Asignar fotos del equipo por nombre de archivo:** nombrá cada foto con el slug de la profesora, por ejemplo `patricia-vitalone.jpg` o `paula-kira.png`. También se reconocen nombres parciales que no sean ambiguos, como `monica-galvan.jpg`. Los nombres que no coinciden con ninguna profesora quedan marcados para que la elijas a mano.

## 6. Contenido editable en código

Los textos de la landing están en `client/src/data/`:

- `site.js`: contacto, WhatsApp, Instagram, navegación y **los mensajes predefinidos de WhatsApp de cada CTA**
- `about.js`, `history.js`, `team.js`, `conditions.js`
- `locations.js` (sedes)

Los datos marcados con `// TODO` son de ejemplo y hay que reemplazarlos (por ejemplo, la dirección y el mapa de cada sede).

Si la API no responde o una categoría está vacía, la landing muestra placeholders de blobs y el logo de respaldo `client/public/images/logo-fallback.png`. Nunca se rompe.

## 7. Deploy en Vercel

Se crean **dos proyectos** en Vercel desde el mismo repositorio.

### API (`/server`)

1. New Project → importá el repo → **Root Directory: `server`**. Framework preset: *Other*.
2. Cargá las variables de entorno de la sección 3. `CLIENT_URL` es el dominio del frontend.
3. Deploy. `server/vercel.json` dirige todo el tráfico a `api/index.js`, que exporta la app de Express.
4. Probá `https://<tu-api>.vercel.app/api/health`.
5. En MongoDB Atlas → Network Access, permití el acceso desde `0.0.0.0/0`, porque Vercel no usa IPs fijas.

### Frontend (`/client`)

1. New Project → mismo repo → **Root Directory: `client`**. Framework preset: *Vite*.
2. Variables: `VITE_API_URL=https://<tu-api>.vercel.app/api` y `VITE_CLOUDINARY_CLOUD_NAME`.
3. Deploy. `client/vercel.json` hace que las rutas de React Router (`/admin/...`) funcionen y marca `/admin` como `noindex`.
4. Volvé al proyecto de la API y confirmá que `CLIENT_URL` tenga el dominio final, incluido el dominio propio si usás uno.

Los seeds (`seed:admin`, `seed:resources`) se corren **una sola vez desde tu computadora**, con el `.env` apuntando a la base de producción.

## 8. API

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| POST | `/api/auth/login` | – | Login (rate limit) |
| GET | `/api/auth/me` | 🔒 | Usuario actual |
| POST | `/api/cloudinary/signature` | 🔒 | Firma para subir a una carpeta |
| GET | `/api/media?category=` | – | Media pública, ordenada |
| POST | `/api/media` | 🔒 | Crea uno o varios (array) |
| PATCH | `/api/media/:id` | 🔒 | alt, orden, categoría, teamMember, datos de composición |
| PATCH | `/api/media/reorder` | 🔒 | `{ ids: [...] }` |
| DELETE | `/api/media/:id` | 🔒 | Borra en Mongo y en Cloudinary (incluida la portada) |
| PUT | `/api/media/logo` | 🔒 | Reemplaza el logo y borra el anterior |
| GET | `/api/resources` | – | Solo los visibles, ordenados |
| GET | `/api/resources/all` | 🔒 | Todos (panel) |
| POST | `/api/resources` | 🔒 | Crea un recurso |
| PATCH | `/api/resources/:id` | 🔒 | Edita (si se reemplaza el archivo o la portada, borra los anteriores) |
| PATCH | `/api/resources/reorder` | 🔒 | `{ ids: [...] }` |
| DELETE | `/api/resources/:id` | 🔒 | Borra el recurso, su archivo y su portada |

Todas las rutas validan con express-validator: solo aceptan URLs de tu propia cuenta de Cloudinary y `publicId` dentro de `cuncuna/`. La API usa helmet, CORS restringido y rate limit global.

## 9. Notas de diseño y accesibilidad

- **Diseño sereno, pensado para madres y padres**: blobs de acuarela estáticos como fondos y como máscaras de las fotos, transiciones de entrada suaves y nada de efectos que distraigan. El hero muestra los datos clave (edades, duración, desde cuándo). Las formas de los blobs se generan en `client/src/lib/blob.js`.
- Con `prefers-reduced-motion` activo, también se desactivan las transiciones de entrada.
- El gris del logo (`#A7A9AC`) no tiene contraste suficiente para texto sobre crema. Por eso el texto secundario usa `cuncuna-gray-soft` (`#6B6D70`, contraste AA) y el gris del logo queda para bordes y elementos decorativos.
- La contraseña del admin se hashea con **bcryptjs** (la misma API que bcrypt, pero sin compilación nativa, así no falla en Vercel).
- El ícono de WhatsApp es un SVG inline del glifo oficial.
# cuncuna

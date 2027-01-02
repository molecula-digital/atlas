<div align="center">
  <img src=".github/preview.png" alt="Atlas Tech Preview" width="100%" />
  <h1>Atlas Tech</h1>
  <p><strong>Directorio del ecosistema tecnologico de Sinaloa</strong></p>

<a href="https://atlas-sinaloa.tech"><img src="https://img.shields.io/badge/🌐_sitio-atlas--sinaloa.tech-0969da?style=for-the-badge" alt="Sitio web" /></a>

<br />

<img src="https://img.shields.io/badge/next.js-15-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js" />
<img src="https://img.shields.io/badge/payload-3.x-000000?style=flat-square&logo=data:image/svg+xml;base64,PHN2Zy8+" alt="Payload CMS" />
<img src="https://img.shields.io/badge/react-19-61dafb?style=flat-square&logo=react&logoColor=white" alt="React" />
<img src="https://img.shields.io/badge/tailwind-4-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind" />
<img src="https://img.shields.io/badge/drizzle-orm-c5f74f?style=flat-square&logo=drizzle&logoColor=black" alt="Drizzle" />
<img src="https://img.shields.io/badge/postgresql-4169e1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL" />
<img src="https://img.shields.io/github/license/molecula-digital/atlas?style=flat-square" alt="License" />

</div>

---

Plataforma web construida con Next.js y Payload CMS para gestionar el directorio de startups, empresas, comunidades y personas del ecosistema tech de Sinaloa.

Este repositorio cubre un solo estado por ahora, pero esta diseñado para que cualquier persona pueda hacer fork y crear el atlas de su propio estado.

## Stack

- **Next.js 15** — framework fullstack con App Router y React Server Components
- **Payload CMS 3** — CMS headless integrado en Next.js, panel de admin en `/admin`
- **React 19** + **Tailwind CSS 4** — UI con componentes cliente y utilidades CSS
- **Drizzle ORM** — esquemas de base de datos para auth y tablas custom (`src/db/schema/`)
- **PostgreSQL** — base de datos principal (Payload usa su propio adaptador, Drizzle maneja el esquema de auth)
- **better-auth** — autenticacion de usuarios con Google OAuth
- **S3** — almacenamiento de imagenes (Cloudflare R2 en produccion, Garage local)

## Inicio rapido

```bash
pnpm install
cp .env.example .env      # configura tus variables
pnpm dev                   # servidor de desarrollo en localhost:3000
```

El panel de administracion de Payload esta disponible en `/admin`.

## Como funciona la publicacion de contenido

1. Un usuario inicia sesion con su cuenta de Google
2. Desde su dashboard, envia un registro a traves del formulario wizard seleccionando el tipo (startup, empresa, comunidad, etc.)
3. El registro se guarda como **borrador** en la base de datos via Payload
4. Los admins y editores del CMS reciben un correo con el enlace al registro (si `SMTP_PASS` esta configurada)
5. Un moderador revisa el registro desde el panel de admin (`/admin`) y lo publica o lo rechaza con una nota de retroalimentacion
6. Al publicarse, el contenido aparece automaticamente en el directorio publico

Las imagenes (logos, portadas) se suben a almacenamiento S3 compatible (Cloudflare R2 en produccion, Garage en desarrollo local).

## Variables de entorno

Copia `.env.example` y configura segun tu entorno:

**Requeridas:**

| Variable               | Descripcion                                  | Como obtenerla                                                                                                                                                                                                     |
| ---------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `DATABASE_URL`         | Conexion PostgreSQL pooled para runtime      | Local: `postgresql://user:pass@localhost:5432/db`. En Neon usa el hostname con `-pooler`.                                                                                                                          |
| `DATABASE_DIRECT_URL`  | Conexion PostgreSQL directa para migraciones | Local puede ser la misma que `DATABASE_URL`. En Neon usa el hostname sin `-pooler`.                                                                                                                                |
| `PAYLOAD_SECRET`       | Secret para Payload CMS                      | Genera con `openssl rand -hex 16`                                                                                                                                                                                  |
| `BETTER_AUTH_SECRET`   | Secret para autenticacion                    | Genera con `openssl rand -base64 32`                                                                                                                                                                               |
| `NEXT_PUBLIC_SITE_URL` | URL publica del sitio                        | `http://localhost:3000` en desarrollo                                                                                                                                                                              |
| `GOOGLE_CLIENT_ID`     | ID de cliente OAuth de Google                | Crea un proyecto en [Google Cloud Console](https://console.cloud.google.com/apis/credentials), configura la pantalla de consentimiento OAuth y crea credenciales tipo "ID de cliente de OAuth" para aplicacion web |
| `GOOGLE_CLIENT_SECRET` | Secret del cliente OAuth                     | Se genera junto con el Client ID en el paso anterior                                                                                                                                                               |

**Almacenamiento S3 (imagenes):**

| Variable                                    | Descripcion                                                                                                                                                                        |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `S3_ENDPOINT`                               | URL del endpoint S3. Local: `http://localhost:3900` (Garage). Produccion: `https://<account-id>.r2.cloudflarestorage.com` ([Cloudflare R2](https://developers.cloudflare.com/r2/)) |
| `S3_BUCKET`                                 | Nombre del bucket                                                                                                                                                                  |
| `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` | Credenciales de acceso al bucket                                                                                                                                                   |
| `S3_REGION`                                 | Region (`us-east-1` para Garage local, `auto` para R2)                                                                                                                             |
| `MEDIA_URL`                                 | URL publica (CDN) donde se sirven las imagenes. Local: `http://localhost:9000/atlas-media`. Produccion: `https://cdn.atlas-sinaloa.tech` — no usar el endpoint R2                  |

**Correo (SMTP):**

El correo se activa cuando `SMTP_PASS` tiene valor. Las demas variables son opcionales y por defecto apuntan a Cloudflare Email Service en la cuenta de Molécula Digital, asi que en produccion basta con `SMTP_PASS`. Sin `SMTP_PASS` (local), Payload imprime los correos en consola. Los avisos de moderacion van a los usuarios admin y editor del CMS.

| Variable            | Default                           | Descripcion                                                                       |
| ------------------- | --------------------------------- | --------------------------------------------------------------------------------- |
| `SMTP_PASS`         | —                                 | Contrasena SMTP. Con Cloudflare: token de API con permiso **Email Sending: Edit** |
| `SMTP_HOST`         | `smtp.mx.cloudflare.net`          | Servidor SMTP                                                                     |
| `SMTP_PORT`         | `465`                             | Puerto                                                                            |
| `SMTP_SECURE`       | `true` solo en 465                | `true` = TLS implicito; `false` = STARTTLS (p. ej. puerto 587)                    |
| `SMTP_USER`         | `api_token`                       | Usuario SMTP (en Cloudflare siempre es el literal `api_token`)                    |
| `SMTP_FROM_ADDRESS` | `atlas@internal.molecula.digital` | Remitente. El dominio debe estar dado de alta en el proveedor                     |
| `SMTP_FROM_NAME`    | `Atlas`                           | Nombre del remitente                                                              |

**Analytics:**

En produccion el layout carga [Umami](https://analytics.molecula.digital) desde `https://analytics.molecula.digital/script.js`. En `pnpm dev` el script no se incluye.

## Sincronizacion de calendarios Luma

Los eventos publicos de uno o mas calendarios de [Luma](https://luma.com) se pueden importar automaticamente a la coleccion **Eventos** de Payload.

1. En el admin (`/admin`), abre **Integraciones → Calendarios Luma**
2. La migracion siembra **Gina**, **La Cripto Plebada** y **Cursor Culiacan, Mexico**. Para agregar otro, pega el enlace del calendario (`luma.com/tu-calendario`) o su ID `cal-…`; al guardar se convierte en el ID y sus eventos se importan en segundo plano
3. Configura `CRON_SECRET` (`openssl rand -hex 32`) en Infisical / Coolify
4. Programa un cron en Coolify (por ejemplo `0 */12 * * *`, 5:00 AM y 5:00 PM hora de Mazatlan) que llame a la ruta. Tambien puedes lanzarlo a mano:

```bash
curl -fsS -X POST \
  -H "Authorization: Bearer $CRON_SECRET" \
  "https://atlas-sinaloa.tech/api/cron/luma-sync"
```

Para no esperar al cron, usa **Sincronizar todos** arriba de la lista de calendarios, o **Sincronizar ahora** en la pagina de un calendario (rutas `POST /api/luma-calendars/sync-all` y `POST /api/luma-calendars/:id/sync`, con sesion del CMS).

La sync corre en runtime contra la app desplegada (no en el build). Usa el feed publico de Luma; marca **Bloquear sync** en un evento para proteger ediciones manuales.

## Produccion (Coolify + Docker)

El sitio corre en [Coolify](https://coolify.io) como una app **Dockerfile**. Neon sigue siendo Postgres. Las imagenes viven en Cloudflare R2 y se sirven por `cdn.atlas-sinaloa.tech`.

Los secretos viven en Infisical (`https://infisical.molecula.digital`, entorno `prod`) y se sincronizan a las variables de Coolify. Marca como **Available at Buildtime** `DATABASE_URL`, `DATABASE_DIRECT_URL`, `PAYLOAD_SECRET`, `BETTER_AUTH_SECRET`, `S3_*`, `MEDIA_URL` y `SENTRY_AUTH_TOKEN`. El build corre migraciones y prerenderiza las paginas ISR, asi que necesita la base de datos y el storage.

### Dockerfile

El `Dockerfile` multi-stage construye la app en 3 fases:

1. **deps** — instala dependencias con `pnpm install --frozen-lockfile`
2. **builder** — genera el import map de Payload, ejecuta migraciones y construye Next.js (`output: 'standalone'`). El build usa un solo worker de prerender, paralelismo de webpack en 2 y un heap de Node de 2560 MB, para no saturar la máquina de Coolify mientras el sitio sigue sirviendo
3. **runner** — imagen minima de produccion con el output standalone

```bash
docker build \
  --build-arg DATABASE_URL="postgresql://..." \
  --build-arg DATABASE_DIRECT_URL="postgresql://..." \
  --build-arg PAYLOAD_SECRET="..." \
  --build-arg BETTER_AUTH_SECRET="..." \
  --build-arg S3_ENDPOINT="..." --build-arg S3_BUCKET="..." \
  --build-arg S3_ACCESS_KEY_ID="..." --build-arg S3_SECRET_ACCESS_KEY="..." \
  --build-arg MEDIA_URL="https://cdn.atlas-sinaloa.tech" \
  --build-arg SENTRY_AUTH_TOKEN="sntrys_..." \
  -t atlas-tech .

docker run -p 3000:3000 --env-file .env atlas-tech
```

> La base de datos debe estar accesible durante el build para que las migraciones y `generateStaticParams` corran.

> `SENTRY_AUTH_TOKEN` sube source maps durante el build. Si falta, el build continua sin subirlos.

> `NEXT_PUBLIC_SITE_URL` **no** se pasa como `--build-arg`. Se queda fuera del build a proposito para que se lea en runtime desde el env de Coolify.

### Coolify

1. Crea una app desde el repo `molecula-digital/atlas`, build pack **Dockerfile**, puerto `3000`, rama `main`
2. Sincroniza Infisical → Coolify y marca las vars de build
3. Activa auto-deploy por push (GitHub App o webhook publico)
4. Apunta `atlas-sinaloa.tech` al contenedor (proxy / tunnel) y deja Cloudflare delante si quieres cache HTML
5. Agrega una **Scheduled Task** para Luma con frecuencia `0 */12 * * *`. Corre dentro del contenedor y usa su `CRON_SECRET`:

```sh
node -e "fetch('http://localhost:3000/api/cron/luma-sync',{method:'POST',headers:{Authorization:'Bearer '+process.env.CRON_SECRET}}).then(async r=>{console.log(r.status,await r.text());if(!r.ok)process.exit(1)})"
```

`pnpm dev` sigue siendo Node.js contra Postgres y Garage locales (`docker compose up -d`).

## Mapas

Los mapas geograficos utilizan archivos tipo **AGEM** (Area Geoestadistica Municipal) de INEGI:

https://www.inegi.org.mx/temas/mg/#mapas

Coloca el archivo descargado en `public/topo/`.

## Crea tu propio atlas

1. Haz fork de este repositorio
2. Configura tu base de datos PostgreSQL y variables de entorno
3. Crea credenciales OAuth en Google Cloud Console
4. Descarga los mapas AGEM de tu estado desde INEGI
5. Despliega con Coolify / Docker

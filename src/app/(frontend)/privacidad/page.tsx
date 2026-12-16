import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalDocument } from '@/components/legal/LegalDocument'
import { SITE_TITLE, SITE_URL } from '@/config'

const TITLE = 'Aviso de privacidad'
const DESCRIPTION = `Aviso de privacidad integral de ${SITE_TITLE}, conforme a la LFPDPPP. Cómo tratamos tus datos personales.`
const UPDATED_AT = '16 de diciembre de 2026'
const CANONICAL = `${SITE_URL}/privacidad`
const RESPONSABLE = 'SOFTWARE LABS MD, S.A.S. (RFC SLM240720233)'
const CONTACT_EMAIL = 'contacto@molecula.digital'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: CANONICAL },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: CANONICAL,
  },
  twitter: { card: 'summary_large_image' },
}

export default function PrivacidadPage() {
  return (
    <LegalDocument
      title={TITLE}
      description={DESCRIPTION}
      updatedAt={UPDATED_AT}
    >
      <p>
        Este aviso de privacidad integral explica cómo {SITE_TITLE} (
        <a href={SITE_URL}>atlas-sinaloa.tech</a>) trata datos personales, de
        conformidad con la Ley Federal de Protección de Datos Personales en
        Posesión de los Particulares (LFPDPPP) y su Reglamento.
      </p>

      <h2>1. Responsable del tratamiento</h2>
      <p>
        El responsable del tratamiento es <strong>{RESPONSABLE}</strong>.
      </p>
      <p>
        Para ejercer tus derechos ARCO, revocar el consentimiento, oponerse al
        uso de tu correo para noticias de la comunidad, o plantear dudas sobre
        este aviso, escribe a{' '}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>

      <h2>2. Datos que recabamos</h2>
      <p>
        Solo listamos datos que el sitio realmente obtiene o almacena según su
        código y esquemas actuales:
      </p>

      <h3>Al iniciar sesión con Google</h3>
      <ul>
        <li>Nombre</li>
        <li>Correo electrónico</li>
        <li>Foto de perfil (URL de imagen)</li>
        <li>Confirmación de que el correo está verificado</li>
      </ul>
      <p>
        También se guardan datos técnicos de la sesión (por ejemplo, dirección
        IP y agente de usuario del navegador) y tokens de la cuenta de Google
        necesarios para mantener el inicio de sesión.
      </p>

      <h3>Perfil de usuario (opcional)</h3>
      <p>
        Si completas tu perfil, podemos almacenar: correo de contacto, slug
        público, título o rol, empresa, biografía, teléfono, sitio web, enlaces
        a LinkedIn, X (Twitter) y GitHub, si quieres recibir el boletín, y si el
        perfil es público. Puedes subir o cambiar tu foto de perfil; esa imagen
        se guarda en el almacenamiento de medios y se asocia a tu cuenta.
      </p>

      <h3>Registros del directorio</h3>
      <p>
        Si envías o editas una entrada (startup, comunidad, empresa, consultora,
        centro de investigación o persona), podemos guardar, entre otros:
        nombre, slug, ciudad y estado, tipo de entrada, eslogan, descripción,
        logo e imagen de portada, etiquetas, enlaces (sitio web y redes), datos
        de organización (año de fundación, etapa, tamaño de equipo, sector,
        tecnologías, URL de contratación, modelo de negocio), datos de comunidad
        (tamaño aproximado, frecuencia de meetup, Discord, Telegram) y, en
        perfiles de persona, rol, empresa, disponibilidad para empleo o
        mentoría, correo y portafolio. Cada entrada queda vinculada al
        identificador de tu cuenta.
      </p>

      <h3>Vacantes</h3>
      <p>
        Título, descripción, tipo, modalidad, ciudad, compensación, etiquetas,
        URL o correo de contacto, y vínculo con tu cuenta y, si aplica, con una
        entrada del directorio.
      </p>

      <h3>Boletín / noticias de la comunidad</h3>
      <p>
        Si te suscribes desde el sitio o activas el boletín en tu perfil,
        guardamos tu correo, el estado de la suscripción, un token para
        cancelarla y la fuente del alta (por ejemplo, inicio, pie de página o
        perfil).
      </p>

      <h3>Imágenes y archivos</h3>
      <p>
        Los archivos que subes (logos, portadas, foto de perfil) se almacenan
        con metadatos básicos (nombre de archivo, tipo, tamaño, texto
        alternativo).
      </p>

      <h3>Datos de operación</h3>
      <p>
        Para limitar abusos (rate limiting) podemos usar la dirección IP de la
        petición. Los eventos públicos del calendario pueden sincronizarse desde
        Luma; esa información es de eventos, no un formulario de datos
        personales de visitantes.
      </p>

      <h2>3. Finalidades</h2>
      <p>Usamos tus datos para:</p>
      <ul>
        <li>
          Crear y operar tu cuenta, mantener la sesión y mostrarte el panel.
        </li>
        <li>
          Publicar y moderar el directorio, perfiles públicos, vacantes e
          imágenes asociadas.
        </li>
        <li>
          Contactarte por correo <strong>solo</strong> sobre asuntos de tu
          cuenta y noticias de la comunidad (cuando te hayas suscrito o activado
          esa preferencia).
        </li>
        <li>
          Proteger el servicio (seguridad, prevención de abuso) y medir el uso
          de forma agregada o limitada (ver cookies y analítica).
        </li>
      </ul>
      <p>
        <strong>No vendemos tus datos.</strong>
      </p>

      <h2>4. Transferencias y encargados</h2>
      <p>
        Para operar el sitio compartimos o procesamos datos con estos
        proveedores (solo los que el código y la configuración usan hoy):
      </p>
      <ul>
        <li>
          <strong>Google</strong> — autenticación con OAuth (inicio de sesión).
        </li>
        <li>
          <strong>Neon</strong> — base de datos PostgreSQL donde viven cuentas,
          perfiles y contenido.
        </li>
        <li>
          <strong>Hosting (Coolify / Docker)</strong> — servidor donde corre la
          aplicación.
        </li>
        <li>
          <strong>Cloudflare</strong> — almacenamiento de medios (R2), entrega
          por CDN y, cuando el tráfico pasa por su red, datos de red como la IP
          de conexión.
        </li>
        <li>
          <strong>Umami</strong> (analytics.molecula.digital) — analítica de
          producto; no enviamos correos, nombres ni identificadores de usuario
          en los eventos personalizados.
        </li>
        <li>
          <strong>Sentry</strong> — monitoreo de errores y session replay
          limitado; configurado para no enviar datos de identificación por
          defecto.
        </li>
        <li>
          <strong>Luma</strong> — sincronización de eventos públicos del
          calendario.
        </li>
      </ul>
      <p>
        Estos proveedores tratan la información en la medida necesaria para
        prestar su servicio. No autorizamos usos ajenos a esas finalidades.
      </p>

      <h2>5. Derechos ARCO y revocación</h2>
      <p>
        Puedes solicitar acceso, rectificación, cancelación u oposición (ARCO)
        respecto de tus datos personales, así como limitar el uso o divulgación,
        o revocar el consentimiento cuando proceda.
      </p>
      <p>
        Para ejercerlo, escribe a{' '}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> indicando tu
        nombre, el derecho que solicitas y, si aplica, la información a
        corregir. Te responderemos en los plazos que marca la ley. También
        puedes editar o eliminar mucha de tu información desde tu cuenta
        (perfil, entradas y vacantes).
      </p>

      <h3>Correos de la comunidad</h3>
      <p>
        Puedes dejar de recibir noticias de la comunidad desactivando la
        preferencia en tu perfil, usando el enlace de cancelación del boletín (
        <Link href="/newsletter/unsubscribe">cancelar suscripción</Link>) o
        escribiendo a <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        Eso no afecta correos estrictamente necesarios sobre tu cuenta.
      </p>

      <h2>6. Cookies y tecnologías similares</h2>
      <ul>
        <li>
          <strong>Cookie de sesión</strong> de Better Auth (
          <code>better-auth.session_token</code> / variante segura) para
          mantenerte autenticado.
        </li>
        <li>
          <strong>Umami</strong> — script de analítica en producción (visitas y
          eventos de producto).
        </li>
        <li>
          <strong>Sentry</strong> — diagnóstico de errores y, en algunos casos,
          session replay.
        </li>
        <li>
          Preferencia de tema (claro/oscuro) mediante <code>next-themes</code>,
          normalmente en el almacenamiento local del navegador.
        </li>
      </ul>
      <p>
        No usamos Google Analytics ni PostHog. No hay un banner de cookies en el
        sitio; si más adelante añadimos cookies no esenciales, actualizaremos
        este aviso.
      </p>

      <h2>7. Cambios a este aviso</h2>
      <p>
        Podemos modificar este aviso. La fecha de última actualización aparece
        al inicio. Te invitamos a revisarlo de vez en cuando. Los cambios
        sustanciales se comunicarán de forma razonable cuando corresponda.
      </p>

      <h2>8. Términos de uso</h2>
      <p>
        El uso del sitio también se rige por los{' '}
        <Link href="/terminos">Términos de uso</Link>.
      </p>
    </LegalDocument>
  )
}

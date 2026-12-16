import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalDocument } from '@/components/legal/LegalDocument'
import { SITE_TITLE, SITE_URL } from '@/config'

const TITLE = 'Términos de uso'
const DESCRIPTION = `Condiciones para usar ${SITE_TITLE}, el directorio abierto del ecosistema tech de Sinaloa.`
const UPDATED_AT = '16 de diciembre de 2026'
const CANONICAL = `${SITE_URL}/terminos`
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

export default function TerminosPage() {
  return (
    <LegalDocument
      title={TITLE}
      description={DESCRIPTION}
      updatedAt={UPDATED_AT}
    >
      <h2>1. Qué es Tech Atlas</h2>
      <p>
        {SITE_TITLE} (<a href={SITE_URL}>atlas-sinaloa.tech</a>) es un
        directorio comunitario abierto del ecosistema tecnológico de Sinaloa.
        Cualquier persona puede consultar el contenido público. Algunas
        funciones —por ejemplo, administrar registros o un perfil— requieren
        iniciar sesión.
      </p>

      <h2>2. Quién opera el sitio</h2>
      <p>
        El responsable del sitio es <strong>{RESPONSABLE}</strong>. Para dudas
        sobre estos términos, escribe a{' '}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>

      <h2>3. Cómo iniciar sesión</h2>
      <p>
        El acceso a la cuenta es <strong>solo con una cuenta de Google</strong>.
        No ofrecemos registro con correo y contraseña propios. Al iniciar
        sesión, también aceptas nuestro{' '}
        <Link href="/privacidad">Aviso de privacidad</Link>.
      </p>

      <h2>4. Uso aceptable</h2>
      <p>Al usar {SITE_TITLE} te comprometes a:</p>
      <ul>
        <li>
          Publicar información veraz y actualizada sobre tu propia organización,
          proyecto o perfil.
        </li>
        <li>
          No suplantar a otras personas u organizaciones ni usar nombres,
          logotipos o datos ajenos sin autorización.
        </li>
        <li>
          No enviar spam, publicidad engañosa, contenido ilegal, ofensivo o que
          vulneren derechos de terceros.
        </li>
        <li>
          No intentar dañar el sitio, abusarlo técnicamente ni automatizar
          envíos de forma abusiva.
        </li>
      </ul>

      <h2>5. Moderación de contenidos</h2>
      <p>
        El equipo de {SITE_TITLE} puede editar, ocultar o eliminar entradas,
        perfiles, vacantes u otro contenido que incumpla estas reglas, sea
        inexacto o resulte inadecuado para un directorio comunitario. También
        podemos pedir correcciones antes de publicar o dejar visible un
        registro.
      </p>

      <h2>6. Contenido «tal cual»</h2>
      <p>
        El directorio se ofrece como servicio comunitario, sin garantías de
        exactitud, disponibilidad continua ni idoneidad para un fin concreto. La
        información la aportan las personas y organizaciones de la comunidad; no
        somos responsables de decisiones tomadas solo con base en lo publicado
        aquí.
      </p>

      <h2>7. Cambios a estos términos</h2>
      <p>
        Podemos actualizar estos términos cuando haga falta. La fecha de última
        actualización aparece al inicio de esta página. Si el cambio es
        relevante, intentaremos avisarlo de forma razonable (por ejemplo, en el
        sitio o por correo a quienes tienen cuenta). Seguir usando el servicio
        después de la actualización implica aceptar la versión vigente.
      </p>

      <h2>8. Ley aplicable</h2>
      <p>
        Estos términos se rigen por las leyes de los Estados Unidos Mexicanos.
        Cualquier controversia se atenderá ante los tribunales competentes en
        México, salvo que la ley aplicable diga otra cosa.
      </p>

      <h2>9. Contacto</h2>
      <p>
        Para preguntas sobre estos términos o sobre el directorio:{' '}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
      <p>
        El tratamiento de datos personales se explica en el{' '}
        <Link href="/privacidad">Aviso de privacidad</Link>.
      </p>
    </LegalDocument>
  )
}

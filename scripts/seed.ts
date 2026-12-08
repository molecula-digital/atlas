/**
 * Local seed: published directory entries with generated logos, so the home
 * page (hero counts, category chips, map, logo cloud) has something to show.
 *
 *   docker compose up -d && pnpm seed
 *
 * Safe to run twice: entries whose slug already exists are skipped. Most
 * organizations get a transparent PNG wordmark; a few get a JPEG on a solid
 * background and some get none, so the logo cloud's PNG-only filter can be
 * checked. Never point this at production.
 */
import sharp from 'sharp'
import { getPayload } from 'payload'
import config from '../payload.config'

type Seed = {
  name: string
  entryType:
    | 'startup'
    | 'community'
    | 'business'
    | 'consultory'
    | 'research-center'
    | 'person'
  city: string
  tagline: string
  logo?: 'png' | 'jpeg'
  featured?: boolean
}

const SEEDS: Seed[] = [
  {
    name: 'Nubeverde',
    entryType: 'startup',
    city: 'culiacan',
    tagline: 'Riego inteligente para el valle.',
    logo: 'png',
    featured: true,
  },
  {
    name: 'Pacífico Labs',
    entryType: 'startup',
    city: 'mazatlan',
    tagline: 'Software para la industria pesquera.',
    logo: 'png',
    featured: true,
  },
  {
    name: 'Tomatl',
    entryType: 'startup',
    city: 'culiacan',
    tagline: 'Trazabilidad agrícola de punta a punta.',
    logo: 'png',
  },
  {
    name: 'Mochis Pay',
    entryType: 'startup',
    city: 'ahome',
    tagline: 'Cobros para negocios locales.',
    logo: 'png',
  },
  {
    name: 'Aguachile AI',
    entryType: 'startup',
    city: 'mazatlan',
    tagline: 'Agentes de IA para restaurantes.',
    logo: 'jpeg',
  },
  {
    name: 'Faro Digital',
    entryType: 'business',
    city: 'mazatlan',
    tagline: 'Hosting y nube para la región.',
    logo: 'png',
    featured: true,
  },
  {
    name: 'Grupo Tacuarinero',
    entryType: 'business',
    city: 'culiacan',
    tagline: 'Logística y distribución.',
    logo: 'png',
  },
  {
    name: 'Valle Systems',
    entryType: 'business',
    city: 'navolato',
    tagline: 'ERP para agroindustria.',
    logo: 'jpeg',
  },
  {
    name: 'Código Norte',
    entryType: 'consultory',
    city: 'culiacan',
    tagline: 'Desarrollo web y móvil a la medida.',
    logo: 'png',
    featured: true,
  },
  {
    name: 'Sierra Data',
    entryType: 'consultory',
    city: 'guasave',
    tagline: 'Datos y analítica para pymes.',
    logo: 'png',
  },
  {
    name: 'Brisa Studio',
    entryType: 'consultory',
    city: 'mazatlan',
    tagline: 'Diseño de producto y UX.',
    logo: 'png',
  },
  {
    name: 'Devs Culiacán',
    entryType: 'community',
    city: 'culiacan',
    tagline: 'Meetups mensuales de desarrollo.',
    logo: 'png',
    featured: true,
  },
  {
    name: 'PyMazatlán',
    entryType: 'community',
    city: 'mazatlan',
    tagline: 'Python en el puerto.',
    logo: 'png',
  },
  {
    name: 'Women in Tech Sinaloa',
    entryType: 'community',
    city: 'culiacan',
    tagline: 'Comunidad de mujeres en tecnología.',
    logo: 'png',
  },
  {
    name: 'GDG Los Mochis',
    entryType: 'community',
    city: 'ahome',
    tagline: 'Google Developer Group.',
  },
  {
    name: 'Centro de Innovación Agro',
    entryType: 'research-center',
    city: 'culiacan',
    tagline: 'Investigación aplicada al campo.',
    logo: 'png',
  },
  {
    name: 'Laboratorio Costero',
    entryType: 'research-center',
    city: 'mazatlan',
    tagline: 'Ciencia de datos oceanográficos.',
  },
  {
    name: 'Ana Beltrán',
    entryType: 'person',
    city: 'culiacan',
    tagline: 'Ingeniera de software.',
    logo: 'png',
  },
  {
    name: 'Luis Ochoa',
    entryType: 'person',
    city: 'mazatlan',
    tagline: 'Diseñador de producto.',
  },
  {
    name: 'Carmen Félix',
    entryType: 'person',
    city: 'ahome',
    tagline: 'Data scientist.',
  },
]

const PALETTE = [
  '#1f6feb',
  '#d1462f',
  '#2a7238',
  '#8250df',
  '#bf8700',
  '#0f766e',
]

function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function escapeXml(value: string) {
  return value.replace(/[<>&'"]/g, (c) => `&#${c.charCodeAt(0)};`)
}

/** A simple wordmark: a coloured mark and the name, as PNG or JPEG. */
async function makeLogo(name: string, index: number, format: 'png' | 'jpeg') {
  const color = PALETTE[index % PALETTE.length]!
  const width = 40 + name.length * 22
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="64">
    ${format === 'jpeg' ? `<rect width="100%" height="100%" fill="#ffffff"/>` : ''}
    <rect x="4" y="12" width="40" height="40" rx="${index % 2 ? 20 : 10}" fill="${color}"/>
    <text x="56" y="43" font-family="Helvetica, Arial, sans-serif" font-size="30" font-weight="700" fill="${color}">${escapeXml(name)}</text>
  </svg>`
  const image = sharp(Buffer.from(svg))
  return format === 'png'
    ? image.png().toBuffer()
    : image.jpeg({ quality: 90 }).toBuffer()
}

async function main() {
  const payload = await getPayload({ config })
  let created = 0

  for (const [index, seed] of SEEDS.entries()) {
    const slug = slugify(seed.name)
    const existing = await payload.find({
      collection: 'entries',
      where: { slug: { equals: slug } },
      limit: 1,
      draft: true,
    })
    if (existing.docs.length > 0) continue

    let logo: number | undefined
    if (seed.logo) {
      const data = await makeLogo(seed.name, index, seed.logo)
      const media = await payload.create({
        collection: 'media',
        data: { alt: `Logo de ${seed.name}` },
        file: {
          data,
          mimetype: `image/${seed.logo}`,
          name: `${slug}-logo.${seed.logo === 'png' ? 'png' : 'jpg'}`,
          size: data.length,
        },
      })
      logo = media.id as number
    }

    await payload.create({
      collection: 'entries',
      data: {
        _status: 'published',
        entryType: seed.entryType,
        slug,
        name: seed.name,
        tagline: seed.tagline,
        city: seed.city,
        state: 'Sinaloa',
        country: 'México',
        featured: seed.featured ?? false,
        publishDate: new Date(Date.now() - index * 86_400_000).toISOString(),
        ...(logo ? { logo } : {}),
      } as never,
    })
    created += 1
  }

  payload.logger.info(`Seed done: ${created} entries created.`)
  process.exit(0)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})

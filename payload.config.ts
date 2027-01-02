import { buildConfig } from 'payload'
import { es } from '@payloadcms/translations/languages/es'
import { postgresAdapter } from '@payloadcms/db-postgres'
import {
  lexicalEditor,
  FixedToolbarFeature,
} from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import path from 'path'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Media } from './src/collections/Media'
import { Users } from './src/collections/Users'
import { Entries } from './src/collections/Entries'
import { News } from './src/collections/News'
import { Jobs } from './src/collections/Jobs'
import { Events } from './src/collections/Events'
import { LumaCalendars } from './src/collections/LumaCalendars'
import { NewsletterSubscribers } from './src/collections/NewsletterSubscribers'
import { buildMediaFileUrl } from './src/lib/media-url'
import { getPayloadPreviewUrl } from './src/lib/payload-preview'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const isProduction = process.env.NODE_ENV === 'production'
const smtpPass = process.env.SMTP_PASS
const smtpPort = Number(process.env.SMTP_PORT || 465)

export default buildConfig({
  admin: {
    user: 'users',
    importMap: {
      baseDir: path.resolve(dirname),
      importMapFile: path.resolve(
        dirname,
        'src/app/(payload)/admin/importMap.js',
      ),
    },
    meta: {
      // The root layout's title template already appends "| Tech Atlas".
      titleSuffix: '',
      defaultOGImageType: 'off',
      robots: { index: false, follow: false },
      icons: [
        { rel: 'icon', url: '/favicon.ico', sizes: '48x48' },
        { rel: 'icon', url: '/favicon.svg', type: 'image/svg+xml' },
        { rel: 'apple-touch-icon', url: '/apple-touch-icon.png' },
      ],
    },
    timezones: {
      defaultTimezone: 'America/Mazatlan',
    },
    components: {
      providers: ['/src/components/payload/theme/AdminTheme'],
      graphics: {
        Logo: '/src/components/payload/brand/AdminLogo',
        Icon: '/src/components/payload/brand/AdminIcon',
      },
      afterNavLinks: [
        '/src/components/payload/site-users/SiteUsersNavGroup#SiteUsersNavGroup',
      ],
      views: {
        dashboard: {
          Component: '/src/components/payload/Dashboard',
        },
        siteUsers: {
          Component: '/src/components/payload/site-users/SiteUsersView',
          path: '/usuarios',
          meta: { title: 'Usuarios del sitio' },
        },
      },
    },
    livePreview: {
      collections: ['entries', 'news', 'jobs', 'events'],
      url: ({ data, collectionConfig }) =>
        collectionConfig
          ? getPayloadPreviewUrl(collectionConfig.slug, data)
          : null,
      breakpoints: [
        { label: 'Móvil', name: 'mobile', width: 375, height: 667 },
        { label: 'Tablet', name: 'tablet', width: 768, height: 1024 },
        { label: 'Escritorio', name: 'desktop', width: 1440, height: 900 },
      ],
    },
  },
  i18n: {
    supportedLanguages: { es },
    fallbackLanguage: 'es',
  },
  collections: [
    Media,
    Users,
    Entries,
    News,
    Jobs,
    Events,
    LumaCalendars,
    NewsletterSubscribers,
  ],
  secret: process.env.PAYLOAD_SECRET || '',
  // Admin uses REST + server functions.
  graphQL: { disable: true },
  typescript: {
    outputFile: path.resolve(dirname, 'src/payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
      max: 5,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    },
    schemaName: 'payload',
    push: false,
  }),
  logger: isProduction
    ? {
        options: { level: process.env.PAYLOAD_LOG_LEVEL || 'info' },
      }
    : undefined,
  editor: lexicalEditor({
    features: ({ defaultFeatures }) => [
      ...defaultFeatures,
      FixedToolbarFeature(),
    ],
  }),
  sharp,
  // Outgoing mail over SMTP. Every SMTP_* variable can be overridden; the
  // defaults target Cloudflare Email Service (username is the literal
  // `api_token`, the password is an API token) sending from Molécula Digital's
  // onboarded subdomain, so production only needs SMTP_PASS. Without a password
  // (local dev), Payload keeps its default adapter, which writes emails to the
  // console.
  email: smtpPass
    ? nodemailerAdapter({
        defaultFromAddress:
          process.env.SMTP_FROM_ADDRESS || 'atlas@internal.molecula.digital',
        defaultFromName: process.env.SMTP_FROM_NAME || 'Atlas',
        transportOptions: {
          host: process.env.SMTP_HOST || 'smtp.mx.cloudflare.net',
          port: smtpPort,
          // Implicit TLS on 465; other ports (587) upgrade with STARTTLS.
          secure: process.env.SMTP_SECURE
            ? process.env.SMTP_SECURE === 'true'
            : smtpPort === 465,
          auth: { user: process.env.SMTP_USER || 'api_token', pass: smtpPass },
        },
      })
    : undefined,
  plugins: [
    s3Storage({
      collections: {
        media: {
          prefix: 'media',
          // Always emit the public CDN (or local Garage) URL — never the R2 API host.
          generateFileURL: ({ filename, prefix = '' }) =>
            buildMediaFileUrl(filename, prefix),
        },
      },
      bucket: process.env.S3_BUCKET || '',
      config: {
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
        },
        endpoint: process.env.S3_ENDPOINT || '',
        region: process.env.S3_REGION || 'auto',
        forcePathStyle: true,
      },
    }),
  ],
})

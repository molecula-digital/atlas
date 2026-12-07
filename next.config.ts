import { withSentryConfig } from '@sentry/nextjs'
import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'

// `pnpm build` runs `next build --webpack`. Turbopack (16.3) panics while
// tracing sharp's pnpm libvips symlink for the standalone output.
// Webpack leaves Sentry's `require-in-the-middle` external, and pnpm only links
// it at the project root as a direct dependency, so it stays in package.json.

// The Docker build sets this. Coolify compiles on the same machine that
// serves the site, and Next's default is one prerender worker per core,
// minus one.
function prerenderWorkers(): number | undefined {
  const raw = process.env.BUILD_PRERENDER_WORKERS
  if (!raw) return undefined
  const value = Number(raw)
  if (!Number.isInteger(value) || value < 1) return undefined
  return value
}

const workers = prerenderWorkers()

const nextConfig: NextConfig = {
  output: 'standalone',
  experimental: {
    // Keeps the webpack heap smaller. Compile takes a little longer.
    webpackMemoryOptimizations: true,
    // Only when the image build asks for it. A local `pnpm build` keeps
    // Next's default (one worker per core, minus one).
    ...(workers ? { cpus: workers, staticGenerationMaxConcurrency: 2 } : {}),
  },
  // Sharp loads libvips dynamically, which static output tracing cannot
  // discover. Include its platform package in the standalone runtime image.
  outputFileTracingIncludes: {
    '/*': ['./node_modules/@img/**/*'],
  },
  images: {
    // Local dev serves media from Garage, proxied on localhost:9000. Next refuses to
    // optimize private-network images unless this is set; production uses the CDN.
    dangerouslyAllowLocalIP: process.env.NODE_ENV === 'development',
    remotePatterns: [
      // Bucket objects are always served via the CDN custom domain.
      {
        protocol: 'https',
        hostname: 'cdn.atlas-sinaloa.tech',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
      {
        protocol: 'https',
        hostname: '*.googleusercontent.com',
      },
      // Luma event covers synced into the calendar.
      {
        protocol: 'https',
        hostname: 'images.lumacdn.com',
      },
      {
        protocol: 'https',
        hostname: 'cdn.lu.ma',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '9000',
      },
    ],
  },
}

const payloadConfig = withPayload(nextConfig)

const sentryOptions = {
  // For all available options, see:
  // https://www.npmjs.com/package/@sentry/webpack-plugin#options

  org: 'molecula-digital',

  project: 'atlas-tech',

  // Only print logs for uploading source maps in CI
  silent: !process.env.CI,

  // Local Docker builds may omit the token; skip source maps instead of failing.
  sourcemaps: {
    disable: !process.env.SENTRY_AUTH_TOKEN,
  },

  // For all available options, see:
  // https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/

  // The wider upload holds extra source maps in the webpack plugin. First-party
  // maps still upload; this skips the extra set that spikes build memory.
  widenClientFileUpload: false,

  // Route browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers.
  // This can increase your server load as well as your hosting bill.
  // Note: Check that the configured route will not match with your Next.js proxy, otherwise reporting of client-
  // side errors will fail.
  // Dev has no route to Sentry's ingest host, so the proxy only produces ETIMEDOUT noise.
  tunnelRoute:
    process.env.NODE_ENV === 'production' ? '/monitoring' : undefined,

  webpack: {
    // Sentry Cron Monitors are a Vercel integration. Coolify does not use them,
    // and the plugin is extra work during the webpack build.
    automaticVercelMonitors: false,

    // Tree-shaking options for reducing bundle size
    treeshake: {
      // Automatically tree-shake Sentry logger statements to reduce bundle size
      removeDebugLogging: true,
    },
  },
}

export default withSentryConfig(payloadConfig, sentryOptions)

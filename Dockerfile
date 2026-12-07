FROM node:22.20.0-alpine AS base
RUN corepack enable

# --- Dependencies ---
FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

# --- Build ---
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Coolify passes variables marked "Available at Buildtime" as build args.
# ARG values are visible to the RUN steps below and are not kept in the
# runner image. The build runs migrations and prerenders ISR pages, so it
# needs the database, Payload, auth and storage settings, not just the
# migration URL.
ARG DATABASE_URL
ARG DATABASE_DIRECT_URL
ARG PAYLOAD_SECRET
ARG BETTER_AUTH_SECRET
ARG SENTRY_AUTH_TOKEN
ARG S3_ENDPOINT
ARG S3_BUCKET
ARG S3_ACCESS_KEY_ID
ARG S3_SECRET_ACCESS_KEY
ARG S3_REGION=auto
ARG MEDIA_URL
# Coolify builds on the same machine that serves the site. The heap ceiling
# used to be 4 GB, and each prerender worker inherited it. One worker, a
# smaller ceiling, and a low webpack parallelism keep the deploy from
# saturating RAM. `webpackMemoryOptimizations` in next.config is what makes
# the smaller heap enough.
ENV NODE_OPTIONS="--max-old-space-size=2560"
ENV NEXT_WEBPACK_PARALLELISM=2
ENV BUILD_PRERENDER_WORKERS=1

RUN test -n "${DATABASE_URL}" \
  && test -n "${DATABASE_DIRECT_URL}" \
  && test -n "${PAYLOAD_SECRET}" \
  && test -n "${BETTER_AUTH_SECRET}"

# Source maps are uploaded by withSentryConfig during `pnpm build`. Coolify
# supplies SENTRY_AUTH_TOKEN from Infisical; local builds may omit it.
RUN if [ -z "${SENTRY_AUTH_TOKEN}" ]; then \
      echo "WARNING: SENTRY_AUTH_TOKEN is empty; source maps will not upload"; \
    fi

# NEXT_PUBLIC_SITE_URL is deliberately NOT a build arg. Next inlines
# NEXT_PUBLIC_* at build time, so leaving it out keeps it a runtime lookup on
# the server that Coolify / `--env-file` supplies.
RUN pnpm generate:importmap
RUN pnpm payload:migrate -- --force-accept-warning
RUN node scripts/migrate.mjs
RUN pnpm build

# --- Production ---
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/sentry.server.config.ts ./
COPY --from=builder --chown=nextjs:nodejs /app/sentry.edge.config.ts ./

USER nextjs

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD node -e "fetch('http://localhost:3000/api/health').then(r => { if (!r.ok) throw r.status }).catch(() => process.exit(1))"

CMD ["node", "server.js"]

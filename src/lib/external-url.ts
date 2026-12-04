/**
 * Turn stored link text into an absolute href.
 *
 * Editors often paste `www.ejemplo.com` without a scheme. A bare host is a
 * relative URL, so the browser opens `/startups/www.ejemplo.com`.
 */

const HOST_RE = /^(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?(?:[/?#]|$)/i

export function toExternalHref(
  raw: string | null | undefined,
): string | undefined {
  if (!raw) return undefined
  const trimmed = raw.trim()
  if (!trimmed) return undefined
  if (/^(mailto:|tel:)/i.test(trimmed)) return trimmed

  let candidate = trimmed
  if (candidate.startsWith('//')) candidate = `https:${candidate}`
  else if (!/^https?:\/\//i.test(candidate)) {
    if (!HOST_RE.test(candidate)) return undefined
    candidate = `https://${candidate}`
  }

  try {
    const url = new URL(candidate)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return undefined
    return url.toString()
  } catch {
    return undefined
  }
}

/** `jobs@ejemplo.com` or a URL, for job application links. */
export function contactHref(
  raw: string | null | undefined,
): string | undefined {
  if (!raw) return undefined
  const trimmed = raw.trim()
  if (!trimmed) return undefined
  if (/^mailto:/i.test(trimmed)) return trimmed
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return `mailto:${trimmed}`
  return toExternalHref(trimmed)
}

type SocialNetwork = 'x' | 'instagram' | 'github' | 'linkedin' | 'youtube'

const SOCIAL_HOSTS: Record<SocialNetwork, string[]> = {
  x: ['x.com', 'twitter.com'],
  instagram: ['instagram.com'],
  github: ['github.com'],
  linkedin: ['linkedin.com'],
  youtube: ['youtube.com', 'youtu.be'],
}

function hostnameOf(href: string): string | null {
  try {
    return new URL(href).hostname.replace(/^www\./, '')
  } catch {
    return null
  }
}

function matchesHost(href: string, hosts: string[]): boolean {
  const host = hostnameOf(href)
  return (
    host != null &&
    hosts.some((item) => host === item || host.endsWith(`.${item}`))
  )
}

/**
 * A social field is sometimes a handle (`operia`) and sometimes a full URL.
 * Prefixing every value builds `https://x.com/https://x.com/operia`.
 */
export function socialProfileUrl(
  network: SocialNetwork,
  raw: string | null | undefined,
): string | undefined {
  if (!raw) return undefined
  const trimmed = raw.trim()
  if (!trimmed) return undefined

  const direct = toExternalHref(trimmed)
  if (direct && matchesHost(direct, SOCIAL_HOSTS[network])) return direct
  if (direct && /:\/\//.test(trimmed)) return direct

  const handle = trimmed.replace(/^@/, '').replace(/^\/+/, '')
  if (!handle || /\s/.test(handle)) return undefined

  switch (network) {
    case 'x':
      return `https://x.com/${handle}`
    case 'instagram':
      return `https://instagram.com/${handle}`
    case 'github':
      return `https://github.com/${handle}`
    case 'linkedin':
      return handle.includes('/')
        ? `https://linkedin.com/${handle}`
        : `https://linkedin.com/in/${handle}`
    case 'youtube':
      return /^(channel\/|c\/|user\/|@)/i.test(trimmed.replace(/^\/+/, ''))
        ? `https://youtube.com/${trimmed.replace(/^\/+/, '')}`
        : `https://youtube.com/@${handle}`
  }
}

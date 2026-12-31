/* eslint-disable @next/next/no-img-element -- Plain <img> keeps the admin view free of next/image's loader; the source is allowlisted below. */
import {
  getMediaBaseUrl,
  MEDIA_CDN_HOST,
  toPublicMediaUrl,
} from '@/lib/media-url'

/**
 * Site users can only set their photo by signing in with Google or uploading
 * to our media bucket, but better-auth's update-user endpoint accepts any
 * string. Render only those two sources so a crafted URL can't make the
 * admin's browser call a third-party host.
 */
function allowedAvatarSrc(image: string | null): string | null {
  const normalized = toPublicMediaUrl(image)
  if (!normalized) return null

  let url: URL
  try {
    url = new URL(normalized)
  } catch {
    return null
  }

  const host = url.hostname
  if (url.protocol === 'https:') {
    if (
      host === 'googleusercontent.com' ||
      host.endsWith('.googleusercontent.com')
    ) {
      return url.toString()
    }
    if (host === MEDIA_CDN_HOST) return url.toString()
  }

  // Local dev serves media from MEDIA_URL (may be plain http on localhost).
  try {
    const media = new URL(getMediaBaseUrl())
    if (url.origin === media.origin) return url.toString()
  } catch {
    // MEDIA_URL is malformed: no extra origin to allow.
  }

  return null
}

export function Avatar({
  name,
  image,
  size = 32,
}: {
  name: string
  image: string | null
  size?: number
}) {
  const style = {
    width: size,
    height: size,
    borderRadius: '50%',
    flexShrink: 0,
  } as const

  const src = allowedAvatarSrc(image)

  if (src) {
    return (
      <img
        src={src}
        alt=""
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        style={{ ...style, objectFit: 'cover' }}
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      style={{
        ...style,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--theme-elevation-150)',
        color: 'var(--theme-elevation-700)',
        fontSize: size * 0.4,
        fontWeight: 600,
      }}
    >
      {name.trim().charAt(0).toUpperCase() || '?'}
    </span>
  )
}

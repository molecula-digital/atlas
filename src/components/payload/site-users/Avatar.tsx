/* eslint-disable @next/next/no-img-element -- Google avatar URLs are remote and not in next/image's allowlist. */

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

  if (image) {
    return (
      <img
        src={image}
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

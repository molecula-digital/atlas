/* eslint-disable @next/next/no-img-element -- Tiny static app icon; next/image adds nothing here. */

/** App icon at the start of the admin breadcrumbs (Payload's `graphics.Icon`). */
export default function AdminIcon() {
  return (
    <img
      className="atlas-icon"
      src="/favicon-96x96.png"
      alt="Tech Atlas"
      width={22}
      height={22}
    />
  )
}

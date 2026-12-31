/* eslint-disable @next/next/no-img-element -- Payload renders graphics outside next/image's layout; plain <img> keeps the wordmark static. */

/**
 * Wordmark on the admin login and other full-page screens. Both variants are
 * in the markup and CSS picks one from Payload's `data-theme` (the site's
 * AtlasLogo keys off the `.dark` class, which the admin doesn't set).
 */
export default function AdminLogo() {
  return (
    <span className="atlas-logo">
      <img
        className="atlas-logo__img atlas-logo__img--light"
        src="/atlas-light-bg.png"
        alt="Tech Atlas"
        width={406}
        height={109}
      />
      <img
        className="atlas-logo__img atlas-logo__img--dark"
        src="/atlas-dark-bg.png"
        alt=""
        aria-hidden="true"
        width={406}
        height={109}
      />
    </span>
  )
}

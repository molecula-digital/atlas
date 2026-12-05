'use client'

import { signOut } from '@/lib/auth-client'
import Link from 'next/link'
import Image from 'next/image'
import {
  Save,
  Loader2,
  CheckCircle,
  AlertCircle,
  LogOut,
  Globe,
  Camera,
  Trash2,
} from 'lucide-react'
import { useRef, type ReactNode } from 'react'
import { buttonVariants } from '@/components/ui/button-variants'
import { ArrowChip } from '@/components/ui/ArrowChip'
import { MarkdownEditor } from '@/components/ui/MarkdownEditor'
import { NEWSLETTER } from '@/config'
import { PROFILE_BIO_MAX_LENGTH, slugifyProfile } from '@/lib/profile-fields'
import { GitHubIcon, LinkedInIcon, XIcon } from '@/components/icons/SocialIcons'
import {
  CheckboxRow,
  Field,
  FormSection,
  HINT_CLASS,
  INPUT_CLASS,
} from '@/components/forms/fields'
import { useProfileForm } from './useProfileForm'

/** Label with a small muted icon (social networks). */
function IconLabel({
  icon: Icon,
  children,
}: {
  icon: (props: { className?: string }) => ReactNode
  children: ReactNode
}) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon className="size-3.5 text-muted" />
      {children}
    </span>
  )
}

export function ProfileForm() {
  const {
    session,
    profile,
    setField,
    setPublic,
    loading,
    saving,
    saved,
    error,
    save,
    uploadPhoto,
    removePhoto,
    uploadingPhoto,
    photoError,
    showPublicLink,
    publishedSlug,
  } = useProfileForm()
  const photoInputRef = useRef<HTMLInputElement>(null)

  if (loading) {
    return (
      <div className="max-w-xl animate-pulse space-y-5" aria-hidden="true">
        {[1, 2, 3].map((section) => (
          <div
            key={section}
            className="space-y-4 rounded-2xl border border-border bg-card p-5"
          >
            <div className="h-4 w-32 rounded-full bg-elevated" />
            <div className="h-11 rounded-xl bg-elevated" />
            <div className="h-11 rounded-xl bg-elevated" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="@container w-full max-w-xl">
      <FormSection
        className="md:p-5"
        title="Información personal"
        description="Datos básicos que aparecen en tu perfil."
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative shrink-0 self-center sm:self-auto">
            <div className="flex size-20 items-center justify-center overflow-hidden rounded-full border border-border bg-card text-2xl font-semibold text-accent">
              {profile.photo ? (
                <Image
                  src={profile.photo}
                  alt={profile.name || 'Foto de perfil'}
                  width={80}
                  height={80}
                  className="size-full object-cover"
                />
              ) : (
                (profile.name || session?.user?.name || '?')
                  .charAt(0)
                  .toUpperCase()
              )}
            </div>
            {uploadingPhoto && (
              <div className="absolute inset-0 flex items-center justify-center rounded-full bg-background/70">
                <Loader2 className="size-5 animate-spin text-accent" />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-2.5 text-center sm:text-left">
            <p className="text-[13px] leading-5 text-muted">
              Foto de perfil (JPEG, PNG, WebP o GIF · máx. 5 MB). Se muestra en
              /personas.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <input
                ref={photoInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  e.target.value = ''
                  if (file) void uploadPhoto(file)
                }}
              />
              <button
                type="button"
                disabled={uploadingPhoto}
                onClick={() => photoInputRef.current?.click()}
                className={buttonVariants({ variant: 'secondary', size: 'sm' })}
              >
                {uploadingPhoto ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Camera className="size-3.5" />
                )}
                {profile.photo ? 'Cambiar foto' : 'Subir foto'}
              </button>
              {profile.photo && (
                <button
                  type="button"
                  disabled={uploadingPhoto}
                  onClick={() => void removePhoto()}
                  className={buttonVariants({ variant: 'danger', size: 'sm' })}
                >
                  <Trash2 className="size-3.5" />
                  Quitar
                </button>
              )}
            </div>
            {photoError && (
              <p className="flex items-center justify-center gap-1.5 text-[13px] text-red-600 sm:justify-start dark:text-red-400">
                <AlertCircle className="size-3.5 shrink-0" />
                {photoError}
              </p>
            )}
          </div>
        </div>

        <Field label="Nombre">
          <input
            className={INPUT_CLASS}
            value={profile.name}
            onChange={(e) => setField('name', e.target.value)}
            placeholder="Tu nombre completo"
          />
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Cargo">
            <input
              className={INPUT_CLASS}
              value={profile.title}
              onChange={(e) => setField('title', e.target.value)}
              placeholder="ej. Ingeniero de Software"
            />
          </Field>
          <Field label="Empresa">
            <input
              className={INPUT_CLASS}
              value={profile.company}
              onChange={(e) => setField('company', e.target.value)}
              placeholder="ej. Atlas Tech"
            />
          </Field>
        </div>
      </FormSection>

      <FormSection
        className="md:p-5"
        title="Sobre ti"
        description="Biografía en Markdown. Se muestra en tu perfil público."
      >
        <MarkdownEditor
          id="profile-bio"
          value={profile.bio}
          onChange={(next) => setField('bio', next)}
          maxLength={PROFILE_BIO_MAX_LENGTH}
          rows={6}
          placeholder={
            'Cuéntale a la comunidad en qué trabajas.\n\nPuedes usar **negritas**, *cursivas*, listas y [enlaces](https://…).'
          }
          hint="Markdown · se muestra en /personas"
        />
      </FormSection>

      <FormSection
        className="md:p-5"
        title="Contacto y redes"
        description="Correo y teléfono para tu tarjeta Wallet (no se publican en /personas). Los enlaces sí aparecen en tu perfil."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            label="Correo"
            hint="Por defecto tu correo de inicio de sesión."
          >
            <input
              className={INPUT_CLASS}
              type="email"
              value={profile.email}
              onChange={(e) => setField('email', e.target.value)}
              placeholder="tu@email.com"
            />
          </Field>
          <Field label="Teléfono">
            <input
              className={INPUT_CLASS}
              type="tel"
              value={profile.phone}
              onChange={(e) => setField('phone', e.target.value)}
              placeholder="+52 667 123 4567"
            />
          </Field>
        </div>

        <div className="grid gap-4">
          <Field label={<IconLabel icon={Globe}>Sitio web</IconLabel>}>
            <input
              className={INPUT_CLASS}
              value={profile.website}
              onChange={(e) => setField('website', e.target.value)}
              placeholder="hola.com"
            />
          </Field>
          <Field label={<IconLabel icon={LinkedInIcon}>LinkedIn</IconLabel>}>
            <input
              className={INPUT_CLASS}
              value={profile.linkedin}
              onChange={(e) => setField('linkedin', e.target.value)}
              placeholder="linkedin.com/in/you"
            />
          </Field>
          <Field label={<IconLabel icon={XIcon}>X / Twitter</IconLabel>}>
            <input
              className={INPUT_CLASS}
              value={profile.x}
              onChange={(e) => setField('x', e.target.value)}
              placeholder="@handle"
            />
          </Field>
          <Field label={<IconLabel icon={GitHubIcon}>GitHub</IconLabel>}>
            <input
              className={INPUT_CLASS}
              value={profile.github}
              onChange={(e) => setField('github', e.target.value)}
              placeholder="username"
            />
          </Field>
        </div>
      </FormSection>

      <FormSection
        className="md:p-5"
        title="Newsletter"
        description="Correos del ecosistema tech de Sinaloa. Máximo uno al mes."
      >
        <CheckboxRow
          checked={profile.newsletterEnabled}
          onChange={(checked) => setField('newsletterEnabled', checked)}
          title={NEWSLETTER.profileLabel}
          description={NEWSLETTER.profileHint}
        />
      </FormSection>

      <FormSection
        className="md:p-5"
        title="Visibilidad"
        description="Controla si tu perfil aparece en el directorio de personas."
      >
        <CheckboxRow
          checked={profile.isPublic}
          onChange={(checked) => setPublic(checked)}
          title="Perfil público"
          description="Aparece en /personas. Desactivado por defecto. No publica tu correo ni teléfono."
        />

        {profile.isPublic && (
          <Field
            htmlFor="profile-slug"
            label="Slug público"
            required
            hint="Obligatorio. Solo minúsculas, números y guiones. Guarda para publicar."
          >
            <div className="flex min-w-0 items-center overflow-hidden rounded-xl border border-input-border bg-background transition-colors focus-within:border-accent">
              <span className="shrink-0 border-r border-border bg-elevated px-3 py-2.5 font-mono text-xs text-muted">
                /personas/
              </span>
              <input
                id="profile-slug"
                className="block w-full min-w-0 bg-transparent px-3 py-2.5 text-base text-primary placeholder:text-muted focus:outline-hidden sm:text-sm"
                value={profile.slug}
                onChange={(e) =>
                  setField('slug', slugifyProfile(e.target.value))
                }
                placeholder="tu-nombre"
                required
              />
            </div>
          </Field>
        )}

        {profile.isPublic &&
          (showPublicLink ? (
            <Link
              href={`/personas/${publishedSlug}`}
              target="_blank"
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              Ver perfil público
              <ArrowChip external className="size-5" />
            </Link>
          ) : (
            <p className={HINT_CLASS}>
              Guarda el perfil para publicar el enlace en{' '}
              <span className="font-mono text-xs">
                /personas/{profile.slug || '…'}
              </span>
            </p>
          ))}
      </FormSection>

      <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-[-0.01em] text-primary">
            Cuenta
          </h2>
          <p className="mt-1 truncate text-sm text-muted">
            Google
            {session?.user?.email ? ` · ${session.user.email}` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={() => signOut()}
          className={buttonVariants({ variant: 'danger', size: 'md' })}
        >
          <LogOut className="size-4" />
          Cerrar sesión
        </button>
      </section>

      <div className="sticky bottom-3 z-20 mt-5 flex flex-col gap-3 rounded-2xl border border-border bg-card px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        {error ? (
          <span
            role="alert"
            className="flex min-w-0 items-center gap-1.5 text-[13px] text-red-600 dark:text-red-400"
          >
            <AlertCircle className="size-3.5 shrink-0" /> {error}
          </span>
        ) : (
          <p className="font-mono text-xs lowercase text-muted">
            {saved ? 'cambios guardados' : 'los cambios se guardan al pulsar'}
          </p>
        )}
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className={buttonVariants({
            variant: 'accent',
            size: 'md',
            className: 'shrink-0',
          })}
        >
          {saving ? (
            <Loader2 className="size-4 animate-spin" />
          ) : saved ? (
            <CheckCircle className="size-4" />
          ) : (
            <Save className="size-4" />
          )}
          {saving ? 'Guardando…' : saved ? 'Guardado' : 'Guardar perfil'}
        </button>
      </div>
    </div>
  )
}

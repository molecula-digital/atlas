'use client'

import { useParams, useRouter } from 'next/navigation'
import { AuthGuard } from '@/components/auth/AuthGuard'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { EntryBadge } from '@/components/entries/EntryBadge'
import { XCircle, Save, Loader2 } from 'lucide-react'
import {
  SINALOA_CITIES,
  STAGE_OPTIONS,
  TEAM_SIZE_OPTIONS,
  SECTOR_OPTIONS,
  MEETUP_FREQUENCY_OPTIONS,
  BUSINESS_MODEL_OPTIONS,
  ENTRY_TYPE_CONFIG,
  isStartupLike,
} from '@/config'
import { buttonVariants } from '@/components/ui/button-variants'
import {
  CheckboxRow,
  FILE_INPUT_CLASS,
  Field,
  FormActions,
  FormSection,
  INPUT_CLASS,
  ImagePreview,
  Notice,
  Select,
  TEXTAREA_CLASS,
  TagEditor,
} from '@/components/forms/fields'
import { useEntryEditor } from './useEntryEditor'

const cities = [
  { id: 'global', name: 'Global (sin ubicación específica)' },
  ...SINALOA_CITIES.map((m) => ({ id: m.id, name: m.name })),
]

const BREADCRUMB = [
  { label: 'Tu panel', href: '/dashboard' },
  { label: 'Mis registros', href: '/dashboard' },
  { label: 'Editar' },
]

export function EditEntryForm() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const {
    entry,
    loading,
    error,
    saving,
    saved,
    name,
    setName,
    tagline,
    setTagline,
    city,
    setCity,
    website,
    setWebsite,
    x,
    setX,
    instagram,
    setInstagram,
    linkedin,
    setLinkedin,
    github,
    setGithub,
    youtube,
    setYoutube,
    discord,
    setDiscord,
    telegram,
    setTelegram,
    tags,
    tagInput,
    setTagInput,
    addTag,
    removeTag,
    foundedYear,
    setFoundedYear,
    stage,
    setStage,
    teamSize,
    setTeamSize,
    sector,
    setSector,
    technologies,
    setTechnologies,
    hiring,
    setHiring,
    hiringUrl,
    setHiringUrl,
    businessModel,
    setBusinessModel,
    memberCount,
    setMemberCount,
    meetupFrequency,
    setMeetupFrequency,
    role,
    setRole,
    company,
    setCompany,
    email,
    setEmail,
    portfolio,
    setPortfolio,
    availableForHire,
    setAvailableForHire,
    availableForMentoring,
    setAvailableForMentoring,
    bodyMarkdown,
    setBodyMarkdown,
    logoPreview,
    hasNewLogo,
    selectLogo,
    resetLogo,
    coverPreview,
    hasNewCover,
    selectCover,
    resetCover,
    uploadingImages,
    uploadError,
    logoRef,
    coverRef,
    handleSave,
  } = useEntryEditor(id)

  // Section numbers for the mono labels; the type-specific section is
  // optional, so the ones after it shift.
  const hasDetails = entry
    ? isStartupLike(entry.entryType) ||
      entry.entryType === 'community' ||
      entry.entryType === 'person'
    : false
  const num = (n: number) => String(n).padStart(2, '0')
  const socialNum = num(hasDetails ? 5 : 4)
  const tagsNum = num(hasDetails ? 6 : 5)

  return (
    <AuthGuard>
      <div className="mx-auto max-w-4xl pb-16">
        {loading && (
          <div className="animate-pulse space-y-6" aria-hidden="true">
            <div className="h-3 w-48 rounded-full bg-elevated" />
            <div className="h-10 w-72 max-w-full rounded-xl bg-elevated" />
            <div className="h-64 rounded-2xl bg-elevated" />
          </div>
        )}

        {error && !loading && (
          <>
            <PageHeader breadcrumb={BREADCRUMB} title="Editar entrada" />
            <EmptyState
              icon={XCircle}
              title="No pudimos cargar la entrada"
              subtitle={error}
              className="rounded-2xl border border-border bg-card py-14"
              action={
                <button
                  type="button"
                  onClick={() => router.push('/dashboard')}
                  className={buttonVariants({ variant: 'primary', size: 'md' })}
                >
                  Volver a tu panel
                </button>
              }
            />
          </>
        )}

        {!loading && !error && entry && (
          <>
            <PageHeader
              breadcrumb={BREADCRUMB}
              label="editar entrada"
              title={entry.name || 'Editar entrada'}
              description={
                <span className="flex flex-wrap items-center gap-2">
                  <EntryBadge entryType={entry.entryType} />
                  <span className="font-mono text-xs lowercase text-muted">
                    /{ENTRY_TYPE_CONFIG[entry.entryType]?.slug}/{entry.slug}
                  </span>
                </span>
              }
              className="pb-8 md:pb-10"
            />

            {(entry.moderationNote && entry._status === 'draft') || saved ? (
              <div className="mb-8 space-y-3">
                {entry.moderationNote && entry._status === 'draft' && (
                  <Notice
                    tone="error"
                    icon={XCircle}
                    title="Nota de moderación"
                  >
                    {entry.moderationNote}
                  </Notice>
                )}
                {saved && (
                  <Notice
                    tone="success"
                    title="Cambios guardados"
                    role="status"
                  >
                    Tu entrada ha sido actualizada y será revisada nuevamente
                    por el equipo de moderación.
                  </Notice>
                )}
              </div>
            ) : null}

            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleSave()
              }}
              className="@container"
            >
              {/* ── Images ── */}
              <FormSection
                label="01 / imágenes"
                title="Imágenes"
                description="Logo y portada de tu entrada en el directorio."
              >
                <Field label="Logo">
                  {logoPreview && !hasNewLogo && (
                    <span className="mb-3 block">
                      <ImagePreview
                        src={logoPreview}
                        alt="Logo actual"
                        variant="logo"
                      />
                    </span>
                  )}
                  <input
                    ref={logoRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={(e) => selectLogo(e.target.files?.[0])}
                    className={FILE_INPUT_CLASS}
                  />
                </Field>
                {hasNewLogo && logoPreview && (
                  <ImagePreview
                    src={logoPreview}
                    alt="Vista previa del logo"
                    variant="logo"
                    unoptimized
                    onRemove={resetLogo}
                    removeLabel="Descartar logo nuevo"
                  />
                )}
                <Field label="Imagen de portada">
                  {coverPreview && !hasNewCover && (
                    <span className="mb-3 block">
                      <ImagePreview
                        src={coverPreview}
                        alt="Portada actual"
                        variant="cover"
                      />
                    </span>
                  )}
                  <input
                    ref={coverRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={(e) => selectCover(e.target.files?.[0])}
                    className={FILE_INPUT_CLASS}
                  />
                </Field>
                {hasNewCover && coverPreview && (
                  <ImagePreview
                    src={coverPreview}
                    alt="Vista previa de la portada"
                    variant="cover"
                    unoptimized
                    onRemove={resetCover}
                    removeLabel="Descartar portada nueva"
                  />
                )}
                {uploadError && (
                  <Notice tone="error" role="alert">
                    {uploadError}
                  </Notice>
                )}
              </FormSection>

              {/* ── Basic info ── */}
              <FormSection label="02 / información" title="Información básica">
                <Field label="Nombre" required>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field label="Tagline">
                  <input
                    type="text"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    placeholder="Una frase corta descriptiva"
                    className={INPUT_CLASS}
                  />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Municipio" required>
                    <Select
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                    >
                      <option value="">Selecciona un municipio</option>
                      {cities.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Sitio web">
                    <input
                      type="url"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      placeholder="https://tu-sitio.com"
                      className={INPUT_CLASS}
                    />
                  </Field>
                </div>
              </FormSection>

              {/* ── Body (Markdown) ── */}
              <FormSection
                label="03 / descripción"
                title="Descripción"
                description="El contenido principal de tu entrada."
              >
                <Field
                  label="Contenido (Markdown)"
                  hint="Soporta: encabezados (#), **negritas**, *cursivas*, `código`, [enlaces](url), listas (- o 1.)"
                >
                  <textarea
                    value={bodyMarkdown}
                    onChange={(e) => setBodyMarkdown(e.target.value)}
                    rows={8}
                    placeholder="Describe tu entrada en detalle. Puedes usar Markdown: **negritas**, *cursivas*, ## encabezados, - listas, [enlaces](url)"
                    className={TEXTAREA_CLASS}
                  />
                </Field>
              </FormSection>

              {/* ── Type-specific: Startup-like ── */}
              {isStartupLike(entry.entryType) && (
                <FormSection label="04 / detalles" title="Detalles">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Sector">
                      <Select
                        value={sector}
                        onChange={(e) => setSector(e.target.value)}
                      >
                        <option value="">Selecciona</option>
                        {SECTOR_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="Año de fundación">
                      <input
                        type="number"
                        value={foundedYear}
                        onChange={(e) => setFoundedYear(e.target.value)}
                        placeholder="2024"
                        min="1900"
                        max="2100"
                        className={INPUT_CLASS}
                      />
                    </Field>
                    {entry.entryType === 'startup' && (
                      <Field label="Etapa">
                        <Select
                          value={stage}
                          onChange={(e) => setStage(e.target.value)}
                        >
                          <option value="">Selecciona</option>
                          {STAGE_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </Select>
                      </Field>
                    )}
                    <Field label="Tamaño del equipo">
                      <Select
                        value={teamSize}
                        onChange={(e) => setTeamSize(e.target.value)}
                      >
                        <option value="">Selecciona</option>
                        {TEAM_SIZE_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="Modelo de negocio">
                      <Select
                        value={businessModel}
                        onChange={(e) => setBusinessModel(e.target.value)}
                      >
                        <option value="">Selecciona</option>
                        {BUSINESS_MODEL_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </Select>
                    </Field>
                  </div>
                  <Field label="Tecnologías" hint="Separadas por coma.">
                    <input
                      type="text"
                      value={technologies}
                      onChange={(e) => setTechnologies(e.target.value)}
                      placeholder="ej. React, Python, AWS"
                      className={INPUT_CLASS}
                    />
                  </Field>
                  <CheckboxRow
                    id="hiring"
                    checked={hiring}
                    onChange={setHiring}
                    title="Está contratando"
                  />
                  {hiring && (
                    <Field label="URL de vacantes">
                      <input
                        type="url"
                        value={hiringUrl}
                        onChange={(e) => setHiringUrl(e.target.value)}
                        placeholder="https://tu-empresa.com/careers"
                        className={INPUT_CLASS}
                      />
                    </Field>
                  )}
                </FormSection>
              )}

              {/* ── Type-specific: Community ── */}
              {entry.entryType === 'community' && (
                <FormSection
                  label="04 / comunidad"
                  title="Detalles de comunidad"
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Número de miembros">
                      <input
                        type="number"
                        value={memberCount}
                        onChange={(e) => setMemberCount(e.target.value)}
                        placeholder="100"
                        className={INPUT_CLASS}
                      />
                    </Field>
                    <Field label="Frecuencia de meetups">
                      <Select
                        value={meetupFrequency}
                        onChange={(e) => setMeetupFrequency(e.target.value)}
                      >
                        <option value="">Selecciona</option>
                        {MEETUP_FREQUENCY_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </Select>
                    </Field>
                  </div>
                </FormSection>
              )}

              {/* ── Type-specific: Person ── */}
              {entry.entryType === 'person' && (
                <FormSection label="04 / perfil" title="Perfil profesional">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Rol">
                      <input
                        type="text"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        placeholder="ej. Frontend Developer, CTO"
                        className={INPUT_CLASS}
                      />
                    </Field>
                    <Field label="Empresa">
                      <input
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Empresa actual"
                        className={INPUT_CLASS}
                      />
                    </Field>
                    <Field label="Email de contacto">
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="tu@email.com"
                        className={INPUT_CLASS}
                      />
                    </Field>
                    <Field label="Portafolio">
                      <input
                        type="url"
                        value={portfolio}
                        onChange={(e) => setPortfolio(e.target.value)}
                        placeholder="https://tu-portafolio.com"
                        className={INPUT_CLASS}
                      />
                    </Field>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <CheckboxRow
                      id="availableForHire"
                      checked={availableForHire}
                      onChange={setAvailableForHire}
                      title="Disponible para contratación"
                    />
                    <CheckboxRow
                      id="availableForMentoring"
                      checked={availableForMentoring}
                      onChange={setAvailableForMentoring}
                      title="Disponible para mentoría"
                    />
                  </div>
                </FormSection>
              )}

              {/* ── Social links ── */}
              <FormSection
                label={`${socialNum} / redes`}
                title="Redes sociales"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="X (Twitter)">
                    <input
                      type="text"
                      value={x}
                      onChange={(e) => setX(e.target.value)}
                      placeholder="@usuario"
                      className={INPUT_CLASS}
                    />
                  </Field>
                  <Field label="Instagram">
                    <input
                      type="text"
                      value={instagram}
                      onChange={(e) => setInstagram(e.target.value)}
                      placeholder="@usuario"
                      className={INPUT_CLASS}
                    />
                  </Field>
                  <Field label="LinkedIn">
                    <input
                      type="url"
                      value={linkedin}
                      onChange={(e) => setLinkedin(e.target.value)}
                      placeholder="https://linkedin.com/in/usuario"
                      className={INPUT_CLASS}
                    />
                  </Field>
                  <Field label="GitHub">
                    <input
                      type="text"
                      value={github}
                      onChange={(e) => setGithub(e.target.value)}
                      placeholder="usuario"
                      className={INPUT_CLASS}
                    />
                  </Field>
                  <Field label="YouTube">
                    <input
                      type="url"
                      value={youtube}
                      onChange={(e) => setYoutube(e.target.value)}
                      placeholder="https://youtube.com/@canal"
                      className={INPUT_CLASS}
                    />
                  </Field>
                  {entry.entryType === 'community' && (
                    <>
                      <Field label="Discord">
                        <input
                          type="url"
                          value={discord}
                          onChange={(e) => setDiscord(e.target.value)}
                          placeholder="https://discord.gg/..."
                          className={INPUT_CLASS}
                        />
                      </Field>
                      <Field label="Telegram">
                        <input
                          type="url"
                          value={telegram}
                          onChange={(e) => setTelegram(e.target.value)}
                          placeholder="https://t.me/..."
                          className={INPUT_CLASS}
                        />
                      </Field>
                    </>
                  )}
                </div>
              </FormSection>

              {/* ── Tags ── */}
              <FormSection
                label={`${tagsNum} / etiquetas`}
                title="Etiquetas"
                description="Agrega hasta 10 etiquetas descriptivas."
              >
                <TagEditor
                  tags={tags}
                  input={tagInput}
                  onInputChange={setTagInput}
                  onAdd={addTag}
                  onRemove={removeTag}
                />
              </FormSection>

              {/* ── Submit ── */}
              <FormActions>
                <button
                  type="button"
                  onClick={() => router.push('/dashboard')}
                  className={buttonVariants({ variant: 'ghost', size: 'md' })}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingImages || !name.trim() || !city}
                  className={buttonVariants({
                    variant: 'accent',
                    size: 'md',
                  })}
                >
                  {saving || uploadingImages ? (
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Save className="size-4" aria-hidden="true" />
                  )}
                  {uploadingImages
                    ? 'Subiendo imágenes…'
                    : saving
                      ? 'Guardando…'
                      : 'Guardar cambios'}
                </button>
              </FormActions>
            </form>
          </>
        )}
      </div>
    </AuthGuard>
  )
}

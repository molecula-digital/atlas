import { Newspaper, Briefcase, Building2, CalendarDays } from 'lucide-react'

const QUICK_ACTIONS = [
  {
    label: 'Noticia',
    description: 'Artículos, noticias y actualizaciones',
    href: '/admin/collections/news/create',
    Icon: Newspaper,
    iconBg: '#dbeafe',
    iconColor: '#2563eb',
  },
  {
    label: 'Empleo',
    description: 'Ofertas de empleo y oportunidades',
    href: '/admin/collections/jobs/create',
    Icon: Briefcase,
    iconBg: '#fef3c7',
    iconColor: '#d97706',
  },
  {
    label: 'Registro',
    description: 'Startups, empresas, comunidades y personas',
    href: '/admin/collections/entries/create',
    Icon: Building2,
    iconBg: '#dcfce7',
    iconColor: '#16a34a',
  },
  {
    label: 'Evento',
    description: 'Eventos y meetups de la comunidad',
    href: '/admin/collections/events/create',
    Icon: CalendarDays,
    iconBg: '#ede9fe',
    iconColor: '#7c3aed',
  },
]

export function QuickActions() {
  return (
    <div style={{ marginBottom: '32px' }}>
      <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '12px' }}>
        Acciones rápidas
      </h2>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: '12px',
        }}
      >
        {QUICK_ACTIONS.map(
          ({ label, description, href, Icon, iconBg, iconColor }) => (
            <a
              key={href}
              href={href}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '16px',
                borderRadius: '10px',
                background: 'var(--theme-elevation-50)',
                color: 'var(--theme-text)',
                textDecoration: 'none',
                border: '1px solid var(--theme-elevation-150)',
                transition: 'background 0.15s, border-color 0.15s',
              }}
            >
              <div
                style={{
                  flexShrink: 0,
                  width: '42px',
                  height: '42px',
                  borderRadius: '10px',
                  background: iconBg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon size={20} color={iconColor} />
              </div>
              <div>
                <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                  {label}
                </div>
                <div
                  style={{
                    fontSize: '0.75rem',
                    color: 'var(--theme-elevation-500)',
                    marginTop: '2px',
                    lineHeight: 1.3,
                  }}
                >
                  {description}
                </div>
              </div>
            </a>
          ),
        )}
      </div>
    </div>
  )
}

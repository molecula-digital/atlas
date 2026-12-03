import {
  Briefcase,
  CalendarDays,
  FolderOpen,
  Home,
  Images,
  Map,
  Newspaper,
  type LucideIcon,
} from 'lucide-react'
import { ENTRY_TYPE_CONFIG, ENTRY_TYPES, type AtlasEntryType } from '@/config'
import { ENTRY_TYPE_ICON_MAP } from '@/lib/icons'
import { ENTRY_TYPE_ICON_CLASS } from '@/lib/entry-type-style'

export interface NavItem {
  href: string
  label: string
  icon: LucideIcon
}

/** Sidebar "Explorar" group, in order. */
export const EXPLORE_NAV: NavItem[] = [
  { href: '/', label: 'Inicio', icon: Home },
  { href: '/directorio', label: 'Directorio', icon: FolderOpen },
  { href: '/#map', label: 'Mapa', icon: Map },
  { href: '/eventos', label: 'Eventos', icon: CalendarDays },
  { href: '/noticias', label: 'Noticias', icon: Newspaper },
  { href: '/empleos', label: 'Empleos', icon: Briefcase },
  { href: '/comunidad', label: 'Comunidad', icon: Images },
]

export interface CategoryNavItem extends NavItem {
  type: AtlasEntryType
  iconClassName: string
}

/** Sidebar "Categorías" group: one row per entry type. */
export const CATEGORY_NAV: CategoryNavItem[] = ENTRY_TYPES.map((type) => {
  const config = ENTRY_TYPE_CONFIG[type]
  return {
    type,
    href: `/${config.slug}`,
    label: config.labelPlural,
    icon: ENTRY_TYPE_ICON_MAP[config.icon] ?? FolderOpen,
    iconClassName: ENTRY_TYPE_ICON_CLASS[type],
  }
})

/** Whether a nav href is exactly the current route (`aria-current="page"`). */
export function isNavExact(href: string, pathname: string): boolean {
  return !href.includes('#') && pathname === href
}

/** Whether a nav href is the current route or a parent of it. Hash links are never active. */
export function isNavActive(href: string, pathname: string): boolean {
  if (href.includes('#')) return false
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

import type { CollectionConfig } from 'payload'
import { isAdminOrEditor, publishedOrAuthenticated } from '../access/roles'
import {
  revalidateEntry,
  revalidateEntryDelete,
} from './hooks/revalidateOnPublish'
import { getPayloadPreviewUrl } from '../lib/payload-preview'
import { slugify } from '../lib/slug'
import { NEWS_CATEGORY_OPTIONS } from '../lib/news-categories'

export const News: CollectionConfig = {
  slug: 'news',
  labels: { singular: 'Noticia', plural: 'Noticias' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'author', '_status', 'publishDate'],
    listSearchableFields: ['title', 'excerpt'],
    description:
      'Publica artículos, noticias y actualizaciones para la comunidad de Atlas Tech',
    preview: (doc) => getPayloadPreviewUrl('news', doc),
  },
  access: {
    create: isAdminOrEditor,
    read: publishedOrAuthenticated,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  versions: {
    drafts: {
      autosave: false,
    },
  },
  hooks: {
    afterChange: [revalidateEntry],
    afterDelete: [revalidateEntryDelete],
  },
  fields: [
    {
      name: 'slug',
      label: 'Slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        position: 'sidebar',
        description:
          'Se genera a partir del título si se deja vacío. Solo usa letras sin acentos, números y guiones.',
      },
      hooks: {
        beforeValidate: [
          ({ value, siblingData }) => {
            const source = value || siblingData?.title
            return typeof source === 'string' ? slugify(source) : value
          },
        ],
      },
    },
    {
      name: 'author',
      label: 'Autor',
      type: 'relationship',
      relationTo: 'users',
      admin: { position: 'sidebar' },
    },
    {
      name: 'publishDate',
      label: 'Fecha de publicación',
      type: 'date',
      required: true,
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly' } },
    },
    {
      name: 'category',
      label: 'Categoría',
      type: 'select',
      options: NEWS_CATEGORY_OPTIONS,
      index: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'featured',
      label: 'Destacada',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Contenido',
          fields: [
            {
              name: 'title',
              label: 'Título',
              type: 'text',
              required: true,
            },
            {
              name: 'excerpt',
              label: 'Extracto',
              type: 'textarea',
              admin: {
                description:
                  'Resumen corto para listados y SEO (máx. 200 caracteres)',
              },
              maxLength: 200,
            },
            {
              name: 'coverImage',
              label: 'Imagen de portada',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'body',
              label: 'Contenido',
              type: 'richText',
              required: true,
            },
            {
              name: 'source',
              label: 'Fuente',
              type: 'group',
              admin: {
                description:
                  'Medio original de la nota. Se muestra como enlace en la página; ya no hace falta escribir "Fuente:" en el contenido.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'name',
                      label: 'Medio',
                      type: 'text',
                      admin: { width: '40%', placeholder: 'Noroeste' },
                    },
                    {
                      name: 'url',
                      label: 'URL de la nota',
                      type: 'text',
                      admin: { width: '60%', placeholder: 'https://…' },
                      validate: (value: unknown) =>
                        !value ||
                        (typeof value === 'string' &&
                          /^https?:\/\//i.test(value)) ||
                        'Debe empezar con http:// o https://',
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Etiquetas',
          fields: [
            {
              name: 'tags',
              label: 'Etiquetas',
              type: 'array',
              maxRows: 10,
              fields: [
                {
                  name: 'tag',
                  label: 'Etiqueta',
                  type: 'text',
                  required: true,
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}

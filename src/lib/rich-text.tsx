import type { JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'

/**
 * Lexical converters that push every heading down `offset` levels (capped at
 * h6). User-authored content renders inside a card or page that already owns
 * the h1/h2, so its own headings must nest below it instead of competing.
 */
export function shiftedHeadings(offset: number): JSXConvertersFunction {
  return ({ defaultConverters }) => ({
    ...defaultConverters,
    heading: ({ node, nodesToJSX }) => {
      const level = Math.min(6, Number(node.tag.slice(1)) + offset)
      const Tag = `h${level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
      return <Tag>{nodesToJSX({ nodes: node.children })}</Tag>
    },
  })
}

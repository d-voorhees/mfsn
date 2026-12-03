import {defineField, defineType} from 'sanity'

// Singleton: exactly one of these should ever exist. Enforced in
// sanity.config.ts (custom desk structure item + restricted document
// actions), not by anything in this schema file itself.
export default defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  description: 'Global, site-wide content: logo, navigation, footer, 404 page, and default SEO.',
  fields: [
    defineField({name: 'siteName', title: 'Site name', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'logo', title: 'Logo', type: 'imageWithAlt', validation: (rule) => rule.required()}),
    defineField({
      name: 'navigation',
      title: 'Primary navigation',
      type: 'array',
      of: [{type: 'navigationItem'}],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: 'footer',
      title: 'Footer',
      type: 'object',
      fields: [
        defineField({name: 'contactPhone', title: 'Contact phone', type: 'string'}),
        defineField({name: 'contactEmail', title: 'Contact email', type: 'string'}),
        defineField({
          name: 'locationText',
          title: 'Location text',
          type: 'string',
          description: 'e.g. "Bradenton, Florida".',
        }),
        defineField({
          name: 'copyrightText',
          title: 'Copyright text',
          type: 'string',
          description: 'e.g. "Copyright © 2026 All rights reserved - Manatee Food Security Network".',
        }),
        defineField({name: 'legalLinks', title: 'Legal links', type: 'array', of: [{type: 'link'}]}),
      ],
    }),
    defineField({
      name: 'notFoundHeroImage',
      title: '404 hero image',
      type: 'imageWithAlt',
      description: 'Choose a photo for the Page not found screen. Leave blank to use the default food distribution photo.',
    }),
    defineField({
      name: 'notFoundCopy',
      title: '404 page text',
      type: 'object',
      description: 'Leave any field blank to use the default wording.',
      fields: [
        defineField({name: 'heading', title: 'Heading', type: 'string'}),
        defineField({name: 'message', title: 'Message', type: 'text', rows: 2}),
        defineField({name: 'searchLabel', title: 'Search link label', type: 'string'}),
        defineField({name: 'homeLabel', title: 'Home link label', type: 'string'}),
      ],
    }),
    defineField({name: 'defaultSeo', title: 'Default SEO', type: 'seo'}),
  ],
  preview: {
    select: {title: 'siteName'},
  },
})

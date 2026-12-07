import {defineField, defineType} from 'sanity'
import {bodyBlock} from '../shared/bodyBlock'

export default defineType({
  name: 'richTextSection',
  title: 'Rich Text Section',
  type: 'object',
  description:
    'Standalone narrative content with an optional full-width image, icon, eyebrow, and heading above the body copy.',
  fields: [
    defineField({
      name: 'fullWidthImage',
      title: 'Full-width image',
      type: 'imageWithAlt',
      description: 'Optional image shown above the heading and text, using the same width set in Section settings.',
    }),
    defineField({
      name: 'icon',
      title: 'Icon image',
      type: 'imageWithAlt',
      description: 'Small optional icon shown above the heading. To remove it, open the image menu and choose Clear field.',
    }),
    defineField({name: 'eyebrow', title: 'Eyebrow', type: 'string'}),
    defineField({name: 'heading', title: 'Heading', type: 'string'}),
    defineField({
      name: 'proseStyle',
      title: 'Prose style',
      type: 'string',
      description: 'Each option maps to a distinct paragraph treatment already defined in the site’s CSS.',
      options: {
        list: [
          {title: 'Default', value: 'default'},
          {title: 'Quote (large, centered)', value: 'quote'},
          {title: 'Lead-in (bold, larger)', value: 'lead'},
          {title: 'Spotlight (eyebrow/title/intro combo)', value: 'spotlight'},
        ],
      },
      initialValue: 'default',
    }),
    defineField({
      name: 'body',
      title: 'Body',
      type: 'array',
      of: [bodyBlock],
      description: 'Leave empty when using "Columns" below instead for a two-column heading+list layout.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'columns',
      title: 'Columns',
      type: 'array',
      description: 'Optional two-column heading+list layout (e.g. the homepage Navigator Pilot Program outcomes). Used instead of "Body" when present.',
      of: [
        {
          type: 'object',
          name: 'richTextColumn',
          title: 'Column',
          fields: [
            defineField({name: 'headingText', title: 'Heading', type: 'string'}),
            defineField({
              name: 'headingTag',
              title: 'Heading tag',
              type: 'string',
              options: {list: [{title: 'H3', value: 'h3'}, {title: 'H4', value: 'h4'}]},
              initialValue: 'h4',
            }),
            defineField({
              name: 'body',
              title: 'Body',
              type: 'array',
              of: [bodyBlock],
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {select: {title: 'headingText'}},
        },
      ],
    }),
    defineField({
      name: 'caveatText',
      title: 'Caveat text',
      type: 'text',
      rows: 2,
      description: 'Optional small note shown after the body, e.g. a data-caveat disclaimer.',
    }),
    defineField({
      name: 'mapEmbed',
      title: 'Map embed',
      type: 'mapEmbed',
      description: 'Optional. Only for sections that embed the Google Maps food-access map.',
    }),
    defineField({name: 'actions', title: 'Actions', type: 'array', of: [{type: 'action'}]}),
    defineField({name: 'settings', title: 'Section settings', type: 'sectionSettings'}),
  ],
  preview: {
    select: {heading: 'heading', eyebrow: 'eyebrow', body: 'body', columns: 'columns.0.headingText'},
    prepare({heading, eyebrow, body, columns}) {
      // Sections often have no heading, so fall back to the first line of body text
      // so two rich text blocks in the same page can be told apart.
      const firstText = Array.isArray(body)
        ? body
            .find((b) => b?._type === 'block')
            ?.children?.map((c: {text?: string}) => c.text || '')
            .join('')
        : ''
      return {title: 'Rich Text', subtitle: heading || eyebrow || firstText || columns}
    },
  },
})

import {defineField, defineType} from 'sanity'
import {bodyBlock} from '../shared/bodyBlock'

type Parent = {mediaPosition?: string; proseStyle?: string; callout?: unknown; addList?: boolean} | undefined

// The renderer only shows the callout column when media position is "None"
// and a callout exists; fields it never reads in that layout are hidden.
const usesCallout = (p: Parent) => p?.mediaPosition === 'none' && Boolean(p.callout)

export default defineType({
  name: 'textImageSection',
  title: 'Text + Image Section',
  type: 'object',
  // Keep optional objects absent until an editor adds them. Sanity otherwise
  // initializes their nested fields even while the objects are hidden.
  initialValue: {callout: undefined},
  description:
    'A text column paired with an image on the left or right, or text alone when media position is "None" (e.g. the Unite Us / Member Connection join-instructions layout).',
  fields: [
    defineField({
      name: 'eyebrow',
      title: 'Eyebrow',
      type: 'string',
      description: 'Only shown with the Spotlight prose style.',
      hidden: ({parent}) => (parent as Parent)?.proseStyle !== 'spotlight' || usesCallout(parent as Parent),
    }),
    defineField({name: 'heading', title: 'Heading', type: 'string', validation: (rule) => rule.required()}),
    defineField({
      name: 'columnLayout',
      title: 'Desktop column widths',
      type: 'string',
      options: {
        layout: 'radio',
        list: [
          {title: 'Half and half', value: 'equal'},
          {title: 'One-third text, two-thirds photo', value: 'wideImage'},
        ],
      },
      initialValue: 'equal',
      hidden: ({parent}) => (parent as Parent)?.mediaPosition === 'none',
    }),
    defineField({
      name: 'verticalTextAlignment',
      title: 'Vertical text alignment',
      type: 'string',
      description: 'Align the text with the top or center of the image on desktop.',
      options: {
        layout: 'radio',
        list: [
          {title: 'Top', value: 'top'},
          {title: 'Center', value: 'center'},
        ],
      },
      initialValue: 'center',
      hidden: ({parent}) => (parent as Parent)?.mediaPosition === 'none',
    }),
    defineField({
      name: 'proseStyle',
      title: 'Prose style',
      type: 'string',
      description: '"Spotlight" applies the eyebrow/title/intro typography used by the homepage’s USF Data & Mapping and ALICE sections.',
      options: {
        list: [
          {title: 'Default', value: 'default'},
          {title: 'Spotlight (eyebrow/title/intro combo)', value: 'spotlight'},
        ],
      },
      initialValue: 'default',
      hidden: ({parent}) => usesCallout(parent as Parent),
    }),
    defineField({name: 'body', title: 'Body', type: 'array', of: [bodyBlock]}),
    defineField({
      name: 'image',
      title: 'Image',
      type: 'imageWithAlt',
      hidden: ({parent}) => (parent as Parent)?.mediaPosition === 'none',
    }),
    defineField({
      name: 'imageStyle',
      title: 'Image style',
      type: 'string',
      description: 'Each option maps to an existing image treatment in the site’s CSS.',
      options: {
        list: [
          {title: 'Natural (full graphic/photo, no crop)', value: 'natural'},
          {title: 'Cover (fills the frame, cropped)', value: 'cover'},
          {title: 'Rounded corners', value: 'rounded'},
          {title: 'Small centered logo', value: 'logo'},
        ],
      },
      initialValue: 'natural',
      hidden: ({parent}) => (parent as Parent)?.mediaPosition === 'none',
      validation: (rule) =>
        rule.custom((value, {parent}) =>
          (parent as Parent)?.mediaPosition === 'none' || value ? true : 'Choose an image style.',
        ),
    }),
    defineField({
      name: 'mediaPosition',
      title: 'Media position',
      type: 'string',
      options: {
        list: [
          {title: 'Left', value: 'left'},
          {title: 'Right', value: 'right'},
          {title: 'None (text only)', value: 'none'},
        ],
      },
      initialValue: 'right',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'enlargeImage',
      title: 'Enlarge image on click',
      type: 'boolean',
      hidden: ({parent}) => (parent as Parent)?.mediaPosition === 'none',
    }),
    defineField({name: 'actions', title: 'Actions', type: 'array', of: [{type: 'action'}]}),
    defineField({
      name: 'callout',
      title: 'Callout box',
      type: 'object',
      initialValue: {action: undefined},
      description:
        'Optional second column shown alongside the main body when media position is "None" — e.g. Unite Us’s pink intro box, or Member Connection’s "Ready to Join" card. Leave empty for a plain single-column layout.',
      hidden: ({parent}) => (parent as Parent)?.mediaPosition !== 'none',
      fields: [
        defineField({name: 'heading', title: 'Heading', type: 'string'}),
        defineField({name: 'body', title: 'Body', type: 'text', rows: 3}),
        defineField({
          name: 'style',
          title: 'Style',
          type: 'string',
          options: {
            list: [
              {title: 'Pink box', value: 'pink'},
              {title: 'Bordered card', value: 'card'},
            ],
          },
          initialValue: 'pink',
        }),
        defineField({
          name: 'position',
          title: 'Position',
          type: 'string',
          options: {
            list: [
              {title: 'Left', value: 'left'},
              {title: 'Right', value: 'right'},
            ],
          },
          initialValue: 'left',
        }),
        defineField({
          name: 'action',
          title: 'Action',
          type: 'action',
          description: 'Only shown on the Bordered card style.',
          hidden: ({parent}) => (parent as {style?: string} | undefined)?.style !== 'card',
        }),
      ],
    }),
    defineField({
      name: 'addList',
      title: 'Add a list?',
      type: 'boolean',
      description: 'Turn on to choose a style for lists in Body or add a separate list of links.',
      initialValue: false,
    }),
    defineField({
      name: 'listStyle',
      title: 'List style',
      type: 'string',
      description: 'Use "Checklist" for bullet lists that should use the site\'s custom checkmark-bullet style (e.g. the homepage resources list).',
      options: {
        list: [
          {title: 'Default', value: 'default'},
          {title: 'Checklist (custom bullet)', value: 'checklist'},
        ],
      },
      initialValue: 'default',
      hidden: ({parent}) => (parent as Parent)?.addList !== true,
    }),
    defineField({
      name: 'linkList',
      title: 'Link list',
      type: 'array',
      of: [{type: 'link'}],
      description: 'Optional list of labeled links, e.g. a yearly document-archive index. Not shown with the Spotlight prose style.',
      hidden: ({parent}) => {
        const block = parent as Parent
        return block?.addList !== true || block.proseStyle === 'spotlight' || usesCallout(block)
      },
    }),
    defineField({
      name: 'settings',
      title: 'Section settings',
      type: 'sectionSettings',
      options: {collapsible: true, collapsed: false},
    }),
  ],
  validation: (rule) =>
    rule.custom((value) => {
      if (value?.mediaPosition !== 'none' && !value?.image) {
        return 'An image is required unless media position is set to "None".'
      }
      return true
    }),
  preview: {
    select: {heading: 'heading', media: 'image'},
    prepare({heading, media}) {
      return {title: 'Text + Image Section', subtitle: heading, media}
    },
  },
})

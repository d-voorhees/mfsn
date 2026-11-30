import {defineField, defineType} from 'sanity'

// Deliberately not a raw-HTML/iframe field. Restricted to Google Maps/My
// Maps embed URLs so editors can swap the map without being able to paste
// arbitrary embed markup.
export default defineType({
  name: 'mapEmbed',
  title: 'Map embed',
  type: 'object',
  fields: [
    defineField({
      name: 'embedUrl',
      title: 'Google Maps embed URL',
      type: 'url',
      description:
        'In the Google Maps or Google My Maps settings, choose “Embed map” or “Embed on my site”. Copy only the URL inside src="…". Paste the embed URL only, without the iframe code or quotation marks. It must start with https://www.google.com/maps/.',
      validation: (rule) =>
        rule
          .required()
          .uri({allowRelative: false, scheme: ['https']})
          .custom((value) => {
            if (typeof value === 'string' && !value.startsWith('https://www.google.com/maps/')) {
              return 'Must be a Google Maps embed URL (https://www.google.com/maps/...).'
            }
            return true
          }),
    }),
    defineField({
      name: 'title',
      title: 'Accessible title',
      type: 'string',
      description: 'Describes the map for screen readers, e.g. "Manatee Food Mapping".',
      validation: (rule) => rule.required(),
    }),
  ],
})

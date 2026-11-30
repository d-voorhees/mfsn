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
        'In Google Maps settings, choose “Embed map” (called “Embed on my site” in Google My Maps). Copy and paste only the URL inside src="…", without the iframe code or quotation marks. The URL must contain the word embed in its path for it to display properly on the site, for example https://www.google.com/maps/d/embed?mid=YOUR_MAP_ID.',
      validation: (rule) =>
        rule
          .required()
          .uri({allowRelative: false, scheme: ['https']})
          .custom((value) => {
            if (typeof value !== 'string') return true
            if (!value.startsWith('https://www.google.com/maps/')) {
              return 'The URL must start with https://www.google.com/maps/.'
            }
            if (!value.split(/[?#]/, 1)[0].split('/').includes('embed')) {
              return 'The URL must contain the word embed in its path. Copy the URL from “Embed map”.'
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

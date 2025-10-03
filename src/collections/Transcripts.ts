import type { CollectionConfig } from 'payload'

export const Transcripts: CollectionConfig = {
  slug: 'transcripts',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
    {
      name: "audio",
      type: "upload",
      relationTo: "recordings",
      required: true,
    }
  ],
  upload: true,
}

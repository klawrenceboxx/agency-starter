// Not from 'next-sanity': that also sends its 57 KB of editing tools to every visitor.
import { createClient } from '@sanity/client'

export const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  useCdn: process.env.NODE_ENV === 'production',
  // No token on purpose. The dataset is public, and an expired token makes Sanity refuse every read.
})

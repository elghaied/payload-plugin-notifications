import type { CollectionConfig } from 'payload'

/**
 * Declared explicitly (instead of relying on Payload's default `users`) so the plugin can attach
 * its delete cascade: plugins only see collections already in `config.collections`.
 */
export const Users: CollectionConfig = {
  slug: 'users',
  admin: { useAsTitle: 'email' },
  auth: true,
  fields: [],
}

import type { CollectionBeforeDeleteHook } from 'payload'

/**
 * Deletes the notifications that point at a user (or tenant) before that row is deleted, in the
 * same transaction. The notification's relationship is required, so on SQL adapters Payload's
 * default `ON DELETE SET NULL` foreign key would otherwise make the parent delete fail.
 */
export const createClearRecipientNotificationsHook =
  (notificationsSlug: string, field: string): CollectionBeforeDeleteHook =>
  async ({ id, req }) => {
    await req.payload.delete({
      collection: notificationsSlug,
      overrideAccess: true,
      req,
      where: { [field]: { equals: id } },
    })
  }

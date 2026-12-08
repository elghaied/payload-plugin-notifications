import type { Config, Plugin } from 'payload'

import { deepMergeSimple } from 'payload/shared'

import type { NotificationsPluginConfig } from './types.js'

import { createNotificationsCollection } from './collections/notifications.js'
import { createStreamEndpoint } from './endpoints/stream.js'
import { createClearRecipientNotificationsHook } from './hooks/clearRecipientNotifications.js'
import { createFanoutHook } from './hooks/fanout.js'
import { notificationRegistry } from './registry/index.js'
import { translations } from './translations/index.js'
import { sanitizeConfig } from './types.js'

export const payloadPluginNotifications =
  (pluginOptions: NotificationsPluginConfig = {}): Plugin =>
  (config: Config): Config => {
    const sanitized = sanitizeConfig(pluginOptions)

    const collection = createNotificationsCollection(sanitized)

    if (!config.collections) {
      config.collections = []
    }

    if (!sanitized.disabled) {
      collection.endpoints = [
        ...(collection.endpoints || []),
        createStreamEndpoint(notificationRegistry),
      ]
      collection.hooks = {
        ...collection.hooks,
        afterChange: [createFanoutHook(notificationRegistry), ...(collection.hooks?.afterChange || [])],
      }
    }

    config.collections.push(collection)

    // Cascade deletes from the user and tenant collections onto their notifications. Runs even when
    // `disabled`, because the collection (and its required relationships) still exists. A collection
    // Payload adds itself later (the default `users`) can't be hooked from here.
    const cascades: Array<[string, string]> = [[sanitized.usersSlug, 'recipient']]
    if (sanitized.tenants) {
      cascades.push([sanitized.tenants.tenantsSlug, sanitized.tenants.tenantFieldName])
    }
    for (const [slug, field] of cascades) {
      const parent = config.collections.find((c) => c.slug === slug)
      if (parent) {
        parent.hooks = {
          ...parent.hooks,
          beforeDelete: [
            ...(parent.hooks?.beforeDelete ?? []),
            createClearRecipientNotificationsHook(sanitized.notificationsSlug, field),
          ],
        }
      }
    }

    // Merge plugin admin-UI translations (user translations win on conflict). Done before the
    // `disabled` return so the always-added collection's label functions still resolve.
    config.i18n = {
      ...config.i18n,
      translations: deepMergeSimple(translations, config.i18n?.translations ?? {}),
    }

    if (sanitized.disabled) {
      return config
    }

    if (!config.admin) {
      config.admin = {}
    }
    if (!config.admin.components) {
      config.admin.components = {}
    }
    if (!config.admin.components.actions) {
      config.admin.components.actions = []
    }
    config.admin.components.actions.push({
      clientProps: { slug: sanitized.notificationsSlug, hideFromNav: sanitized.hideFromNav },
      path: '@elghaied/payload-plugin-notifications/client#NotificationBell',
    })

    return config
  }

export { pushNotification } from './pushNotification.js'
export type { PushNotificationArgs } from './pushNotification.js'
export { notificationRegistry } from './registry/index.js'
export type { NotificationRegistry } from './registry/index.js'
export type { NotificationsPluginConfig, NotificationType, TenantsConfig } from './types.js'

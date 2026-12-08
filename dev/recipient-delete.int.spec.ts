import type { Payload } from 'payload'

import config from '@payload-config'
import { getPayload } from 'payload'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { pushNotification } from '../src/pushNotification.js'

let payload: Payload

beforeAll(async () => {
  payload = await getPayload({ config })
})

afterAll(async () => {
  await payload.destroy()
})

describe('deleting a recipient', () => {
  test('deletes the user and their notifications, and leaves other users’ rows', async () => {
    const make = (name: string) =>
      payload.create({
        collection: 'users',
        data: { email: `${name}-${Date.now()}@t.com`, password: 'test1234' },
        overrideAccess: true,
      })
    const gone = await make('gone')
    const kept = await make('kept')
    await pushNotification(payload, { message: 'a', recipient: gone.id })
    await pushNotification(payload, { message: 'b', recipient: gone.id })
    await pushNotification(payload, { message: 'c', recipient: kept.id })

    await payload.delete({ id: gone.id, collection: 'users', overrideAccess: true })

    const count = (id: number | string) =>
      payload
        .count({ collection: 'notifications', overrideAccess: true, where: { recipient: { equals: id } } })
        .then((r) => r.totalDocs)
    expect(await count(gone.id)).toBe(0)
    expect(await count(kept.id)).toBe(1)
  })
})

# @elghaied/payload-plugin-notifications

## 1.1.1 — 2026-12-16

### Fixed

- **The bell's dropdown no longer squeezes its text.** Payload 4 popups set `white-space: nowrap`, and the rows inherited it, so a long message stayed on one line, ran under its time and scrolled the panel sideways. The panel now wraps text, never scrolls sideways, shows each message on two lines at most (ending in "…", full text on hover and in the list view), is 360px wide, and opens leftward from the bell (`horizontalAlign="right"`) so it stays on screen.

## 1.1.0 — 2026-12-08

### Added

- **Payload 4 support** (tested on `4.0.0-beta.12`). The `payload` and `@payloadcms/translations` peers are now `^3.84.1 || ^4.0.0-beta.12`.
- **Deleting a user (or tenant) now deletes their notifications first.** The plugin adds a `beforeDelete` hook to the users collection, and to the tenants collection when multi-tenant is on. Before, on SQL adapters, deleting a user who had notifications failed: `recipient` is required, but Payload's foreign key is `ON DELETE SET NULL`. Hooks attach only to collections already in `config.collections`.

### Changed

- Tooling only: development and release CI move to pnpm 12 (pinned in `packageManager`) and Node 24. Next 16.5.0 in the dev app, since pnpm 12 refuses packages published less than 24 hours ago.
- The notifications collection sets `versions: false` and `authorship: false`. Payload 4 turns both on by default, which would add `createdBy`/`updatedBy` and a version row on every mark-as-read. Payload 3 ignores `authorship`.
- Theme tokens: `--pn-*` now read Payload 4's `--color-*` tokens first, then the Payload 3 `--theme-*` variables. New `--pn-on-accent` (active pager text) and `--pn-panel-max-height` (300px).
- The bell's popup follows the admin theme (`theme="auto"`; Payload 4 defaults popups to dark). The dropdown panel is capped at 300px, so it stays the scroller inside Payload 4's 320px popup and the "See all" footer stays visible.

## 1.0.0

Initial release — in-dashboard notifications for the Payload admin with a live SSE bell.

### Features

- **In-app notifications with a live SSE bell.**
  - `notifications` collection (recipient-scoped access; system-only create; hidden from nav).
  - `pushNotification(payload, args)` write API.
  - `afterChange` fan-out hook + `/stream` SSE collection endpoint (in-memory connection registry).
  - `NotificationBell` admin component (live unread badge, dropdown, mark-as-read, click-to-navigate) with a CSS-variable theme-indirection layer.
  - Optional, default-off multi-tenant scoping via the `tenants` config.

- **Shared notification UI across the bell and the list view.**
  - One row shared by both surfaces: compact, auto-updating relative timestamps (`now` / `40m` / `2d`, full timestamp on hover), unread rows accented and read rows dimmed, whole-row click that marks the notification read and navigates to its target.
  - The notifications collection's list view is fully replaced with a clean, numbered-paginated feed (no search/filter/columns/select).
  - Notification links are scheme-validated before navigation (rejects `javascript:` / `data:` — XSS hardening).

- **Internationalization** (field labels, collection labels, and admin UI strings).
  - A `src/translations` module following the official `@payloadcms/plugin-*` structure: one `GenericTranslationsObject` file per language under the `plugin-notifications` namespace, assembled in `index.ts` with `PluginNotificationsTranslations` / `PluginNotificationsTranslationKeys` exports.
  - Merges into `config.i18n.translations` via `deepMergeSimple` (user translations win on conflict).
  - Ships 12 languages: ar, de, en, es, fr, hi, id, it, pl, ru, tr, zh.
  - RTL-safe theme CSS (logical properties) so the accent bar flips correctly in Arabic.

- Relative timestamps clamp sub-minute values to `1m` (never `0m`); anything under the 45s cutoff reads `now`.

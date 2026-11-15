# ADR-0009: Settings sync and per-device folder IDs

- **Status:** Accepted
- **Date:** 2026-11-11

## Context
The user wants the same dashboard on several computers. Chrome syncs the bookmarks. But bookmark IDs are different on each device. If `storage.sync` stored the ID, each device would overwrite it with its own ID, and the devices would overwrite each other in an endless loop.

## Decision
- Sync is optional. The `syncEnabled` flag is in `storage.local`. Based on this flag, `storage.ts` reads and writes the `settings` and `todos` keys in `local` or `sync`.
- On enable: if `sync` already has settings (from another device), the extension uses them. Otherwise it uploads the local settings. On disable, the extension copies the settings from `sync` to `local`.
- A group in the settings has `folderId` (the ID from the device that pinned it) and `folderPath` (the folder names).
- Each device has its own `groupFolderIds` map (`{ group id: folder id }`), only in `storage.local`.
- `resolveGroupFolders()` finds the group folder in this order:
  1. The ID from the local map, if the folder exists.
  2. The stored `folderId`, if the path to the folder matches `folderPath`.
  3. The folder with the path `folderPath`.
  4. Without sync: the stored `folderId`, if it is a folder (only the path is out of date).
- The UI always uses `folderIdOf(item)`, not `item.folderId`.
- `folderPath` is updated only for groups with a found folder. The same folder has the same path on all devices, so the writes do not repeat.

## Considered options
- Sync the IDs: does not work, the IDs are different on each device.
- Search by path only: does not work with two folders with the same name, or when the user renames a folder while the dashboard is closed.

## Consequences
- The names of the top-level folders ("Bookmarks bar", "Panel so záložkami") depend on the Chrome language. If devices use different languages, the extension does not find the folder by path. The group then shows the notice "Folder '…' was not found on this device."
- The custom background image and the previews are in IndexedDB and do not sync.
- `storage.sync` has a limit of 8 KB per key. This is enough for approx. 30 groups. If a write fails, the dashboard shows a notice.

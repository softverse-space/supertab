# ADR-0024: Settings backup to a file and settings tabs

- **Status:** Accepted
- **Date:** 2026-11-12

## Context
The user wants to move the same setup to a different browser or restore it after a reinstall. Sync (ADR-0009) solves this only in the same Chrome account and without the custom background image.

The settings panel was one long list of 7 sections. Appearance and background were separate, but they belong together. Features with a permission were between appearance and content.

## Decision
1. **Export:** the extension saves a JSON file through `<a download>`. No new permission is necessary.
2. **Format:** `{ format: 'supertab-dashboard-backup', version: 1, exportedAt, appVersion, settings, todos, backgroundImage? }`. `settings` is the full `Settings` model (ADR-0006). The custom image is a data URL.
3. **Import:** `parseBackup` validates `format` and `version`. `settings` goes through `migrateSettings`. Then the import replaces the settings through `settings.update()` and the tasks through `storage.ts`.
4. **Group folders:** the import finds the folder by `folderPath` (ADR-0009). An ID from a different device is valid only when the path also matches. Otherwise the group has an empty `folderId` and shows the "missing" state. `resolveGroupFolders` finds it later by the path.
5. **Not in the backup:** bookmarks (ADR-0003), previews, active time, cache, the sync flag, the `groupFolderIds` map and permissions. This is device data, or Chrome owns it.
6. **Settings panel:** 4 settings tabs: Content, Appearance, Features, Data. Each part is a card (`Section.svelte`). Switches (`Toggle.svelte`) and sliders (`Slider.svelte`) are shared components.

## Considered options
- A backup without the custom image: a small file, but the setup is not the same. Rejected.
- A backup also with previews and active time: a large file, and it is device data. Rejected.
- The `downloads` permission for `chrome.downloads.download`: not necessary, `<a download>` is sufficient.
- Settings as an accordion instead of tabs: still a long list. Rejected.

## Consequences
- A file with a custom image can be up to ~27 MB (the image is max. 20 MB).
- When sync is on, the import writes to `storage.sync`. The sync limits apply (8 KB per item).
- A new format version must increase `version`. An older extension rejects a newer file.

# Glossary

Always use the same term for the same thing.

| Term | Meaning |
|---|---|
| **Dashboard** | The page that the extension shows instead of the Chrome new tab. |
| **Group** | A panel on the grid that shows the content of one pinned bookmark folder. |
| **Pinned folder** | A bookmark folder that the user selected for the dashboard. It can be at any depth. |
| **Tile** | One item in a group: a link with a preview, or a subfolder. |
| **Subfolder tile** | A tile that represents a subfolder. A click opens a modal. |
| **Folder modal** | A window with the content of a subfolder and with navigation (breadcrumb). |
| **Preview** | A small screenshot of a page. The extension stores it in IndexedDB by URL. |
| **Fallback tile** | A tile with a favicon on a colored background. The extension shows it when no preview exists. |
| **Grid** | The layout grid on which the user changes the position and size of groups. |
| **Widget** | A separate block of the dashboard, for example clock, weather, Top Sites. |
| **Header** | The top part of the new tab with the clock and search. The header layout sets their position (ADR-0025). |
| **Service** | A separate project in `src/<name>/`, for example an extension or a backend. |
| **Edit mode** | The dashboard state in which the user moves panels and changes their size. The "✎" button turns it on. |
| **Move menu** | The menu of a panel in edit mode with Move up/down/left/right, Wider, Narrower, Taller and Shorter. It changes the layout without dragging (ADR-0029). |
| **UI language** | The language of the UI text: Slovak or English. The browser language sets it (ADR-0021). |
| **Panel** | One item on the grid: a group or a widget. |
| **Folder path** (`folderPath`) | The folder names from the top level down to the group folder. It helps to find the folder on another device. |
| **Backup** | A JSON file with settings, layout, tasks and the custom background image. Export creates it, import restores it (ADR-0024). |
| **Settings tab** | One of the 4 parts of the settings panel: Content, Appearance, Features, Data. |
| **Sync** | Saving settings to `chrome.storage.sync` through the Chrome account. It is optional. |
| **Group color** | A custom color of a group panel. It tints the panel background, cards and highlight. |
| **Active time** | Time when a Chrome window has focus, a tab with a web page is active and the user is not idle (ADR-0020). A tab that plays audio also counts during idle time. |
| **Short precipitation forecast** | One sentence in the weather widget about precipitation in the next 12 hours, for example "Rain around 15:00" (`nowcast()`). |
| **Month and year view** | The two views of the Calendar widget: one month by weeks, or the 12 small months of a year (ADR-0023). |
| **Dynamic URL** | The address of an extension file with a random ID that changes in every browser session (`use_dynamic_url`, ADR-0022). Websites cannot guess it. |

# DayWrap privacy model

## Browser extension

- Real extension activity is stored locally in `chrome.storage.local`.
- The extension does not upload browsing history, URLs, page titles, search queries, recap data, or extension storage to a server.
- The v11.0 package declares `history` as an optional permission; it is not part of the required permission set. Any optional feature that needs it must follow the browser's explicit permission flow.
- Time means foreground active-tab time while the browser window is focused and the idle API reports active. It is not inferred video watch time or proof of attention.
- PNG cards and JSON/XML backups are created locally after an explicit user action.
- The Monk character media is bundled with the extension as cropped, pre-rendered MP4 clips and pose artwork. Playback uses those local assets; the media files do not require a remote animation service.

## Public website demo

- The public demo uses synthetic sample data only. It does not connect to the extension, read browser history, or access extension storage.
- Demo sliders, theme changes, masking, and sample exports run in the visitor's browser.

## Public website counters

The public website displays a small visitor count and, after the threshold is reached, a public ZIP-download count.

- On a browser's first visit, the site creates a random first-party browser token in local storage.
- The metrics endpoint hashes that token with SHA-256 before storing it. The raw token is not stored in the metrics database.
- The database stores the hash and first/last-seen timestamps. For downloads, it stores the hash, the downloadable asset identifier, and the download timestamp.
- The visitor count represents unique browser tokens, not verified unique people. Clearing site storage or using another browser/device creates a new token.
- A download is counted after the ZIP has been successfully fetched. Each browser token is counted once per downloadable asset.
- The download badge is hidden until more than 10 unique browser downloads have been recorded.
- The metrics database does not store IP addresses, names, email addresses, browsing history, URLs visited, page titles, or extension activity. Cloudflare may process ordinary network request metadata under its own service policies.

These counters are used only to show aggregate public site activity. They are not connected to extension data or used to build visitor profiles.

## Feedback form

- Feedback is sent only after a visitor submits the form and confirms consent.
- The form may send the name and email the visitor chooses to provide, along with the selected category, rating, message, active theme, and current site path.
- Feedback is routed privately through the DayWrap/MasterCI feedback service to the DayWrap team. It does not include browsing history, URLs visited, page titles, or extension activity.
- Name and email are optional; the message and consent are required.

## Data minimization

Never collect page content, search queries, form values outside the explicit feedback form, credentials, browsing-history exports, or personal activity datasets. Keep the public demo synthetic and keep extension activity local.

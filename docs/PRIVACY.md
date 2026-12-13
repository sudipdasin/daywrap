# Privacy model

- Real activity is stored locally in `chrome.storage.local`.
- No account, analytics endpoint, remote database, or server upload is used.
- The extension does not request browsing-history permission.
- Time means foreground active-tab time while the browser window is focused and the idle API reports active. It is not inferred video watch time or proof of attention.
- The public demo uses synthetic sample data only; slider, theme and masking actions remain in the browser.
- PNG cards and JSON backups are created locally after an explicit user action.
- Never collect page content, search queries, form values, credentials, browsing history exports, or personal activity datasets.

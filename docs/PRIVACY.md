# DayWrap privacy model

## MVP guarantee

- All activity data is stored in `chrome.storage.local`.
- There is no account system, analytics endpoint, telemetry, remote database, or server upload.
- No browsing history permission is requested.
- Time is counted only for the active tab while its browser window is focused and the browser idle API reports active.
- The metric is foreground tab time. It is not video watch time or proof that a person is looking at the screen.
- Share cards are generated locally in the extension.

## User controls

The card should support hiding site names before sharing. Users must be able to clear local data and choose the daily recap time. Permission changes must be documented before release.

## Known MVP limitations

The first implementation is an early prototype. Service-worker suspension, browser alarm delays, multi-window edge cases, timezone changes, and tab restore behavior need automated and manual validation before calling the numbers precise. Zombie tabs are provisional: open for at least 24 hours and not activated for at least 24 hours.

## Never collect

Do not collect search queries, page contents, form values, credentials, browsing history exports, or personally identifying data. Do not add remote analytics without a separately reviewed and opt-in privacy design.

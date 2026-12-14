# Local backup and restore

DayWrap backup files are private exports created locally by the extension. They are never uploaded by the extension.

## Export

Choose **Export private backup** in the extension popup. The downloaded JSON contains schema version 1, an export timestamp, daily activity records and supported settings.

## Import

Choose **Import private backup**, select a DayWrap JSON backup and confirm the replacement. Import replaces the currently stored daily activity records; export the current data first if it should be retained.

The service worker validates the complete backup before writing anything:
- Date keys must be real calendar dates and day-record shapes must be valid.
- If present, the schema version must be supported (version 1). Legacy exports without a schema marker remain importable.
- Daily totals, site durations and 24 hourly values must be finite and non-negative.
- Supported settings are allowlisted; unknown settings are ignored.
- Theme values must match a supported theme; numeric settings must remain within supported bounds.
- Older exports without hourly values are normalized to 24 zero values.

Automated tests cover valid imports, legacy normalization, invalid dates, negative totals, invalid site durations, malformed hourly data, unsupported schema versions, unknown themes and out-of-range settings. Invalid files are rejected without changing the stored data. Imported data remains in `chrome.storage.local`; no network transfer is performed.

## Privacy

A backup may contain visited domain names and time totals. Treat it as sensitive personal data. Keep it on a device or in a private encrypted location; never commit it to this public repository, attach it to public issues, or place it in public build artifacts.

# DayWrap release and version history

## Published releases

No GitHub Releases were published at the time this page was added. The website queries the GitHub Releases API and displays release tags, notes, and attached assets when they exist. Until a release is published, the repository source ZIP is the available download.

- [GitHub Releases](https://github.com/sudipdasin/daywrap/releases)
- [Latest source ZIP](https://github.com/sudipdasin/daywrap/archive/refs/heads/main.zip)
- [Commit history](https://github.com/sudipdasin/daywrap/commits/main)

## Project milestones (not tagged releases)

### v0.3.0 website refresh — 14 Dec 2026
- Rebuilt the public landing page with responsive editorial layout, motion effects, feature storytelling and dedicated navigation.
- Moved the full interactive simulator to `/demo.html`.
- Replaced real-world service names in the simulator with reserved `.example` sample domains.
- Added explicit synthetic-data warnings to the demo and exported recap cards.
- Added a GitHub Releases feed with direct links to release assets and source archives.
- Added a visible version-history and repository milestone timeline.

**Status:** website milestone on a feature branch until merged and deployed. This entry is a project milestone, not a published GitHub release.

### v0.2.0 extension/demo foundation
- Manifest V3 local-first tracking and daily recap.
- Nine themes, privacy masking, PNG recap export and private JSON backup export.
- Interactive synthetic web demo and privacy documentation.

**Status:** manifest version in source; no matching GitHub release/tag was found during the release audit.

## Release policy
A version is a published release only after a GitHub tag/release exists. The website must never present a source snapshot or project milestone as a published binary release. Attach browser-specific packages only after build, install and smoke checks pass.

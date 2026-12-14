# Source extraction limitations — DayWrap v10.0.1 candidate

The authoritative input is the untouched Dropbox archive `daywrap-v10.0-io-fixed.zip` in `Projects/DayWrap/Workspaces/daywrap-v10.1-repair`.

Dropbox's ZIP text extraction is not a raw-byte archive extractor. It returns source text for JavaScript, CSS, JSON, Markdown and Python files, but strips HTML tags and does not provide the four PNG icon bytes. Therefore the extracted `popup.html`, `dashboard.html`, and `site/index.html` were deliberately excluded from this candidate tree rather than misrepresented as valid source files.

The original ZIP remains preserved in Dropbox. This GitHub candidate is an audit/repair patch set, not a complete unpacked extension and not suitable for loading into Chromium until the original HTML and icon assets are recovered from the archive without transformation.

Repairs retained here:
- popup JSON/XML export contract and serializer wiring;
- guarded JSON/XML import validation and error feedback;
- browser-focus tracking guard and startup heartbeat recovery;
- undefined `burnoutRisk` calculation fix;
- regression tests and candidate CI workflow.

Do not merge or deploy this branch as a release until the original HTML and icon assets are restored and Chromium acceptance testing is complete.

# Shared feedback email service

DayWrap now uses the centralized **DasConEmailFeedbackApp**, maintained in the private MasterCI repository at `services/DasConEmailFeedbackApp/`.

Do not deploy the legacy DayWrap-specific script in this folder. It is retained only as historical implementation context. The canonical app serves all owner projects and sends every accepted feedback message exclusively to **das.consultancy.in@gmail.com**.

## Required server-side configuration

After the owner deploys the shared Apps Script Web App, configure these two server-side values on the DayWrap Cloudflare Pages project:

- `DASCON_EMAIL_FEEDBACK_URL`: the shared Apps Script `/exec` URL.
- `DASCON_EMAIL_API_KEY`: the same high-entropy key stored in the Apps Script project's Script Properties.

Never expose the API key in browser code, public Git, query strings, logs, or chat. Do not configure an alternate recipient.

See the canonical private setup guide in MasterCI: `services/DasConEmailFeedbackApp/README.md`.

## Activation status

The DayWrap Pages Function has been updated on branch `feat/shared-dascon-feedback-mailer` to call the shared contract. Email delivery remains unconfigured until the owner deploys the central Apps Script and sets the two Cloudflare server-side values. A successful form response must be verified by an actual email received at the fixed destination.

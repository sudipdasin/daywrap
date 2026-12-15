# Shared feedback email service

DayWrap uses the centralized **DasConEmailFeedbackApp**, maintained in the private MasterCI repository at `services/DasConEmailFeedbackApp/`.

Do not deploy the legacy DayWrap-specific script in this folder. The canonical app serves all owner projects and sends every accepted feedback message exclusively to **das.consultancy.in@gmail.com**.

## DayWrap server-side configuration

Once the MasterCI feedback broker is deployed, configure these values on the DayWrap Cloudflare Pages project:

- `MASTERCI_FEEDBACK_BROKER_URL`: the MasterCI broker's `/api/feedback/submit` endpoint.
- `MASTERCI_PROJECT_FEEDBACK_TOKEN`: a DayWrap-only project-scoped credential.

The shared Apps Script API key and Web App URL remain exclusively in MasterCI's protected Worker secret store. They must never be copied into individual projects. Never expose the DayWrap project token in browser JavaScript or public Git.

See the canonical private setup guide in MasterCI: `services/DasConEmailFeedbackApp/README.md`.

## Activation status

DayWrap's Pages Function is staged on branch `feat/shared-dascon-feedback-mailer` to call the project-scoped MasterCI broker. It must not be merged/deployed until the broker endpoint and DayWrap-scoped credential are provisioned and tested. The central Apps Script also requires owner deployment and MailApp authorization. Email delivery is not active until a real test message arrives at the fixed destination.

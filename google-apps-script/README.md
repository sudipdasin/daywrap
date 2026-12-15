# DayWrap feedback email setup (Gmail)

This uses Google Apps Script's MailApp service. It sends feedback only to **das.consultancy.in@gmail.com** from the Google account that owns and deploys the script. No custom domain or third-party email provider is needed.

## One-time owner setup

1. Sign in to the Google account that owns **das.consultancy.in@gmail.com**.
2. Open https://script.google.com/home/start and create a new project named `DayWrap Feedback`.
3. Replace the starter code with the contents of `google-apps-script/Code.gs` in this repository.
4. Choose **Deploy → New deployment → Web app**.
5. Set **Execute as** to **Me** and **Who has access** to **Anyone**, then deploy.
6. Google will ask you to authorize the script to send email. Review and approve the MailApp permission.
7. Copy the Web app URL (the one ending in `/exec`).

## Connect it to DayWrap Pages

In Cloudflare Dashboard → Workers & Pages → **daywrap** → Settings → Variables and Secrets, add:

- Variable name: `GOOGLE_APPS_SCRIPT_URL`
- Value: the deployed Apps Script `/exec` URL

Save and redeploy the latest Pages deployment. Keep this URL in a server-side Pages variable; do not put it in public site JavaScript.

## Verify

Open the production site, submit a test feedback message, and confirm it arrives at **das.consultancy.in@gmail.com**. The form should show success only after the Apps Script endpoint confirms the send.

The Apps Script code hard-codes the one permitted recipient. Visitor-provided email is used only as Reply-To; it never changes the recipient. The form does not read browser history or extension data.

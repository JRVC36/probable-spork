# Website Forms → Separate Google Sheets + Email Setup

All **6 separate Google Sheets** are routed by the Apps Script handler. The existing five sheets are already configured; the summer staff application sheet was created for this form:

1. **Camper Registrations (`register.html`)**
   - **Sheet:** [JRVC Website — Camper Registrations 2026](https://docs.google.com/spreadsheets/d/17aeWZVJoGTIb7XWhFJFZVkwO1dfiHqcAQpVFpl5nAvI/edit)
   - **ID:** `17aeWZVJoGTIb7XWhFJFZVkwO1dfiHqcAQpVFpl5nAvI`
   - **Behavior:** Appends row → emails `kevin@jrvc.org` → automatically sends parent confirmation email with both health PDFs attached (`Camper-Health-History-Form.pdf` & `Camper-HealthCare-Recommendations.pdf`) → if parent checked the newsletter box, also adds their email to the Newsletter Signups sheet.

2. **Retreat Inquiries (`retreats.html`)**
   - **Sheet:** [JRVC Website — Retreat Inquiries](https://docs.google.com/spreadsheets/d/184KUGM_9Ri-oUM_tE_FX_zG4jyfOl2nkwCWufJNZo6Y/edit)
   - **ID:** `184KUGM_9Ri-oUM_tE_FX_zG4jyfOl2nkwCWufJNZo6Y`
   - **Behavior:** Appends row → emails `kevin@jrvc.org` with `Reply-To` set to the group leader's email.

3. **Mission Trip Inquiries (`mission-trips.html`)**
   - **Sheet:** [JRVC Website — Mission Trip Inquiries](https://docs.google.com/spreadsheets/d/1hH2vkYJA6TLFvsC6bw9uQoWV0-zAjrGdG_iEXRXuP8A/edit)
   - **ID:** `1hH2vkYJA6TLFvsC6bw9uQoWV0-zAjrGdG_iEXRXuP8A`
   - **Behavior:** Appends row → emails `kevin@jrvc.org` with `Reply-To` set to the organizer's email.

4. **Contact Messages (`visit.html`)**
   - **Sheet:** [JRVC Website — Contact Messages](https://docs.google.com/spreadsheets/d/11xcJ3W0349-BV7-7XC0JhCR3rPnvYJGaBznx4FsqKyA/edit)
   - **ID:** `11xcJ3W0349-BV7-7XC0JhCR3rPnvYJGaBznx4FsqKyA`
   - **Behavior:** Appends row → emails `kevin@jrvc.org` with `Reply-To` set to the sender's email.

5. **Newsletter Signups (`get-involved.html`)**
   - **Sheet:** [JRVC Website — Newsletter Signups](https://docs.google.com/spreadsheets/d/158yCHNPupvhBcvsPMPycVNCzhOFnCw_LcDXJOPmAN4w/edit)
   - **ID:** `158yCHNPupvhBcvsPMPycVNCzhOFnCw_LcDXJOPmAN4w`
   - **Behavior:** Appends row → emails `kevin@jrvc.org`.

6. **Summer Staff Applications (`summer-staff.html`)**
   - **Sheet:** [JRVC Summer Staff Applications](https://docs.google.com/spreadsheets/d/1qf5vBxzHIftKweeqGOFpMSyQR20FnRGdgPHHuYz-8tM/edit)
   - **ID:** `1qf5vBxzHIftKweeqGOFpMSyQR20FnRGdgPHHuYz-8tM`
   - **Behavior:** Appends application → emails a notification with applicant contact details and a link to the restricted sheet (not the application’s sensitive answers).
   - **Access:** Only the camp account currently has permission; review access periodically because applications contain personal information.

---

## Quick 3-Minute Setup

`deploy/apps-script/Code.gs` contains all **6 Spreadsheet IDs** and the shared `SECRET` (`jrvc_2026_0842e65cca05b7011542ac74b693378881f166b1a41c6364`). The staff sheet and headers are ready. **The currently published Apps Script web app must be updated before staff applications can be submitted:** paste in the updated script, save, then edit the existing deployment to use a new version (or create a new deployment and update `ENDPOINT_DEFAULT` in `build.mjs` to that `/exec` URL).

### 1. Paste `deploy/apps-script/Code.gs` into Apps Script

1. Open [JRVC Website — Camper Registrations 2026](https://docs.google.com/spreadsheets/d/17aeWZVJoGTIb7XWhFJFZVkwO1dfiHqcAQpVFpl5nAvI/edit)
2. Click **Extensions → Apps Script**
3. Delete the placeholder `function myFunction() {}` and paste the entire contents of [`deploy/apps-script/Code.gs`](apps-script/Code.gs)
4. Click the **Save** icon (`Ctrl+S` / `Cmd+S`)

### 2. Authorize `setupSheet` (if needed)

1. In the toolbar dropdown at the top of Apps Script, select **`setupSheet`** and click **Run**
2. Click **Review permissions** → choose your Google account → **Advanced** → **Go to Untitled project (unsafe)** → **Allow**
   - This grants permission to write to your 5 Google Sheets, read the 2 health PDFs from Google Drive, and send confirmation emails.

### 3. Deploy as a Web App

1. Click **Deploy → New deployment** (top right)
2. Click the gear icon next to *Select type* → choose **Web app**
3. Set:
   - **Description:** `JRVC Website Forms`
   - **Execute as:** **Me**
   - **Who has access:** **Anyone**
4. Click **Deploy** and copy the **Web app URL** (ends in `/exec`)

### 4. Publish the updated handler

The website currently points to the existing shared Apps Script `/exec` URL in `build.mjs`. In Apps Script, open **Deploy → Manage deployments**, edit the web-app deployment, choose **New version**, and deploy. Keep the same URL if editing the existing deployment. If you create a new deployment instead, replace `ENDPOINT_DEFAULT` in `build.mjs` with the new `/exec` URL and rebuild the site.

After deployment, verify the handler’s `doGet` health check, then submit a test staff application and confirm it appears in the Applications tab and the notification email arrives. Do not announce the form as live until this deployment/test is complete.

*(If using separate Web App deployments, set the relevant endpoint constants individually in `build.mjs`; the shared deployment is the intended setup.)*

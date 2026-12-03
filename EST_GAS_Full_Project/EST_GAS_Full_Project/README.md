# EST — Google Apps Script Full Project (MVP)

## Included
- Custom username/password login
- Admin account bootstrap
- Google Sheets database initialization
- Eight EST categories and starter questions
- Practice page with model answers and browser shadowing (SpeechSynthesis)
- Video + audio recording through MediaRecorder
- Upload recording to a private Google Drive folder (MVP upload cap: 4 MB)
- Gemini text assessment from a participant transcript
- Deterministic pass/fail calculation (90 total, 45 in each dimension)
- Participant dashboard and simulation history

## Important limitations
1. This is a deployable MVP foundation, not a production-grade high-volume video platform.
2. Browser recording is uploaded as one small file. The frontend limits upload size to 4 MB and recommends short recordings / lower bitrate. For longer HD videos, use resumable/chunked uploads through a dedicated upload service; Apps Script/Sheets/Drive free quotas are not suitable for large-scale video hosting.
3. The assessment evaluates the transcript. Transcript-based evaluation cannot reliably score pronunciation, accent, stress, intonation, or speaking fluency. The UI labels these as not independently verified and does not fabricate audio scores. Human review or a dedicated audio assessment service is required for those dimensions.
4. The free Gemini quota is model-, region-, and account-dependent and may change. Configure an available Gemini API model and check current Google AI Studio terms and quotas.
5. Apps Script quotas and Google Drive storage limits apply.
6. Custom login is implemented for the app. Deploy as **Execute as: Me** and restrict web app access to the intended audience. Admin-created accounts are stored in the spreadsheet. Use a dedicated Google account for ownership.
7. Before real student use, add consent/retention policies, backup, abuse protection, and security review. Do not collect minors' video without appropriate parent/guardian and institutional consent.

## Setup
1. Create a new Apps Script project at https://script.google.com.
2. Add each `.gs` file and each HTML file from this folder with the same filename (omit extension in Apps Script editor).
3. In `Project Settings`, set the timezone to `Asia/Jakarta`.
4. Run `setupEst()` once from the editor and authorize Sheets/Drive permissions.
5. Open **Project Settings → Script Properties** and add:
   - `GEMINI_API_KEY` = your API key from Google AI Studio
   - Optional `GEMINI_MODEL` = a currently available Gemini model, e.g. `gemini-2.0-flash` (verify model availability before use)
6. Run `createAdmin("admin", "ChangeThisPassword123!", "Administrator")` once from the editor. Change the password immediately after first login by creating a new admin account and disabling the bootstrap account, or implement a password-change UI before production.
7. Deploy → New deployment → Web app:
   - Execute as: Me
   - Who has access: choose the narrowest option available for your school/users.
8. Open the deployed URL. Login with the admin credentials.
9. From the Admin panel, create student accounts.

## Apps Script file mapping
- `Code.gs`: web app entry point and routing
- `Database.gs`: spreadsheet and seed data
- `Auth.gs`: password hashing and sessions
- `Est.gs`: practice, simulation and dashboard services
- `Ai.gs`: Gemini assessment
- `Recording.gs`: private Drive video storage
- `Index.html`: complete responsive frontend

## Admin operations
- Admin login → Admin panel → Create participant.
- Participant usernames must be unique.
- Do not share the underlying spreadsheet or Drive folder with participants.

## Scoring design
The current MVP calculates:
- English language transcript score: grammar, vocabulary/expression, coherence, sentence structure, and language control.
- Logical substance score: relevance, reasoning, argument quality, examples, originality/maturity.

Because the MVP receives transcript text, it does **not** claim to objectively score pronunciation, actual audio fluency, or intonation. The UI indicates this limitation. Configure a human-review workflow before using the score as a consequential admission decision.

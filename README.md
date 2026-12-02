# protfolio_new

Personal developer portfolio for **Aditya Khatri** (Backend Developer — Next.js | Core PHP | Laravel REST APIs | MySQL).

## Run Locally

1. Create a `.env` file in the project root:
   ```env
   PORT=4173
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=465
   SMTP_USER=your_email@gmail.com
   SMTP_PASS=your_app_password
   CONTACT_TO=your_email@gmail.com
   ```
2. Start the local server:
   ```bash
   python local_server.py
   ```
3. Open `http://localhost:4173` in your browser.

## Deploy on Vercel

- Static assets are served from `.` via `vercel.json`, and `/api/contact` runs via `api/contact.py`.
- Set **Framework Preset** to **Other** (if not auto-applied) and configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `CONTACT_TO` in **Project Settings → Environment Variables**.

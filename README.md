# CyberShield AI
1. Upload these files to a **public** GitHub repo (include the hidden `.github` folder).
2. Vercel: Add New Project, import the repo, keep Root Directory as the repo root, Deploy.
3. Vercel Storage: add Upstash Redis to the project (without it, results disappear).
4. GitHub: Settings > Secrets and variables > Actions > Variables: `SITE_URL` = your https Vercel address.
5. GitHub: Actions > Build Windows installer > Run workflow.
6. Vercel: set env var `VITE_DOWNLOAD_URL` =
   `https://github.com/USER/REPO/releases/latest/download/CyberShield-Setup.exe`, then Redeploy.

Local test: `pip install fastapi==0.115.6 uvicorn`, `uvicorn index:app --app-dir api`,
`cd frontend && npm install && npm run dev`, `pip install -r agent/requirements.txt`, `python agent/app.py`.

The installer is unsigned, so Windows SmartScreen will warn users.

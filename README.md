# Ngulik Playwright — Reference Repo (Batch 1 · Checkpoint Sesi 4)

Checkpoint Sesi 4 (**API Testing, Multi-Project & CI 3 Secrets**): `dotenv`, `.env.example`, pemisahan project `api` & `chromium` tanpa overwrite `extraHTTPHeaders`, 6 skenario REST API (`200`, `201`, `401`, `403` RBAC/IDOR, `409`, `422`), dan workflow `.github/workflows/playwright.yml` dengan cukup 3 GitHub Secrets (`BASE_URL`, `SANDBOX_ID`, `MEMBER1_PASSWORD`).

```bash
cp .env.example .env
npm ci
npm run test:api
npm test
```

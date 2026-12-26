# Ngulik Playwright — Reference Repo (Batch 1)

Repository referensi resmi kelas live cohort **Ngulik Playwright — Batch 1 (Fundamental-First, Built from Scratch)** dengan aplikasi latihan **TWE Space Booking SUT v2.0** (`https://labs.testingwithekki.com`).

> **Catatan Peserta:** Repo ini adalah **safety net & pembanding** per sesi — bukan starter template yang di-clone di Sesi 1. Bangun repo pribadimu dari folder kosong supaya paham fungsi setiap file!

## Peta Branch Progresif

| Branch | Fokus Sesi & Core Components |
| :--- | :--- |
| `checkpoint/sesi-1` | Init scratch, `workers: 1`, `X-Sandbox-Id`, login valid & gagal `401`, PR register/logout |
| `checkpoint/sesi-2` | Semantic locators, Strict Mode scoping, `beforeEach` reset, Booking Drawer +/-, PR detail & cancel |
| `checkpoint/sesi-3` | Refactor `helpers/` (`daysFromNow`, `loginAs`) + `pages/` POM minimalis (`tests/web/`) |
| `checkpoint/sesi-4` | `dotenv`, multi-project `['api', 'chromium']` tanpa overwrite `extraHTTPHeaders`, 6 skenario API (`401/403/409/422`), CI 3 Secrets |
| `checkpoint/sesi-5` / `main` | Custom fixture `memberApi` (`X-Sandbox-Id` eksplisit + `dispose()`), Hybrid E2E Approval + contoh test hasil audit AI *free tier* (Hybrid Reject & Wallet Refund) |
| `bonus/multi-worker-ddt` | Materi eksplorasi mandiri pasca-kelulusan: dynamic per-worker `sandboxId` (`workers: 2`), `approverApi`, JSON DDT 5 voucher, dan `page.route()` resilience mocking |

## Menjalankan Secara Lokal

```bash
cp .env.example .env
# Edit SANDBOX_ID di .env memakai X-Sandbox-Id pribadimu
npm ci
npx playwright install chromium

npm run test:api   # atau: npx playwright test --project=api
npm run test:web   # atau: npx playwright test --project=chromium
npm test           # atau: npx playwright test
npm run test:ui    # atau: npx playwright test --ui
```

## GitHub Actions CI (3 Secrets)

Pasang 3 GitHub Secrets di **Settings → Secrets and variables → Actions**:
- `BASE_URL` = `https://labs.testingwithekki.com`
- `SANDBOX_ID` = `batch1-<nama>`
- `MEMBER1_PASSWORD` = `Password123!`

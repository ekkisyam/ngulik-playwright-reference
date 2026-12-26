# Ngulik Playwright — Branch Bonus (Multi-Worker, DDT & Network Mocking)

Branch eksplorasi mandiri pasca-kelulusan Batch 1 di atas `main`.

## Apa yang Baru di Branch Ini?
- **Dynamic per-test `sandboxId` (`workers: 2`, `fullyParallel: true`):** `fixtures/auth.fixture.ts` menimpa option fixture **`extraHTTPHeaders`** (bukan `context` mentah agar `devices['Desktop Chrome']`, viewport, dan video tetap utuh). **Tidak lagi membutuhkan `SANDBOX_ID` statis di `.env` maupun CI.**
- **Fixture `sandboxRequest`, `memberApi`, dan `approverApi`:** Isolasi paralel penuh & `dispose()` otomatis.
- **JSON Data-Driven Testing (`tests/api/vouchers-ddt.spec.ts`):** Menguji matriks 5 voucher dari `data/vouchers.json` ke **`POST /vouchers/preview`** dan **`POST /bookings`**.
- **Network Interception (`tests/web/resilience-mock.spec.ts`):** Simulasi error `500` & empty list pada fetch/XHR `/spaces` saja (tidak mencegat HTML document maupun aset gambar).

## Menjalankan Secara Lokal
```bash
cp .env.example .env
npm ci
npx playwright install chromium

npm run test:api   # atau: npx playwright test --project=api
npm run test:web   # atau: npx playwright test --project=chromium
npm test           # atau: npx playwright test
```

# Ngulik Playwright — Reference Repo (Batch 1 · Checkpoint Sesi 3)

Checkpoint Sesi 3 (**Struktur Framework Rapi & Trace Viewer**): refactor ke `helpers/` (`daysFromNow`, `loginAs`) dan `pages/` (`LoginPage`, `BookingDrawer`, `BookingsPage`) dengan aturan emas POM minimalis (assertion bisnis tetap eksplisit di `tests/web/*.spec.ts`).

```bash
npm ci
npx playwright test --trace on
```

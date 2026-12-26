import { test, expect } from '../../fixtures/auth.fixture';
import { daysFromNow } from '../../helpers/date.helper';
import { LoginPage } from '../../pages/LoginPage';
import { ApprovalsPage } from '../../pages/ApprovalsPage';

/**
 * Contoh hasil PR Sesi 5 (AI Web Free Tier + 6-Point AI Code Audit Checklist):
 * - Audit #1: Hapus waitForTimeout() yang awalnya di-generate AI setelah klik Reject.
 * - Audit #2 & #3: Ganti CSS selector & .first() dengan ApprovalsPage.rowFor() + getByRole('dialog').
 * - Audit #4: Tambahkan business assertion validasi alasan wajib, refund wallet ledger (BOOKING_REFUND_REJECT),
 *   dan isi alasan penolakan pada notifikasi BOOKING_REJECTED.
 * - Audit #5 & #6: Memakai fixture memberApi (isolasi X-Sandbox-Id + dispose()) dan helper daysFromNow(11).
 */
const APPROVER_EMAIL = process.env.APPROVER_EMAIL || 'approver@twe.test';
const APPROVER_PASSWORD = process.env.APPROVER_PASSWORD || 'Password123!';

test.describe('PR Sesi 5 — Contoh Test Hasil Audit AI (Hybrid Reject & Wallet Refund)', () => {
  test('reject tanpa alasan ditolak UI; reject dengan alasan mengembalikan saldo & kirim notifikasi', async ({
    page,
    memberApi,
  }) => {
    const rejectReason = 'Anggaran divisi kuartal ini sudah penuh.';

    // 1. Seed booking >= Rp 500.000 via memberApi
    const createRes = await memberApi.post('/bookings', {
      data: {
        spaceId: 'space-jkt-sudirman',
        date: daysFromNow(11),
        startTime: '13:00',
        endTime: '15:00',
        attendees: 12,
        purpose: 'Workshop Lintas Tim',
      },
    });
    expect(createRes.status()).toBe(201);
    const booking = (await createRes.json()) as { id: string; totalAmount: number };
    expect(booking.totalAmount).toBe(700000);

    // 2. Login APPROVER & buka modal Reject
    const loginPage = new LoginPage(page);
    const approvalsPage = new ApprovalsPage(page);

    await loginPage.goto();
    await loginPage.login(APPROVER_EMAIL, APPROVER_PASSWORD);
    await expect(page).toHaveURL(/\/approvals$/);

    const rejectDialog = await approvalsPage.openRejectModal('Auditorium Sudirman', 'Budi Santoso');
    await expect(rejectDialog).toBeVisible();

    // 3. Validasi negatif: submit alasan kosong menampilkan alert wajib diisi
    await rejectDialog.getByRole('button', { name: 'Tolak Booking' }).click();
    await expect(rejectDialog.getByRole('alert')).toContainText(/wajib diisi/i);

    // 4. Isi alasan valid & kirim penolakan
    await rejectDialog.getByLabel('Alasan penolakan').fill(rejectReason);
    await rejectDialog.getByRole('button', { name: 'Tolak Booking' }).click();
    await expect(approvalsPage.statusToast).toContainText(/REJECTED/i);

    // 5. Cross-check API: status REJECTED + refund wallet ledger + notifikasi alasan
    const checkRes = await memberApi.get(`/bookings/${booking.id}`);
    expect(checkRes.status()).toBe(200);
    const rejected = (await checkRes.json()) as { status: string; rejectionReason: string };
    expect(rejected.status).toBe('REJECTED');
    expect(rejected.rejectionReason).toBe(rejectReason);

    const walletRes = await memberApi.get('/wallet/transactions');
    expect(walletRes.status()).toBe(200);
    const wallet = (await walletRes.json()) as {
      balance: number;
      items: Array<{ type: string; bookingId: string | null; amount: number }>;
    };
    expect(wallet.balance).toBe(1000000);
    expect(
      wallet.items.some(
        (tx) =>
          tx.bookingId === booking.id &&
          tx.type === 'BOOKING_REFUND_REJECT' &&
          tx.amount === 700000,
      ),
    ).toBe(true);

    const notifRes = await memberApi.get('/notifications');
    expect(notifRes.status()).toBe(200);
    const notifBody = (await notifRes.json()) as {
      items: Array<{ type: string; bookingId: string; message: string }>;
    };
    expect(
      notifBody.items.some(
        (item) =>
          item.bookingId === booking.id &&
          item.type === 'BOOKING_REJECTED' &&
          item.message.includes(rejectReason),
      ),
    ).toBe(true);
  });
});

import { test, expect } from '../../fixtures/auth.fixture';
import { daysFromNow } from '../../helpers/date.helper';
import { LoginPage } from '../../pages/LoginPage';
import { ApprovalsPage } from '../../pages/ApprovalsPage';

const APPROVER_EMAIL = process.env.APPROVER_EMAIL || 'approver@twe.test';
const APPROVER_PASSWORD = process.env.APPROVER_PASSWORD || 'Password123!';

test.describe('Sesi 5 — Hybrid E2E Multi-Role dengan Custom Fixture memberApi', () => {
  test('seed booking >= Rp 500rb via memberApi, approve di UI, verifikasi API & notifikasi', async ({
    page,
    memberApi,
    approverApi,
  }) => {
    const createRes = await memberApi.post('/bookings', {
      data: {
        spaceId: 'space-jkt-sudirman', // Rp 350.000/jam × 2 jam = Rp 700.000
        date: daysFromNow(10),
        startTime: '09:00',
        endTime: '11:00',
        attendees: 15,
        purpose: 'Townhall QA Engineering',
      },
    });
    expect(createRes.status()).toBe(201);
    const booking = (await createRes.json()) as {
      id: string;
      status: string;
      totalAmount: number;
    };
    expect(booking.totalAmount).toBe(700000);
    expect(booking.status).toBe('PENDING_APPROVAL');

    const loginPage = new LoginPage(page);
    const approvalsPage = new ApprovalsPage(page);

    await loginPage.goto();
    await loginPage.login(APPROVER_EMAIL, APPROVER_PASSWORD);
    await expect(page).toHaveURL(/\/approvals$/);
    await expect(approvalsPage.heading).toBeVisible();

    // Cross-check antrean via approverApi fixture (paralel-aman!)
    const queueRes = await approverApi.get('/bookings?status=PENDING_APPROVAL');
    expect(queueRes.status()).toBe(200);
    const queueBody = (await queueRes.json()) as { items: Array<{ id: string }> };
    expect(queueBody.items.some((item) => item.id === booking.id)).toBe(true);

    const row = approvalsPage.rowFor('Auditorium Sudirman', 'Budi Santoso');
    await expect(row).toContainText('PENDING_APPROVAL');
    await approvalsPage.approve('Auditorium Sudirman', 'Budi Santoso');
    await expect(approvalsPage.statusToast).toContainText(/CONFIRMED/i);

    const checkRes = await memberApi.get(`/bookings/${booking.id}`);
    expect(checkRes.status()).toBe(200);
    const updated = (await checkRes.json()) as { status: string };
    expect(updated.status).toBe('CONFIRMED');

    const notifRes = await memberApi.get('/notifications');
    expect(notifRes.status()).toBe(200);
    const notifBody = (await notifRes.json()) as {
      items: Array<{ type: string; bookingId: string }>;
    };
    expect(
      notifBody.items.some(
        (item) => item.bookingId === booking.id && item.type === 'BOOKING_APPROVED',
      ),
    ).toBe(true);
  });
});

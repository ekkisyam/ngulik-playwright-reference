import { test, expect } from '@playwright/test';
import { daysFromNow } from '../../helpers/date.helper';
import { LoginPage } from '../../pages/LoginPage';
import { BookingDrawer } from '../../pages/BookingDrawer';
import { BookingsPage } from '../../pages/BookingsPage';

const MEMBER1_EMAIL = process.env.MEMBER1_EMAIL || 'member1@twe.test';
const MEMBER1_PASSWORD = process.env.MEMBER1_PASSWORD || 'Password123!';

test.describe('Web Booking — POM Minimalis (Assertion Eksplisit di Spec)', () => {
  test.beforeEach(async ({ request }) => {
    const res = await request.post('/testing/reset');
    expect(res.ok()).toBeTruthy();
  });

  test('member membuat booking Ruang Merdeka dan melihatnya di Booking Saya', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const drawer = new BookingDrawer(page);
    const bookingsPage = new BookingsPage(page);

    await loginPage.goto();
    await loginPage.login(MEMBER1_EMAIL, MEMBER1_PASSWORD);
    await expect(page).toHaveURL(/\/spaces$/);

    await drawer.openForSpace('Ruang Merdeka');
    await drawer.fillAndSubmit({
      date: daysFromNow(7),
      startTime: '09:00',
      endTime: '11:00',
      attendees: 4,
      purpose: 'Retrospective Sprint 12',
    });

    await expect(drawer.statusReceipt).toContainText('CONFIRMED');
    await expect(drawer.dialog).toContainText(/BK-[A-Z0-9]+/);
    await expect(drawer.dialog).toContainText('Retrospective Sprint 12');

    await drawer.goToMyBookings();
    await expect(page).toHaveURL(/\/bookings$/);

    const card = bookingsPage.cardFor('Ruang Merdeka');
    await expect(card).toContainText('CONFIRMED');
    await expect(card).toContainText('Retrospective Sprint 12');
  });

  test('negative UI: voucher EXPIRED10 ditolak di Booking Drawer', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const drawer = new BookingDrawer(page);

    await loginPage.goto();
    await loginPage.login(MEMBER1_EMAIL, MEMBER1_PASSWORD);
    await expect(page).toHaveURL(/\/spaces$/);

    await drawer.openForSpace('Ruang Merdeka');
    await drawer.applyVoucher('EXPIRED10');

    await expect(drawer.alertBanner).toContainText(/kedaluwarsa/i);
  });

  test('member membatalkan booking dan status berubah menjadi CANCELLED', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const drawer = new BookingDrawer(page);
    const bookingsPage = new BookingsPage(page);

    await loginPage.goto();
    await loginPage.login(MEMBER1_EMAIL, MEMBER1_PASSWORD);
    await expect(page).toHaveURL(/\/spaces$/);

    await drawer.openForSpace('Ruang Merdeka');
    await drawer.fillAndSubmit({
      date: daysFromNow(8),
      startTime: '13:00',
      endTime: '14:00',
      attendees: 2,
    });
    await expect(drawer.statusReceipt).toContainText('CONFIRMED');

    await drawer.goToMyBookings();
    await expect(page).toHaveURL(/\/bookings$/);

    await bookingsPage.cancelBooking('Ruang Merdeka');
    await expect(bookingsPage.statusToast).toContainText(/dibatalkan/i);
    await expect(bookingsPage.cardFor('Ruang Merdeka')).toContainText('CANCELLED');
  });

  test('PR Sesi 2 (Pilihan A): halaman detail /spaces/:id & Slot Availability Checker', async ({
    page,
  }) => {
    await page.goto('/spaces');

    await page
      .getByRole('article')
      .filter({ hasText: 'Ruang Merdeka' })
      .getByRole('link', { name: 'Lihat Detail' })
      .click();

    await expect(page).toHaveURL(/\/spaces\/space-jkt-merdeka$/);
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toContainText(
      'Ruang Merdeka',
    );
    await page.getByRole('button', { name: 'Cek Besok' }).click();
    await expect(page.getByRole('region', { name: 'Ketersediaan jadwal' })).toContainText(
      /Tersedia/i,
    );
  });
});

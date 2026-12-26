import { test, expect } from '@playwright/test';

function daysFromNow(days: number): string {
  const target = new Date();
  target.setDate(target.getDate() + days);
  return target.toISOString().slice(0, 10);
}

test.describe('Sesi 2 — Reliable Locators, Strict Mode & Web Booking Flow', () => {
  test.beforeEach(async ({ request }) => {
    const res = await request.post('/testing/reset');
    expect(res.ok()).toBeTruthy();
  });

  test('member membuat booking Ruang Merdeka lewat Booking Drawer dan muncul di Booking Saya', async ({
    page,
  }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill('member1@twe.test');
    await page.getByLabel('Password', { exact: true }).fill('Password123!');
    await page.getByRole('button', { name: 'Masuk' }).click();
    await expect(page).toHaveURL(/\/spaces$/);

    const card = page.getByRole('article').filter({ hasText: 'Ruang Merdeka' });
    await card.getByRole('button', { name: 'Pesan Ruang' }).click();

    const drawer = page.getByRole('dialog');
    await expect(drawer).toBeVisible();
    await drawer.getByLabel('Tanggal').fill(daysFromNow(7));
    await drawer.getByLabel('Jam Mulai').fill('09:00');
    await drawer.getByLabel('Jam Selesai').fill('11:00');
    await drawer.getByLabel('Jumlah Peserta').fill('4');
    await drawer.getByLabel('Keperluan Meeting').fill('Sprint Planning Tim QA');
    await drawer.getByRole('button', { name: 'Buat Booking' }).click();

    const receipt = drawer.getByRole('status');
    await expect(receipt).toContainText('CONFIRMED');
    await expect(drawer).toContainText(/BK-[A-Z0-9]+/);
    await expect(drawer).toContainText('Sprint Planning Tim QA');

    await drawer.getByRole('button', { name: 'Lihat Booking Saya' }).click();
    await expect(page).toHaveURL(/\/bookings$/);

    const bookingCard = page
      .getByRole('region', { name: 'Daftar Booking' })
      .getByRole('article')
      .filter({ hasText: 'Ruang Merdeka' });
    await expect(bookingCard).toContainText('CONFIRMED');
    await expect(bookingCard).toContainText('Sprint Planning Tim QA');
  });

  test('negative UI: voucher EXPIRED10 ditolak di Booking Drawer dengan pesan error', async ({
    page,
  }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill('member1@twe.test');
    await page.getByLabel('Password', { exact: true }).fill('Password123!');
    await page.getByRole('button', { name: 'Masuk' }).click();
    await expect(page).toHaveURL(/\/spaces$/);

    await page
      .getByRole('article')
      .filter({ hasText: 'Ruang Merdeka' })
      .getByRole('button', { name: 'Pesan Ruang' })
      .click();

    const drawer = page.getByRole('dialog');
    await drawer.getByLabel('Kode Voucher').fill('EXPIRED10');
    await drawer.getByRole('button', { name: 'Terapkan' }).click();

    await expect(drawer.getByRole('alert')).toContainText(/kedaluwarsa/i);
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

  test('PR Sesi 2 (Pilihan B): member membatalkan booking lewat modal konfirmasi', async ({
    page,
  }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill('member1@twe.test');
    await page.getByLabel('Password', { exact: true }).fill('Password123!');
    await page.getByRole('button', { name: 'Masuk' }).click();
    await expect(page).toHaveURL(/\/spaces$/);

    await page
      .getByRole('article')
      .filter({ hasText: 'Ruang Merdeka' })
      .getByRole('button', { name: 'Pesan Ruang' })
      .click();

    const drawer = page.getByRole('dialog');
    await drawer.getByLabel('Tanggal').fill(daysFromNow(8));
    await drawer.getByLabel('Jam Mulai').fill('13:00');
    await drawer.getByLabel('Jam Selesai').fill('14:00');
    await drawer.getByLabel('Jumlah Peserta').fill('2');
    await drawer.getByRole('button', { name: 'Buat Booking' }).click();
    await expect(drawer.getByRole('status')).toContainText('CONFIRMED');

    await drawer.getByRole('button', { name: 'Lihat Booking Saya' }).click();
    await expect(page).toHaveURL(/\/bookings$/);

    const bookingCard = page
      .getByRole('region', { name: 'Daftar Booking' })
      .getByRole('article')
      .filter({ hasText: 'Ruang Merdeka' });
    await bookingCard.getByRole('button', { name: 'Batalkan' }).click();

    const cancelDialog = page.getByRole('dialog', { name: 'Batalkan booking ini?' });
    await expect(cancelDialog).toBeVisible();
    await cancelDialog.getByRole('button', { name: 'Ya, Batalkan' }).click();

    await expect(page.getByRole('status')).toContainText(/dibatalkan/i);
    await expect(bookingCard).toContainText('CANCELLED');
  });
});

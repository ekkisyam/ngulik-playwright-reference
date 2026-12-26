import { test, expect } from '@playwright/test';

test.describe('Sesi 1 — Autentikasi Member di TWE Space', () => {
  test('member bisa login valid dan melihat katalog ruang Jakarta', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill('member1@twe.test');
    await page.getByLabel('Password', { exact: true }).fill('Password123!');
    await page.getByRole('button', { name: 'Masuk' }).click();

    await expect(page).toHaveURL(/\/spaces$/);
    await expect(page.getByRole('heading', { name: 'Cari Ruang Meeting' })).toBeVisible();

    await page
      .getByRole('group', { name: 'Filter cepat kota' })
      .getByRole('button', { name: 'Jakarta' })
      .click();

    await expect(page.getByRole('heading', { name: 'Ruang Merdeka' })).toBeVisible();
  });

  test('login gagal 401 menampilkan pesan error di role alert', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill('member1@twe.test');
    await page.getByLabel('Password', { exact: true }).fill('SalahBanget123!');
    await page.getByRole('button', { name: 'Masuk' }).click();

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('alert')).toBeVisible();
  });

  test('PR Sesi 1 (Pilihan A): register akun member baru dengan email dinamis', async ({ page }) => {
    const uniqueEmail = `member+${Date.now()}@twe.test`;

    await page.goto('/register');
    await page.getByLabel('Nama Lengkap').fill('Peserta Baru');
    await page.getByLabel('Email').fill(uniqueEmail);
    await page.getByLabel('Password', { exact: true }).fill('Password123!');
    await page.getByRole('button', { name: 'Daftar' }).click();

    await expect(page).toHaveURL(/\/spaces$/);
    await expect(page.getByRole('button', { name: /Peserta Baru/i })).toBeVisible();
  });

  test('PR Sesi 1 (Pilihan B): member bisa logout lewat Account Menu dropdown', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill('member1@twe.test');
    await page.getByLabel('Password', { exact: true }).fill('Password123!');
    await page.getByRole('button', { name: 'Masuk' }).click();
    await expect(page).toHaveURL(/\/spaces$/);

    await page.getByRole('button', { name: /Budi Santoso/i }).click();
    await page.getByRole('button', { name: 'Keluar' }).click();

    await expect(page).toHaveURL(/\/login$/);
  });
});

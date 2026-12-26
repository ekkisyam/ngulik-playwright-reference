import { test, expect } from '@playwright/test';
import { loginAs } from '../../helpers/auth.helper';
import { LoginPage } from '../../pages/LoginPage';

test.describe('Web Auth — Refactor Helper & POM Minimalis', () => {
  test('member bisa login valid dan melihat katalog ruang Jakarta', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login('member1@twe.test', 'Password123!');

    await expect(page).toHaveURL(/\/spaces$/);
    await expect(page.getByRole('heading', { name: 'Cari Ruang Meeting' })).toBeVisible();

    await page
      .getByRole('group', { name: 'Filter cepat kota' })
      .getByRole('button', { name: 'Jakarta' })
      .click();

    await expect(page.getByRole('heading', { name: 'Ruang Merdeka' })).toBeVisible();
  });

  test('login gagal 401 menampilkan pesan error di role alert', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login('member1@twe.test', 'SalahBanget123!');

    await expect(page).toHaveURL(/\/login$/);
    await expect(loginPage.alertBanner).toBeVisible();
  });

  test('member bisa logout lewat Account Menu dropdown', async ({ page }) => {
    await loginAs(page, 'member1@twe.test', 'Password123!');
    await expect(page).toHaveURL(/\/spaces$/);

    await page.getByRole('button', { name: /Budi Santoso/i }).click();
    await page.getByRole('button', { name: 'Keluar' }).click();

    await expect(page).toHaveURL(/\/login$/);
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
});

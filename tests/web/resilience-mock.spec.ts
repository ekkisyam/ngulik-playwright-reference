import { test, expect } from '../../fixtures/auth.fixture';

function isSpacesApiRequest(urlString: string, resourceType: string): boolean {
  if (resourceType !== 'fetch' && resourceType !== 'xhr') return false;
  return new URL(urlString).pathname === '/spaces';
}

test.describe('Bonus — Network Interception & Resilience Mocking (page.route)', () => {
  test('simulasi 500 pada GET /spaces menampilkan role="alert" & tombol Coba Lagi', async ({
    page,
  }) => {
    await page.route('**/spaces*', async (route) => {
      if (!isSpacesApiRequest(route.request().url(), route.request().resourceType())) {
        await route.continue();
        return;
      }
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Simulasi server down 500' }),
      });
    });

    await page.goto('/spaces');

    await expect(page.getByRole('alert')).toContainText(/Gagal memuat daftar ruang/i);
    await expect(page.getByRole('button', { name: 'Coba Lagi' })).toBeVisible();
  });

  test('simulasi empty list pada GET /spaces menampilkan empty state & tombol Reset Filter', async ({
    page,
  }) => {
    await page.route('**/spaces*', async (route) => {
      if (!isSpacesApiRequest(route.request().url(), route.request().resourceType())) {
        await route.continue();
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ items: [], total: 0, page: 1, limit: 6, totalPages: 1 }),
      });
    });

    await page.goto('/spaces');

    await expect(page.getByRole('status')).toContainText(/Belum ada ruang yang cocok/i);
    await expect(page.getByRole('button', { name: 'Reset Filter' })).toBeVisible();
  });
});

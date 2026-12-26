import type { Locator, Page } from '@playwright/test';

export class BookingsPage {
  readonly listRegion: Locator;
  readonly statusToast: Locator;

  constructor(private readonly page: Page) {
    this.listRegion = page.getByRole('region', { name: 'Daftar Booking' });
    this.statusToast = page.getByRole('status');
  }

  cardFor(spaceName: string): Locator {
    return this.listRegion.getByRole('article').filter({ hasText: spaceName });
  }

  async cancelBooking(spaceName: string): Promise<void> {
    await this.cardFor(spaceName).getByRole('button', { name: 'Batalkan' }).click();
    const confirmDialog = this.page.getByRole('dialog', { name: 'Batalkan booking ini?' });
    await confirmDialog.getByRole('button', { name: 'Ya, Batalkan' }).click();
  }
}

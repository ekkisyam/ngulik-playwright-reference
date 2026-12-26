import type { Locator, Page } from '@playwright/test';

export interface BookingFormInput {
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  purpose?: string;
  voucherCode?: string;
}

export class BookingDrawer {
  readonly dialog: Locator;
  readonly statusReceipt: Locator;
  readonly alertBanner: Locator;

  constructor(private readonly page: Page) {
    this.dialog = page.getByRole('dialog');
    this.statusReceipt = this.dialog.getByRole('status');
    this.alertBanner = this.dialog.getByRole('alert');
  }

  async openForSpace(spaceName: string): Promise<void> {
    await this.page
      .getByRole('article')
      .filter({ hasText: spaceName })
      .getByRole('button', { name: 'Pesan Ruang' })
      .click();
  }

  async fillAndSubmit(input: BookingFormInput): Promise<void> {
    await this.dialog.getByLabel('Tanggal').fill(input.date);
    await this.dialog.getByLabel('Jam Mulai').fill(input.startTime);
    await this.dialog.getByLabel('Jam Selesai').fill(input.endTime);
    await this.dialog.getByLabel('Jumlah Peserta').fill(String(input.attendees));
    if (input.purpose) {
      await this.dialog.getByLabel('Keperluan Meeting').fill(input.purpose);
    }
    if (input.voucherCode) {
      await this.applyVoucher(input.voucherCode);
    }
    await this.dialog.getByRole('button', { name: 'Buat Booking' }).click();
  }

  async applyVoucher(code: string): Promise<void> {
    await this.dialog.getByLabel('Kode Voucher').fill(code);
    await this.dialog.getByRole('button', { name: 'Terapkan' }).click();
  }

  async goToMyBookings(): Promise<void> {
    await this.dialog.getByRole('button', { name: 'Lihat Booking Saya' }).click();
  }
}

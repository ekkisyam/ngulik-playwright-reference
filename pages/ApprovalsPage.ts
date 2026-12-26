import type { Locator, Page } from '@playwright/test';

export class ApprovalsPage {
  readonly heading: Locator;
  readonly statusToast: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Dashboard Approver' });
    this.statusToast = page.getByRole('status');
  }

  rowFor(spaceName: string, requesterName: string): Locator {
    return this.page
      .getByRole('row')
      .filter({ hasText: spaceName })
      .filter({ hasText: requesterName });
  }

  async approve(spaceName: string, requesterName: string): Promise<void> {
    await this.rowFor(spaceName, requesterName)
      .getByRole('button', { name: 'Approve' })
      .click();
  }

  async openRejectModal(spaceName: string, requesterName: string): Promise<Locator> {
    await this.rowFor(spaceName, requesterName)
      .getByRole('button', { name: 'Reject' })
      .click();
    return this.page.getByRole('dialog');
  }
}

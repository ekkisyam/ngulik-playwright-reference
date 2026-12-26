import voucherCases from '../../data/vouchers.json';
import { test, expect } from '../../fixtures/auth.fixture';
import { daysFromNow } from '../../helpers/date.helper';

test.describe('Bonus — Data-Driven Testing 5 Skenario Voucher (Multi-Worker Parallel)', () => {
  for (const tc of voucherCases) {
    test(`POST /vouchers/preview — ${tc.name}`, async ({ memberApi }) => {
      const res = await memberApi.post('/vouchers/preview', {
        data: {
          spaceId: 'space-jkt-merdeka',
          startTime: '09:00',
          endTime: '11:00', // subtotal Rp 300.000
          voucherCode: tc.voucherCode,
        },
      });

      const expectedPreviewStatus = tc.expectedStatus === 201 ? 200 : tc.expectedStatus;
      expect(res.status()).toBe(expectedPreviewStatus);
      const body = (await res.json()) as {
        valid?: boolean;
        discount?: number;
        totalAmount?: number;
        message?: string;
      };

      if (expectedPreviewStatus === 200) {
        expect(body.valid).toBe(true);
        expect(body.discount).toBe(tc.expectedDiscount);
        expect(body.totalAmount).toBe(tc.expectedTotal);
      } else {
        expect((body.message || '').toLowerCase()).toContain(
          (tc.expectedErrorSubstring || '').toLowerCase(),
        );
      }
    });

    test(`POST /bookings — ${tc.name}`, async ({ memberApi }) => {
      const res = await memberApi.post('/bookings', {
        data: {
          spaceId: 'space-jkt-merdeka',
          date: daysFromNow(14),
          startTime: '09:00',
          endTime: '11:00', // subtotal Rp 300.000
          attendees: 4,
          voucherCode: tc.voucherCode,
        },
      });

      expect(res.status()).toBe(tc.expectedStatus);
      const body = (await res.json()) as {
        discount?: number;
        totalAmount?: number;
        status?: string;
        message?: string;
      };

      if (tc.expectedStatus === 201) {
        expect(body.discount).toBe(tc.expectedDiscount);
        expect(body.totalAmount).toBe(tc.expectedTotal);
        expect(body.status).toBe('CONFIRMED');
      } else {
        expect((body.message || '').toLowerCase()).toContain(
          (tc.expectedErrorSubstring || '').toLowerCase(),
        );
      }
    });
  }
});

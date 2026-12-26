import { test, expect, type APIRequestContext } from '@playwright/test';
import { daysFromNow } from '../../helpers/date.helper';

const MEMBER1_EMAIL = process.env.MEMBER1_EMAIL || 'member1@twe.test';
const MEMBER1_PASSWORD = process.env.MEMBER1_PASSWORD || 'Password123!';
const MEMBER2_EMAIL = process.env.MEMBER2_EMAIL || 'member2@twe.test';
const MEMBER2_PASSWORD = process.env.MEMBER2_PASSWORD || 'Password123!';
const APPROVER_EMAIL = process.env.APPROVER_EMAIL || 'approver@twe.test';
const APPROVER_PASSWORD = process.env.APPROVER_PASSWORD || 'Password123!';

async function loginToken(
  request: APIRequestContext,
  email: string,
  password: string,
): Promise<string> {
  const res = await request.post('/auth/login', { data: { email, password } });
  expect(res.status()).toBe(200);
  const body = (await res.json()) as { token: string };
  return body.token;
}

test.describe('Sesi 4 — Space Booking REST API Suite', () => {
  test.beforeEach(async ({ request }) => {
    const resetRes = await request.post('/testing/reset');
    expect(resetRes.status()).toBe(200);
  });

  test('1. Positive — GET /spaces filter kota & kapasitas', async ({ request }) => {
    const res = await request.get('/spaces?city=Jakarta&minCapacity=6');
    expect(res.status()).toBe(200);

    const body = (await res.json()) as { items: Array<{ city: string; capacity: number }> };
    expect(body.items.length).toBeGreaterThan(0);
    for (const space of body.items) {
      expect(space.city).toBe('Jakarta');
      expect(space.capacity).toBeGreaterThanOrEqual(6);
    }
  });

  test('2. Positive — Auth chaining POST /bookings hitung diskon & status bisnis', async ({
    request,
  }) => {
    const token = await loginToken(request, MEMBER1_EMAIL, MEMBER1_PASSWORD);

    const createRes = await request.post('/bookings', {
      headers: { Authorization: `Bearer ${token}` },
      data: {
        spaceId: 'space-jkt-merdeka',
        date: daysFromNow(7),
        startTime: '09:00',
        endTime: '11:00',
        attendees: 4,
        purpose: 'API Contract Review',
        voucherCode: 'HEMAT20',
      },
    });
    expect(createRes.status()).toBe(201);

    const booking = (await createRes.json()) as {
      bookingCode: string;
      subtotal: number;
      discount: number;
      totalAmount: number;
      status: string;
    };
    expect(booking.bookingCode).toMatch(/^BK-/);
    expect(booking.subtotal).toBe(300000);
    expect(booking.discount).toBe(60000);
    expect(booking.totalAmount).toBe(240000);
    expect(booking.status).toBe('CONFIRMED');
  });

  test('3. Negative 401 — akses GET /bookings tanpa token ditolak', async ({ request }) => {
    const res = await request.get('/bookings');
    expect(res.status()).toBe(401);
    const body = (await res.json()) as { message: string };
    expect(body.message).toBeTruthy();
  });

  test('4. Negative 409 — double-booking slot bersinggungan ditolak', async ({ request }) => {
    const token = await loginToken(request, MEMBER1_EMAIL, MEMBER1_PASSWORD);
    const bookingDate = daysFromNow(8);

    const first = await request.post('/bookings', {
      headers: { Authorization: `Bearer ${token}` },
      data: {
        spaceId: 'space-jkt-merdeka',
        date: bookingDate,
        startTime: '10:00',
        endTime: '12:00',
        attendees: 3,
      },
    });
    expect(first.status()).toBe(201);

    const clash = await request.post('/bookings', {
      headers: { Authorization: `Bearer ${token}` },
      data: {
        spaceId: 'space-jkt-merdeka',
        date: bookingDate,
        startTime: '11:00',
        endTime: '13:00',
        attendees: 3,
      },
    });
    expect(clash.status()).toBe(409);
  });

  test('5. Negative 422 — booking tanggal masa lalu ditolak', async ({ request }) => {
    const token = await loginToken(request, MEMBER1_EMAIL, MEMBER1_PASSWORD);

    const res = await request.post('/bookings', {
      headers: { Authorization: `Bearer ${token}` },
      data: {
        spaceId: 'space-jkt-merdeka',
        date: '2020-01-10',
        startTime: '09:00',
        endTime: '11:00',
        attendees: 2,
      },
    });
    expect(res.status()).toBe(422);
    const body = (await res.json()) as { errors?: Record<string, string[]> };
    expect(body.errors?.date).toBeTruthy();
  });

  test('6. Security 403 — RBAC (APPROVER buat booking) & IDOR (member2 intip member1)', async ({
    request,
  }) => {
    const member1Token = await loginToken(request, MEMBER1_EMAIL, MEMBER1_PASSWORD);
    const member2Token = await loginToken(request, MEMBER2_EMAIL, MEMBER2_PASSWORD);
    const approverToken = await loginToken(request, APPROVER_EMAIL, APPROVER_PASSWORD);

    const rbacRes = await request.post('/bookings', {
      headers: { Authorization: `Bearer ${approverToken}` },
      data: {
        spaceId: 'space-jkt-merdeka',
        date: daysFromNow(9),
        startTime: '09:00',
        endTime: '10:00',
        attendees: 2,
      },
    });
    expect(rbacRes.status()).toBe(403);

    const created = await request.post('/bookings', {
      headers: { Authorization: `Bearer ${member1Token}` },
      data: {
        spaceId: 'space-jkt-merdeka',
        date: daysFromNow(9),
        startTime: '13:00',
        endTime: '14:00',
        attendees: 2,
      },
    });
    expect(created.status()).toBe(201);
    const { id } = (await created.json()) as { id: string };

    const idorRes = await request.get(`/bookings/${id}`, {
      headers: { Authorization: `Bearer ${member2Token}` },
    });
    expect(idorRes.status()).toBe(403);
  });
});

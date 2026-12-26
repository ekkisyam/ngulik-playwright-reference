import { test as base, expect, type APIRequestContext } from '@playwright/test';

export interface WorkshopFixtures {
  memberApi: APIRequestContext;
}

const SANDBOX_ID = process.env.SANDBOX_ID || 'ref-batch1-main';
const MEMBER1_EMAIL = process.env.MEMBER1_EMAIL || 'member1@twe.test';
const MEMBER1_PASSWORD = process.env.MEMBER1_PASSWORD || 'Password123!';

export const test = base.extend<WorkshopFixtures>({
  memberApi: async ({ playwright, baseURL }, use) => {
    // 1. Setup: newContext() TIDAK mewarisi use.extraHTTPHeaders dari playwright.config.ts
    const setupCtx = await playwright.request.newContext({
      baseURL,
      extraHTTPHeaders: {
        'X-Sandbox-Id': SANDBOX_ID,
      },
    });

    const resetRes = await setupCtx.post('/testing/reset');
    expect(resetRes.status()).toBe(200);

    const loginRes = await setupCtx.post('/auth/login', {
      data: { email: MEMBER1_EMAIL, password: MEMBER1_PASSWORD },
    });
    expect(loginRes.status()).toBe(200);
    const { token } = (await loginRes.json()) as { token: string };
    await setupCtx.dispose();

    // 2. Context terautentikasi untuk test
    const memberCtx = await playwright.request.newContext({
      baseURL,
      extraHTTPHeaders: {
        'X-Sandbox-Id': SANDBOX_ID,
        Authorization: `Bearer ${token}`,
      },
    });

    await use(memberCtx);

    // 3. Teardown wajib
    await memberCtx.dispose();
  },
});

export { expect };

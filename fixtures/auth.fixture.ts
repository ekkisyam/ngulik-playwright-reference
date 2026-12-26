import { test as base, expect, type APIRequestContext } from '@playwright/test';

export interface BonusWorkshopFixtures {
  sandboxId: string;
  sandboxRequest: APIRequestContext;
  memberApi: APIRequestContext;
  approverApi: APIRequestContext;
}

const MEMBER1_EMAIL = process.env.MEMBER1_EMAIL || 'member1@twe.test';
const MEMBER1_PASSWORD = process.env.MEMBER1_PASSWORD || 'Password123!';
const APPROVER_EMAIL = process.env.APPROVER_EMAIL || 'approver@twe.test';
const APPROVER_PASSWORD = process.env.APPROVER_PASSWORD || 'Password123!';

export const test = base.extend<BonusWorkshopFixtures>({
  sandboxId: async ({}, use, testInfo) => {
    const id = `bonus-w${testInfo.parallelIndex}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    await use(id);
  },

  // Override option fixture extraHTTPHeaders (BUKAN context!) agar devices['Desktop Chrome'], viewport & video tetap utuh
  extraHTTPHeaders: async ({ extraHTTPHeaders, sandboxId }, use) => {
    await use({
      ...extraHTTPHeaders,
      'X-Sandbox-Id': sandboxId,
    });
  },

  sandboxRequest: async ({ playwright, baseURL, sandboxId }, use) => {
    const ctx = await playwright.request.newContext({
      baseURL,
      extraHTTPHeaders: { 'X-Sandbox-Id': sandboxId },
    });
    const resetRes = await ctx.post('/testing/reset');
    expect(resetRes.status()).toBe(200);
    await use(ctx);
    await ctx.dispose();
  },

  memberApi: async ({ playwright, baseURL, sandboxId, sandboxRequest }, use) => {
    const loginRes = await sandboxRequest.post('/auth/login', {
      data: { email: MEMBER1_EMAIL, password: MEMBER1_PASSWORD },
    });
    expect(loginRes.status()).toBe(200);
    const { token } = (await loginRes.json()) as { token: string };

    const memberCtx = await playwright.request.newContext({
      baseURL,
      extraHTTPHeaders: {
        'X-Sandbox-Id': sandboxId,
        Authorization: `Bearer ${token}`,
      },
    });
    await use(memberCtx);
    await memberCtx.dispose();
  },

  approverApi: async ({ playwright, baseURL, sandboxId, sandboxRequest }, use) => {
    const loginRes = await sandboxRequest.post('/auth/login', {
      data: { email: APPROVER_EMAIL, password: APPROVER_PASSWORD },
    });
    expect(loginRes.status()).toBe(200);
    const { token } = (await loginRes.json()) as { token: string };

    const approverCtx = await playwright.request.newContext({
      baseURL,
      extraHTTPHeaders: {
        'X-Sandbox-Id': sandboxId,
        Authorization: `Bearer ${token}`,
      },
    });
    await use(approverCtx);
    await approverCtx.dispose();
  },
});

export { expect };

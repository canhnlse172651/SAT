import { expect, test } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import { api, call, closeOpened, newHv, rid, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-20.3] TC-182 mua không bị từ chối theo giới tính', async ({ browser }) => {
  for (const [fig, item, price] of [[STARTER_FIGURES.male, 'bottom:flare', 250], [STARTER_FIGURES.female, 'hat:fedora', 300]] as const) {
    const { page } = await newHv(browser);
    await api(page, 'PUT', '/api/me/figure', fig);
    await wallet(page, { balance: 5000 });
    const r = await call(page, 'POST', '/api/store/purchases', { itemId: item, price, requestId: rid() });
    expect(r.status, JSON.stringify(r.body)).toBe(201);
    expect((await api(page, 'GET', '/api/store')).items.find((i: { id: string }) => i.id === item).owned).toBe(true);
  }
});

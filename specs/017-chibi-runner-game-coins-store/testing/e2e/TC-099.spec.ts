import { expect, test } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import { api, call, closeOpened, newHv, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-11.2] TC-099 lưu nhân vật có món chưa sở hữu bị từ chối', async ({ browser }) => {
  const { page } = await newHv(browser);
  await wallet(page, { balance: 0, owned: [] });
  const before = (await api(page, 'GET', '/api/me/figure')).figure;
  const r = await call(page, 'PUT', '/api/me/figure', { ...STARTER_FIGURES.female, hat: 'crown' });
  console.log(r.status, JSON.stringify(r.body));
  expect(r.status).toBe(400);
  expect(r.body.error.details?.reason).toBe('notOwned');
  expect((await api(page, 'GET', '/api/me/figure')).figure).toEqual(before);
  await wallet(page, { owned: ['hat:crown'] });
  const ok = await call(page, 'PUT', '/api/me/figure', { ...STARTER_FIGURES.female, hat: 'crown' });
  expect(ok.status).toBe(200);
  expect((await api(page, 'GET', '/api/me/figure')).figure.hat).toBe('crown');
});

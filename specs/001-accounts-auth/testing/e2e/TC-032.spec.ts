import { test, expect } from '@playwright/test';
import { api, newStudent, seedGvPage, waitStatus } from './helpers';

test('[001:AC-7.6] TC-032 HV Chưa kích hoạt chọn được trong workspace; kích hoạt giữ nguyên bản ghi (id)', async ({ browser }) => {
  const { ctx, page } = await seedGvPage(browser);
  const hv = await newStudent(page);
  const list = await api(page, 'GET', `/api/students?status=pending&q=${encodeURIComponent(hv.email)}`);
  const found = list.items.find((s: { id: string }) => s.id === hv.id);
  expect(found).toBeTruthy();
  expect(found.status).toBe('pending');

  await api(page, 'POST', `/api/students/${hv.id}/activate`);
  await waitStatus(page, hv.id, 'active');
  const after = await api(page, 'GET', `/api/students/${hv.id}`);
  expect(after.id).toBe(hv.id);
  expect(after.email).toBe(hv.email);
  expect(after.createdAt).toBe(found.createdAt);
  await ctx.close();
});

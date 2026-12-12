import { test, expect } from '@playwright/test';
import { activeStudent, api, call, newGvPage } from './helpers';

const STUDENT_KEYS = ['avatarUrl', 'classCount', 'createdAt', 'displayName', 'email', 'failReason', 'id', 'lastLoginAt', 'mailKind', 'note', 'phone', 'status'];

test('[001:AC-20.5] [001:AC-20.6] TC-077 API học viên của GV không có dữ liệu tự học; HV không có Bài nộp xóa được', async ({ browser }) => {
  const { ctx, page } = await newGvPage(browser, 'Cô Riêng Tư');
  const hv = await activeStudent(page, { name: 'Có Tự Học' });
  // 1. every 001 endpoint about students
  const list = await api(page, 'GET', '/api/students');
  for (const s of list.items) expect(Object.keys(s).sort()).toEqual(STUDENT_KEYS);
  expect(Object.keys(list).sort()).toEqual(['counts', 'items', 'limit', 'page', 'total', 'workspaceTotal']);
  const one = await api(page, 'GET', `/api/students/${hv.id}`);
  expect(Object.keys(one).sort()).toEqual(STUDENT_KEYS);
  expect(JSON.stringify([list, one])).not.toMatch(/srs|vocab|tu-?hoc|selfStudy|hanzi|mock|thi-?thu|deck/i);
  // 2. delete the student (no Bài nộp)
  const del = await call(page, 'DELETE', `/api/students/${hv.id}`);
  expect(del.status).toBe(204);
  expect((await call(page, 'GET', `/api/students/${hv.id}`)).status).toBe(404);
  await ctx.close();
});

import { Logger, type MessageEvent } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { cityPlayerProfileSchema, vnDay } from '@sat/shared';
import { type Model, Types } from 'mongoose';
import type { Subscription } from 'rxjs';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { FILE_STORAGE, type FileStorage } from '../../common/ports/index.js';
import { createTestApp, loginAs, makeGv, makeHv, type TestApp } from '../../test/index.js';
import { CLASS_MODEL, MEMBER_MODEL } from '../classes/classes.model.js';
import { PROFILE_MODEL } from '../profile/profile.model.js';
import { CityHub } from './city-hub.js';

/**
 * V26-106 (020 REQ-16): GET /api/city/players/:userId/profile — the "Hồ sơ" card of another HV met in the city, and
 * 011's photo access widened to an HV who sees the owner in the city (AC-16.3, AC-16.4, AC-16.8).
 */
let t: TestApp;
let hub: CityHub;
const subs: Subscription[] = [];

beforeAll(async () => {
  t = await createTestApp();
  hub = t.app.get(CityHub, { strict: false });
});
afterAll(async () => {
  await t.close();
});
afterEach(() => {
  // leaving the city: a stream closed before its device used it is removed at once
  for (const s of subs.splice(0)) s.unsubscribe();
  vi.restoreAllMocks();
});

const model = (name: string) => t.app.get<Model<unknown>>(getModelToken(name), { strict: false });
const oid = (id: string) => new Types.ObjectId(id);

/** The HV is on S26 (its SSE stream open). */
function enter(workspaceId: string, userId: string, name = 'HV') {
  subs.push(
    hub
      .join({ workspaceId, userId, name, figure: null }, { tab: `tab-${userId}` })
      .subscribe((_m: MessageEvent) => undefined),
  );
}

const get = (cookie: string, id: string) =>
  request(t.app.getHttpServer()).get(`/api/city/players/${id}/profile`).set('Cookie', cookie);

/** Two HVs of one workspace, both signed in. */
async function pair(names: [string, string] = ['Trần An', 'Lê Bích']) {
  const gv = await makeGv(t.app);
  const a = await makeHv(t.app, { workspaceId: gv.workspaceId, displayName: names[0] });
  const b = await makeHv(t.app, { workspaceId: gv.workspaceId, displayName: names[1] });
  const la = await loginAs(t.app, 'HV', { workspaceId: gv.workspaceId, userId: a.id });
  return { ws: gv.workspaceId, gv, a, b, cookie: la.cookie };
}

/** A class of `ws` with `studentId` as a current member. */
async function classWith(
  ws: string,
  studentId: string,
  name: string,
  startDate: string,
  endDate: string | null = null,
  removed = false,
) {
  const { insertedId } = await model(CLASS_MODEL).collection.insertOne({
    workspaceId: oid(ws),
    name,
    nameKey: name.toLowerCase(),
    createKey: `test-${name}`, // unique per workspace (index workspaceId_1_createKey_1), REG-02
    searchKey: name.toLowerCase(),
    startDate,
    endDate,
    curriculumId: new Types.ObjectId(),
    memberCount: 1,
    hidden: [],
    deadlines: [],
    version: 1,
  });
  await model(MEMBER_MODEL).collection.insertOne({
    workspaceId: oid(ws),
    classId: insertedId,
    studentId: oid(studentId),
    joinedAt: startDate,
    removedAt: removed ? new Date() : null,
    history: [],
  });
}

const day = (offsetDays: number) => vnDay(new Date(t.clock.now().getTime() + offsetDays * 864e5));

describe('GET /api/city/players/:userId/profile (V26-106)', () => {
  it('AC-16.3: Họ tên, default photos and "Chưa có lớp đang học" for a player in the same city', async () => {
    const { ws, a, b, cookie } = await pair();
    enter(ws, a.id, 'Trần An');
    enter(ws, b.id, 'Lê Bích');
    const res = await get(cookie, b.id);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      id: b.id,
      name: 'Lê Bích',
      avatarUrl: null,
      coverUrl: null,
      classLine: 'Chưa có lớp đang học',
    });
  });

  it("AC-16.3: the class line lists only the player's Đang học classes (newest start first, 3 then +k lớp)", async () => {
    const { ws, a, b, cookie } = await pair();
    await classWith(ws, b.id, 'HSK1-K10', day(-30));
    await classWith(ws, b.id, 'HSK1-K11', day(-20));
    await classWith(ws, b.id, 'HSK2-K01', day(-10));
    await classWith(ws, b.id, 'HSK2-K02', day(-5));
    await classWith(ws, b.id, 'Sắp mở', day(5)); // Sắp bắt đầu — not "Đang học"
    await classWith(ws, b.id, 'Đã xong', day(-60), day(-1)); // Đã kết thúc
    await classWith(ws, b.id, 'Đã rời', day(-3), null, true); // removed from the class
    enter(ws, a.id);
    enter(ws, b.id);
    const res = await get(cookie, b.id);
    expect(res.status).toBe(200);
    expect(res.body.classLine).toBe('HSK2-K02 · HSK2-K01 · HSK1-K11 +1 lớp');
  });

  it('AC-16.4: nothing private — the strict card only (no e-mail, phone, scores, xu)', async () => {
    const { ws, a, b, cookie } = await pair();
    enter(ws, a.id);
    enter(ws, b.id);
    const res = await get(cookie, b.id);
    expect(cityPlayerProfileSchema.safeParse(res.body).success).toBe(true);
    expect(Object.keys(res.body).sort()).toEqual([
      'avatarUrl',
      'classLine',
      'coverUrl',
      'id',
      'name',
    ]);
    expect(JSON.stringify(res.body)).not.toContain('@');
  });

  it('AC-16.8: one 404 — target not in the city, caller not in the city, self, malformed id, other workspace, GV', async () => {
    const { ws, a, b, cookie } = await pair();
    // b not in the city
    enter(ws, a.id);
    expect((await get(cookie, b.id)).status).toBe(404);
    // the caller not in the city (b is)
    for (const s of subs.splice(0)) s.unsubscribe();
    enter(ws, b.id);
    expect((await get(cookie, b.id)).status).toBe(404);
    enter(ws, a.id);
    expect((await get(cookie, b.id)).status).toBe(200);
    // self, malformed
    expect((await get(cookie, a.id)).status).toBe(404);
    for (const bad of ['xyz', '123', `${b.id}0`, 'bot-x'])
      expect((await get(cookie, bad)).status).toBe(404);
    // an HV of another workspace standing in its own city
    const other = await makeHv(t.app);
    enter(other.workspaceId, other.id);
    expect((await get(cookie, other.id)).status).toBe(404);
    // the GV of the workspace
    const gv = await loginAs(t.app, 'GV', { workspaceId: ws });
    expect((await get(gv.cookie, b.id)).status).toBe(404);
    // the error contract, no detail on why
    const res = await get(cookie, other.id);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('a player who leaves the city is 404 at once', async () => {
    const { ws, a, b, cookie } = await pair();
    enter(ws, a.id);
    enter(ws, b.id);
    expect((await get(cookie, b.id)).status).toBe(200);
    subs.pop()?.unsubscribe();
    expect((await get(cookie, b.id)).status).toBe(404);
  });

  it('logs city.profile.view with ids only (NFR-7)', async () => {
    const { ws, a, b, cookie } = await pair(['Trần Văn Ẩn', 'Lê Thị Bích']);
    enter(ws, a.id);
    enter(ws, b.id);
    const spy = vi.spyOn(Logger.prototype, 'log');
    await get(cookie, b.id);
    const lines = spy.mock.calls
      .map((c) => c[0] as Record<string, unknown>)
      .filter((l) => typeof l === 'object' && l?.['action'] === 'city.profile.view');
    expect(lines).toEqual([
      { action: 'city.profile.view', result: 'ok', userId: a.id, targetId: b.id },
    ]);
    expect(JSON.stringify(spy.mock.calls)).not.toMatch(/Bích|Ẩn/);
  });
});

describe('011 photos for an HV met in the city (V26-106, AC-14.2 widened)', () => {
  it("the card's photo addresses load for a non-classmate HV while both are in the city, 404 after", async () => {
    const { ws, a, b, cookie } = await pair();
    const files = t.app.get<FileStorage>(FILE_STORAGE, { strict: false });
    const png = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
      'base64',
    );
    const meta = await files.put({
      workspaceId: ws,
      ownerId: b.id,
      filename: 'anh-dai-dien.png',
      contentType: 'image/png',
      bytes: png,
    });
    const updatedAt = new Date('2026-12-01T00:00:00Z');
    await model(PROFILE_MODEL).collection.insertOne({
      workspaceId: oid(ws),
      userId: oid(b.id),
      avatar: { fileId: meta.id, updatedAt },
      cover: null,
      removedNotice: null,
      photoSaves: [],
      figure: null,
      figureSavedAt: null,
      version: 1,
    });
    const photo = () =>
      request(t.app.getHttpServer()).get(`/api/profile-photos/${meta.id}`).set('Cookie', cookie);
    // not classmates, not in the city: 011 AC-14.2 as before
    expect((await photo()).status).toBe(404);
    enter(ws, a.id);
    enter(ws, b.id);
    const card = await get(cookie, b.id);
    expect(card.body.avatarUrl).toBe(`/api/profile-photos/${meta.id}?v=${updatedAt.getTime()}`);
    expect(card.body.coverUrl).toBeNull();
    const ok = await photo();
    expect(ok.status).toBe(200);
    expect(ok.headers['content-type']).toContain('image/png');
    // b leaves the city: the photo is no longer served to a
    subs.pop()?.unsubscribe();
    expect((await photo()).status).toBe(404);
  });
});

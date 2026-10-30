import { expect, test } from '@playwright/test';
import {
  api,
  getLesson,
  gvPage,
  hvPage,
  newClass,
  newCurriculum,
  newLesson,
  publishLesson,
  publishedStep,
  saveStep,
  storageBytes,
  taggedPng,
  upload,
} from './helpers';

test('[004:AC-3.8] [004:AC-4.8] [004:AC-5.5] [004:NFR-6] TC-120 gallery and word pictures: signed links for the HV, released when removed', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  const a = (await upload(page, 'image', 'a.png', Buffer.concat([taggedPng('a'), Buffer.alloc(1000)]))).body;
  const b = (await upload(page, 'image', 'b.png', Buffer.concat([taggedPng('b'), Buffer.alloc(1100)]))).body;
  const w = (await upload(page, 'image', 'w.png', Buffer.concat([taggedPng('w'), Buffer.alloc(1200)]))).body;
  const word = { hanzi: '爱情', pinyin: 'àiqíng', pos: '', meaning: 'tình yêu', example: '', image: w };
  const gallery = { id: 'g', type: 'gallery', caption: '', images: [{ id: 'i1', file: a, label: 'A' }, { id: 'i2', file: b, label: 'B' }] };
  const step = await publishedStep(page, les.id, 'Ảnh', [{ id: 'v', type: 'vocab', words: [word] }, gallery]);
  await publishLesson(page, les.id);
  const hv = await hvPage(browser);
  const cls = await newClass(page, cur.id, [hv.who.user.id]);

  // 1. The HV gets a signed link of their own for each picture, and each opens.
  const view = await api(hv.page, 'GET', `/api/learn/classes/${cls.id}/steps/${step}`);
  const urls: string[] = [
    view.step.blocks[1].images[0].file.url,
    view.step.blocks[1].images[1].file.url,
    view.step.blocks[0].words[0].image.url,
  ];
  for (const url of urls) {
    expect(url).toMatch(/[?&]exp=\d+&sig=[\w-]+/);
    expect((await hv.page.request.get(url)).status()).toBe(200);
  }

  // 2.–3. The GV reads the storage, removes the gallery and the word picture, saves.
  const used = await storageBytes(page);
  const v = (await getLesson(page, les.id)).items[0];
  expect(v.status).toBe('published');
  await saveStep(page, les.id, step, 'Ảnh', { goal: '', blocks: [{ id: 'v', type: 'vocab', words: [{ ...word, image: null }] }] });

  // 4. The old links answer 404; the storage drops by the three files.
  for (const url of urls) expect((await hv.page.request.get(url)).status()).toBe(404);
  expect(await storageBytes(page)).toBe(used - (a.size + b.size + w.size));
});

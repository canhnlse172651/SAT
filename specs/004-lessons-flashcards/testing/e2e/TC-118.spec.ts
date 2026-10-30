import { expect, test } from '@playwright/test';
import { strFromU8, unzipSync } from 'fflate';
import { ORIGIN, addStep, api, getLesson, gvPage, newCurriculum, newLesson, saveStep, vocab, xlsx } from './helpers';

const HEAD = ['Chữ Hán', 'Pinyin', 'Loại từ', 'Nghĩa tiếng Việt', 'Ví dụ'];
const NO_DETAILS = { radicals: '', collocations: '', exampleMeaning: '', image: null };

test('[004:AC-4.8] [004:AC-12.1] TC-118 older vocabulary content and the Excel import work without "Chi tiết"', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  const id = await addStep(page, les.id);
  // Content written the old way: words with the five columns only.
  const old = { goal: '', blocks: [vocab([{ hanzi: '爱情', pinyin: 'àiqíng', pos: 'Danh từ', meaning: 'tình yêu', example: '' }])] };
  await saveStep(page, les.id, id, 'Cũ', old);

  // 1. The step reads with the new fields empty.
  const read = (await getLesson(page, les.id)).items[0];
  expect(read.content.blocks[0].words[0]).toMatchObject({ hanzi: '爱情', meaning: 'tình yêu', ...NO_DETAILS });
  // 2. The old content (without the new fields) saves again.
  await saveStep(page, les.id, id, 'Cũ', old);
  expect((await getLesson(page, les.id)).items[0].content.blocks[0].words[0]).toMatchObject(NO_DETAILS);

  // 3. The template keeps its five columns; an import of 2 rows gives words without "Chi tiết".
  const tpl = await page.request.get('/api/steps/template.xlsx');
  expect(tpl.status()).toBe(200);
  const files = unzipSync(new Uint8Array(await tpl.body()));
  const firstRow = strFromU8(files['xl/worksheets/sheet1.xml']!).match(/<row[^>]*>([\s\S]*?)<\/row>/)![1]!;
  expect([...firstRow.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1])).toEqual(HEAD);

  const res = await page.request.post('/api/steps/import', {
    headers: { Origin: ORIGIN, 'Content-Type': 'application/octet-stream' },
    data: xlsx([HEAD, ['你好', 'ni3 hao3', 'Cụm từ', 'xin chào', ''], ['谢谢', 'xiè xie', 'Động từ', 'cảm ơn', '谢谢你']]),
  });
  expect(res.status()).toBe(200);
  const preview = await res.json();
  expect(preview.errors).toEqual([]);
  expect(preview.rows).toHaveLength(2);
  for (const row of preview.rows) expect(Object.keys(row).sort()).toEqual(['example', 'hanzi', 'line', 'meaning', 'pinyin', 'pos']);
  // The rows become words of the block (what "Thêm 2 từ hợp lệ" does) and have empty details once saved.
  const words = preview.rows.map(({ line: _line, ...w }: { line: number }) => w);
  await saveStep(page, les.id, id, 'Cũ', { goal: '', blocks: [vocab(words)] });
  const saved = (await getLesson(page, les.id)).items[0].content.blocks[0].words;
  expect(saved).toHaveLength(2);
  for (const w of saved) expect(w).toMatchObject(NO_DETAILS);
  await api(page, 'GET', '/api/steps/storage');
});

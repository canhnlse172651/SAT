import { expect, test } from '@playwright/test';
import { ORIGIN, addStep, freshGvPage, getLesson, gvPage, newCurriculum, newLesson, taggedPng, upload } from './helpers';

test('[004:AC-3.8] [004:NFR-6] TC-110 the API keeps a "Bộ ảnh" to 12 images, labels of 100 and own files', async ({ browser }) => {
  const other = await freshGvPage(browser); // the second GV's workspace
  const foreign = (await upload(other.page, 'image', 'khac.png', taggedPng('khac'))).body;

  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  const id = await addStep(page, les.id);
  const files: { id: string }[] = [];
  for (let i = 1; i <= 13; i++) files.push((await upload(page, 'image', `a${i}.png`, taggedPng(`a${i}`))).body);
  const item = async () => (await getLesson(page, les.id)).items.find((i: { id: string }) => i.id === id);
  const put = async (images: { file: unknown; label: string }[]) => {
    const res = await page.request.put(`/api/lessons/${les.id}/items/${id}`, {
      headers: { Origin: ORIGIN },
      data: {
        expectedVersion: (await item()).version,
        title: 'Bộ ảnh',
        content: {
          goal: '',
          blocks: [{ id: 'g1', type: 'gallery', caption: '', images: images.map((im, i) => ({ id: `i${i}`, ...im })) }],
        },
      },
    });
    return { status: res.status(), body: await res.json() };
  };

  // 1. 13 images: refused, nothing changes.
  const empty = (await item()).content;
  const r1 = await put(files.map((file) => ({ file, label: '' })));
  expect(r1.status).toBeGreaterThanOrEqual(400);
  expect(r1.status).toBeLessThan(500);
  expect((await item()).content).toEqual(empty);

  // 2. 12 images with labels of up to 100 characters: saved in order with their labels.
  const labels = files.slice(0, 12).map((_, i) => (i === 0 ? 'x'.repeat(100) : i === 1 ? '法律' : `N${i}`));
  const r2 = await put(files.slice(0, 12).map((file, i) => ({ file, label: labels[i]! })));
  expect(r2.status).toBe(200);
  const saved = (await item()).content;
  expect(saved.blocks[0].images.map((im: { file: { id: string } }) => im.file.id)).toEqual(
    files.slice(0, 12).map((f) => f.id),
  );
  expect(saved.blocks[0].images.map((im: { label: string }) => im.label)).toEqual(labels);

  // 3. A label of 101 characters: refused, the saved content stays.
  const r3 = await put([{ file: files[0], label: 'y'.repeat(101) }]);
  expect(r3.status).toBeGreaterThanOrEqual(400);
  expect(r3.status).toBeLessThan(500);
  expect((await item()).content).toEqual(saved);

  // 4. An image of another workspace: "Chưa lưu được: Tệp không hợp lệ".
  const r4 = await put([{ file: foreign, label: '' }]);
  expect(r4.status).toBe(422);
  expect(r4.body.error.message).toBe('Chưa lưu được: Tệp không hợp lệ');
  expect((await item()).content).toEqual(saved);
});

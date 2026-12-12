import { expect, test } from '@playwright/test';
import { boardStates, evidence, freshStudents, gvPage, hvPage, newClass, panel, panelBoard, scheduledExam, startOnScreen, uid } from './helpers';

test('[006:AC-9.15] TC-129 1280 px: a number of the "Câu hỏi" card moves the question card, no popup, the panel unchanged', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const [h] = await freshStudents(page, 1);
  const A = await newClass(page, [h!]);
  const name = `TC-129 ${uid()}`;
  await scheduledExam(page, { name, classIds: [A.id] });
  const hv = await hvPage(browser, h!, { viewport: { width: 1280, height: 800 } });
  const p = hv.page;
  await startOnScreen(p, name);
  await expect(p.getByRole('heading', { name: 'Câu 1/3', exact: true })).toBeVisible();
  const board = panelBoard(p);
  const before = { box: await panel(p).boundingBox(), cards: await panel(p).getByRole('heading', { level: 2 }).allInnerTexts() };
  // Count every dialog that appears (none may open or close).
  await p.evaluate(() => {
    (window as unknown as { __dialogs: number }).__dialogs = 0;
    new MutationObserver((ms) => {
      for (const m of ms)
        for (const n of [...m.addedNodes, ...m.removedNodes])
          if (n instanceof Element && (n.matches('[role=dialog],[role=alertdialog],dialog') || n.querySelector('[role=dialog],[role=alertdialog],dialog')))
            (window as unknown as { __dialogs: number }).__dialogs++;
    }).observe(document.body, { childList: true, subtree: true });
  });
  const dialogsSeen = () => p.evaluate(() => (window as unknown as { __dialogs: number }).__dialogs);
  const panelNow = async () => ({ box: await panel(p).boundingBox(), cards: await panel(p).getByRole('heading', { level: 2 }).allInnerTexts() });

  // 1. Number 3.
  await board.getByRole('button', { name: /^Câu 3 · / }).click();
  await expect(p.getByRole('heading', { name: 'Câu 3/3', exact: true })).toBeVisible();
  await expect(p.getByRole('region', { name: 'Câu 3' })).toBeVisible();
  await expect(p.getByRole('region', { name: /^Câu [12]$/ })).toHaveCount(0);
  expect(await boardStates(board)).toEqual(['Câu 1 · chưa trả lời', 'Câu 2 · chưa trả lời', 'Câu 3 · chưa trả lời [đang xem]']);
  expect(await dialogsSeen(), 'no popup opened or closed').toBe(0);
  await expect(p.getByRole('dialog')).toHaveCount(0);
  expect(await panelNow(), 'left panel unchanged').toEqual(before);
  await evidence(p, 'TC-129', 1);
  // 2. Number 2.
  await board.getByRole('button', { name: /^Câu 2 · / }).click();
  await expect(p.getByRole('heading', { name: 'Câu 2/3', exact: true })).toBeVisible();
  await expect(p.getByRole('region', { name: 'Câu 2' })).toBeVisible();
  expect(await boardStates(board)).toEqual(['Câu 1 · chưa trả lời', 'Câu 2 · chưa trả lời [đang xem]', 'Câu 3 · chưa trả lời']);
  expect(await dialogsSeen()).toBe(0);
  expect(await panelNow()).toEqual(before);
  await evidence(p, 'TC-129', 2);
});

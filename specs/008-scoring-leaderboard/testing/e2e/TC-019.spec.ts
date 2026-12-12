import { expect, test } from '@playwright/test';
import {
  LESSONS, archiveSet, chooseLesson, closeOpened, evidence, expectMine, gvPage, hiddenNote, myScore, mySetRow, openS09, refresh,
  tc016Data, useClockReset,
} from './helpers';

test.afterEach(closeOpened);

useClockReset();

test('[008:AC-4.6] [008:AC-11.3] TC-019 an archived set keeps submitted points, an overdue 0 is dropped', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page: gv } = await gvPage(browser);
  const d = await tc016Data(browser, gv);
  await openS09(d.an);
  await myScore(d.an);
  await openS09(d.dung);
  await myScore(d.dung);

  // 1. GV archives S3b. 2. "Làm mới" (Bài 3 chosen in the "Bài" dropdown to see its list).
  await archiveSet(gv, d.r, 'S3b');
  await refresh(d.an);
  await chooseLesson(d.an, LESSONS[2]);
  await expectMine(d.an, { avgEx: '88,3' });
  await expect(hiddenNote(d.an)).toHaveText('Nội dung đã ẩn: 1 bộ bài tập · 75 điểm');
  await expect(mySetRow(d.an, 'Luyện mẫu câu')).toHaveCount(0);
  await expect(mySetRow(d.an, 'Luyện từ mới')).toHaveCount(1);
  await evidence(d.an, 'TC-019', 1);
  await refresh(d.dung);
  await chooseLesson(d.dung, LESSONS[2]);
  await expectMine(d.dung, { avgEx: '70,0' });
  await expect(mySetRow(d.dung, 'Luyện mẫu câu')).toHaveCount(0);
  await expect(hiddenNote(d.dung)).toHaveCount(0);
  await evidence(d.dung, 'TC-019', 2);

  // 3. GV restores S3b; "Làm mới": as before the archive.
  await archiveSet(gv, d.r, 'S3b', true);
  await refresh(d.an);
  await chooseLesson(d.an, LESSONS[2]);
  await expect(mySetRow(d.an, 'Luyện mẫu câu').locator('.rk-row__pts')).toHaveText('75/100');
  await expect(hiddenNote(d.an)).toHaveCount(0);
  await expectMine(d.an, { avgEx: '88,3' });
  await refresh(d.dung);
  await chooseLesson(d.dung, LESSONS[2]);
  const s3b = mySetRow(d.dung, 'Luyện mẫu câu');
  await expect(s3b).toContainText('Quá hạn');
  await expect(s3b.locator('.rk-row__pts')).toHaveText('0/100');
  await expectMine(d.dung, { avgEx: '46,7' });
  await evidence(d.dung, 'TC-019', 3);
});

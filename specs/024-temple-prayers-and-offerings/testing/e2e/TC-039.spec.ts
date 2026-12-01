import { expect, test } from '@playwright/test';
import { HD, closeOpened, enterHall, evidence, newHv, openPrayer, openTemple, prayApi, prayerBox, prayerField, sitOn } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-7.1] TC-039 the "Cầu nguyện" box: empty field, placeholder, 0/500, "Hôm nay: 2/10", the teacher line above the buttons', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: HD });
  // hôm nay đã gửi 2 lời
  for (const t of ['Lời một', 'Lời hai']) expect((await prayApi(page, t)).status).toBe(201);
  await openTemple(page);
  await enterHall(page);
  await sitOn(page, 9);
  // 1. "Cầu nguyện"
  await openPrayer(page);
  const box = prayerBox(page);
  const field = prayerField(page);
  await expect(field).toHaveValue('');
  await expect(field).toHaveAttribute('placeholder', 'Viết lời cầu nguyện của bạn…');
  await expect(box.getByText('0/500', { exact: true })).toBeVisible();
  await expect(box.getByText('Hôm nay: 2/10 lời cầu nguyện', { exact: true })).toBeVisible();
  const teacher = box.getByText('Giáo viên của bạn đọc được lời cầu nguyện này. Học viên khác không đọc được.', { exact: true });
  await expect(teacher).toBeVisible();
  const cancel = box.getByRole('button', { name: 'Hủy' });
  const send = box.getByRole('button', { name: 'Gửi lời cầu nguyện' });
  await expect(cancel).toBeVisible();
  await expect(send).toBeVisible();
  const tb = (await teacher.boundingBox())!;
  const cb = (await cancel.boundingBox())!;
  const sb = (await send.boundingBox())!;
  console.log('teacher', JSON.stringify(tb), 'cancel', JSON.stringify(cb), 'send', JSON.stringify(sb));
  // "ngay trên các nút": the line ends just above both buttons
  expect(tb.y + tb.height).toBeLessThanOrEqual(Math.min(cb.y, sb.y) + 1);
  expect(Math.min(cb.y, sb.y) - (tb.y + tb.height)).toBeLessThan(40);
  await evidence(page, 'TC-039', 1);
});

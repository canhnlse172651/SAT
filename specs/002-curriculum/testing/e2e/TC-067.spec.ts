import { test, expect, type Locator, type Page } from '@playwright/test';
import { addItem, addLesson, asGv, createCurriculum, lessonRow, publishLesson, shot, uid } from './helpers';

test.use({ viewport: { width: 1280, height: 800 } });

const setOf = (n: number, tag: string) => ({
  questions: Array.from({ length: n }, (_, i) => ({
    type: 'mcq',
    prompt: `${tag} câu ${i + 1}?`,
    options: ['Xin chào', 'Tạm biệt'],
    answer: 0,
  })),
});

/** Distance between the heading and the top of its scrolling content area (px). */
const offsetFromTop = (heading: Locator) =>
  heading.evaluate((el) => {
    let sc = el.parentElement;
    while (sc && !(sc.scrollHeight > sc.clientHeight && /(auto|scroll)/.test(getComputedStyle(sc).overflowY)))
      sc = sc.parentElement;
    const top = sc ? sc.getBoundingClientRect().top : 0;
    return el.getBoundingClientRect().top - top;
  });

const openPreview = async (page: Page) => {
  await lessonRow(page, 'Bài 1').getByRole('button', { name: 'Xem như học viên: Bài 1' }).click();
  await expect(page).toHaveURL(/\/xem-truoc$/);
};

test('[002:AC-16.7] [002:AC-16.8] [002:AC-16.9] TC-067 Web / Mobile: mặc định Web, giữ vị trí bước, bộ đang mở và lựa chọn, nhớ trong phiên', async ({
  page,
}) => {
  await asGv(page);
  const c = await createCurriculum(page, `TC-067 ${uid()}`, 1);
  const l = await addLesson(page, c.id, 'Bài 1');
  const ids: string[] = [];
  for (let i = 1; i <= 8; i++)
    ids.push(
      await addItem(page, l.id, 'lesson', {
        title: `Bước ${i}`,
        content: {
          blocks: [
            { type: 'text', text: `Nội dung bước ${i} — 你好 nǐ hǎo` },
            { type: 'text', text: `Đoạn hai của bước ${i}.` },
          ],
        },
      }),
    );
  for (let i = 1; i <= 12; i++)
    ids.push(await addItem(page, l.id, 'exercise', { title: `Bộ ${i}`, content: setOf(i === 11 ? 7 : 1, `Bộ ${i}`) }));
  await publishLesson(page, l.id, ids);
  const url = `/gv/giao-trinh/${c.id}/bai/${l.id}/xem-truoc`;

  // B1: "Web" by default, wide layout, the Bài học tab has the "Mục lục" sidebar.
  await page.goto(`/gv/giao-trinh/${c.id}`);
  await openPreview(page);
  const mode = page.getByRole('radiogroup', { name: 'Chế độ hiển thị' });
  await expect(mode.getByRole('radio', { name: 'Web' })).toHaveAttribute('aria-checked', 'true');
  const screen = page.locator('.pv-frame__screen');
  expect((await screen.boundingBox())!.width).toBeGreaterThan(600);
  const article = page.getByRole('article');
  const sidebar = article.getByRole('complementary').getByRole('navigation', { name: 'Mục lục' });
  await expect(sidebar).toBeVisible();

  // B2: step 6 from the TOC; Mobile keeps step 6 at the top and entry 6 highlighted; back on Web still at step 6.
  await sidebar.getByRole('button', { name: '6. Bước 6' }).click();
  const h6 = article.getByRole('heading', { name: 'Bước 6', exact: true });
  await expect(sidebar.getByRole('button', { name: '6. Bước 6' })).toHaveAttribute('aria-current', 'location');
  await expect.poll(() => offsetFromTop(h6)).toBeLessThan(40);
  await shot(page, 'TC-067', 1);

  await mode.getByRole('radio', { name: 'Mobile' }).click();
  await expect(mode.getByRole('radio', { name: 'Mobile' })).toHaveAttribute('aria-checked', 'true');
  expect(await screen.evaluate((el) => getComputedStyle(el).width)).toBe('375px');
  await expect(article.getByRole('complementary')).toHaveCount(0);
  const tocBtn = page.getByRole('button', { name: 'Mục lục', exact: true });
  await expect(tocBtn).toBeVisible();
  await expect(article.getByText('Nội dung bước 6 — 你好 nǐ hǎo', { exact: true })).toBeVisible();
  await expect.poll(() => offsetFromTop(h6)).toBeLessThan(40);
  await expect.poll(() => offsetFromTop(h6)).toBeGreaterThanOrEqual(0);
  await shot(page, 'TC-067', 2);
  await tocBtn.click();
  const sheet = page.getByRole('dialog');
  await expect(sheet.getByRole('button').first()).toHaveAccessibleName('Đóng');
  await expect(sheet.getByRole('button', { name: '6. Bước 6' })).toHaveAttribute('aria-current', 'location');
  await sheet.getByRole('button', { name: 'Đóng' }).click();

  await mode.getByRole('radio', { name: 'Web' }).click();
  await expect(sidebar).toBeVisible();
  await expect(sidebar.getByRole('button', { name: '6. Bước 6' })).toHaveAttribute('aria-current', 'location');
  await expect.poll(() => offsetFromTop(h6)).toBeLessThan(40);

  // B3: tab, switch, set 11 open on its page 2 and the chosen answer survive Web → Mobile; back to list page 2.
  await page.getByRole('tab', { name: /Bài tập/ }).click();
  const panel = page.getByRole('tabpanel');
  await panel.getByRole('switch', { name: 'Gồm cả mục Nháp' }).click();
  await panel.getByRole('navigation', { name: 'Phân trang' }).getByRole('button', { name: 'Trang 2' }).click();
  await panel.getByRole('button', { name: /^11 Bộ 11 / }).click();
  const set = page.getByRole('article', { name: 'Bộ 11' });
  await set.getByRole('radio', { name: 'A Xin chào' }).first().check();
  await set.getByRole('navigation', { name: 'Phân trang' }).getByRole('button', { name: 'Trang 2' }).click();
  await mode.getByRole('radio', { name: 'Mobile' }).click();
  await expect(mode.getByRole('radio', { name: 'Mobile' })).toHaveAttribute('aria-checked', 'true');
  expect(await screen.evaluate((el) => getComputedStyle(el).width)).toBe('375px');
  await expect(page.getByRole('tab', { name: /Bài tập/ })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('switch', { name: 'Gồm cả mục Nháp' })).toHaveAttribute('aria-checked', 'true');
  await expect(set).toBeVisible();
  await expect(set.getByText('Câu 6/7', { exact: true })).toBeVisible();
  await expect(set.getByText('Câu 7/7', { exact: true })).toBeVisible();
  await expect(set.getByRole('navigation', { name: 'Phân trang' }).getByRole('button', { name: 'Trang 2' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(set.getByRole('button', { name: 'Câu 1 · đã hoàn thành' })).toBeVisible();
  await shot(page, 'TC-067', 3);
  await set.getByRole('navigation', { name: 'Phân trang' }).getByRole('button', { name: 'Trang 1' }).click();
  await expect(set.getByRole('radio', { name: 'A Xin chào' }).first()).toBeChecked();
  await set.getByRole('button', { name: 'Về danh sách bộ bài tập' }).click();
  await expect(panel.getByRole('list').first().getByRole('button')).toHaveCount(2);
  await expect(panel.getByRole('button', { name: /^11 Bộ 11 / })).toBeVisible();
  await expect(panel.getByRole('navigation', { name: 'Phân trang' }).getByRole('button', { name: 'Trang 2' })).toHaveAttribute(
    'aria-current',
    'page',
  );

  // B4: leave and reopen T21 — still "Mobile".
  await page.getByRole('button', { name: 'Thoát xem trước' }).click();
  await expect(page).toHaveURL(new RegExp(`/gv/giao-trinh/${c.id}$`));
  await openPreview(page);
  await expect(page.getByRole('radiogroup', { name: 'Chế độ hiển thị' }).getByRole('radio', { name: 'Mobile' })).toHaveAttribute(
    'aria-checked',
    'true',
  );

  // B5: sign out (T17) and sign in again (A01): a new session starts on "Web".
  await page.goto('/gv/tai-khoan');
  await page.getByRole('button', { name: 'Đăng xuất' }).first().click();
  await page.getByRole('alertdialog', { name: 'Đăng xuất khỏi SAT?' }).getByRole('button', { name: 'Đăng xuất' }).click();
  await expect(page).toHaveURL(/\/dang-nhap/);
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill('lan@sat.dev');
  await page.getByRole('textbox', { name: 'Mật khẩu', exact: true }).fill('LanHSK2026');
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await expect(page).toHaveURL(/\/gv/);
  await page.goto(url);
  await expect(page.getByRole('radiogroup', { name: 'Chế độ hiển thị' }).getByRole('radio', { name: 'Web' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  await shot(page, 'TC-067', 4);
});

import { expect, test } from '@playwright/test';
import { closeOpened, evidence, guideRows, openGuide, openMap3d, seedHv } from './helpers';

test.afterEach(closeOpened);

const TOP = ['Khu trò chơi', 'Cửa hàng', 'Công viên', 'Số may mắn', 'Giao tiếp', 'Chùa', 'Nhà sinh hoạt cộng đồng', 'Trang trại bò sữa'];
const SUB = ['Nhà hàng', 'Khách sạn', 'Siêu thị & chợ', 'Trà sữa & cà phê', 'Đi lại & hỏi đường', 'Bệnh viện & nhà thuốc', 'Ngân hàng & bưu điện', 'Ga tàu', 'Sân bay'];

test('[022:AC-2.6] TC-012 "Chỉ đường": 8 top rows, the "Giao tiếp" group with the 9 topic places, no scrolling', async ({ browser }) => {
  test.setTimeout(300_000);
  for (const vp of [{ width: 360, height: 640 }, { width: 430, height: 932 }, { width: 1280, height: 720 }, { width: 1920, height: 1080 }]) {
    const { page, ctx } = await seedHv(browser, 2, { viewport: vp });
    await openMap3d(page);
    await openGuide(page);
    expect(await guideRows(page), `${vp.width}`).toEqual(TOP);
    const menu = page.getByRole('menu', { name: 'Chỉ đường' });
    const group = menu.getByRole('menuitem', { name: 'Giao tiếp' });
    // wait for the 3D icons
    await expect.poll(async () => page.locator('.village-guide__icon:not(.village-guide__icon--wait)').count(), { timeout: 30_000 }).toBeGreaterThan(5);
    await expect(group.locator('img'), 'the group row has its 3D icon').toHaveCount(1, { timeout: 30_000 });
    const groupSrc = await group.locator('img').getAttribute('src');
    // the main menu box before the group opens (on phones the group covers the menu — test case: not checked while open)
    const mb = (await menu.boundingBox())!;
    await group.click();
    const sub = page.getByRole('menu', { name: 'Giao tiếp' });
    await expect(sub).toBeVisible();
    const names = (await sub.locator('.village-guide__name').allInnerTexts()).map((s) => s.trim());
    const phone = vp.width < 600;
    if (phone) expect(names[0], 'phone: back row').toBe('Quay lại · Giao tiếp');
    expect(names.filter((n) => !n.startsWith('Quay lại')), `${vp.width}`).toEqual(SUB);
    // each row its own 3D icon; the group's icon = the restaurant's
    await expect.poll(async () => sub.locator('img.village-guide__icon').count(), { timeout: 30_000 }).toBe(9);
    const srcs = await sub.locator('img.village-guide__icon').evaluateAll((els) => els.map((e) => (e as HTMLImageElement).src));
    expect(new Set(srcs).size, 'nine different icons').toBe(9);
    expect(groupSrc, 'group icon = Nhà hàng').toBe(srcs[0]);
    // nine rows without scrolling
    const sc = await sub.evaluate((e) => ({ s: e.scrollHeight, c: e.clientHeight }));
    expect(sc.s, `${vp.width}×${vp.height} no scroll`).toBeLessThanOrEqual(sc.c);
    // beside the menu on wide screens, over it on phones
    const sb = (await sub.boundingBox())!;
    if (phone) expect(Math.abs(sb.x - mb.x) < 40 || sb.x <= mb.x + mb.width / 2, 'covers the menu').toBe(true);
    else expect(sb.x + sb.width <= mb.x + 2 || sb.x >= mb.x + mb.width - 2, 'beside the menu').toBe(true);
    await evidence(page, 'TC-012', `${vp.width}x${vp.height}`);
    await ctx.close();
  }
});

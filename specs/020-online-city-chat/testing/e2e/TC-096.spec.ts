import { expect, test } from '@playwright/test';
import { HD, SMALL, channelTab, chatTab, city, closeOpened, evidence, foldButton, menu, openCity, optionsButton, startChat } from './helpers';

test.afterEach(closeOpened);

const LONG = 'Nguyễn Hoàng Thị Phương Thảo Minh Châu Anh'.slice(0, 40);

test('[020:AC-13.1] TC-096 pill tab bar "Kênh chung" then "Trò chuyện với B" (long name cut with "…", full name in a tooltip), round "Tùy chọn" then "Thu gọn" on the right, note per tab; only "Kênh chung" after the end', async ({ browser }) => {
  test.setTimeout(300_000);
  for (const vp of [HD, SMALL]) {
    const { hvs: [a, b] } = await city(browser, ['Trần An', LONG], { viewport: vp });
    await openCity(a!.page);
    await openCity(b!.page);
    await startChat(a!, b!);
    // 1.
    const tabs = a!.page.locator('[role="tablist"] [role="tab"]');
    expect(await tabs.evaluateAll((els) => els.map((e) => e.getAttribute('data-tab')))).toEqual(['channel', 'chat']);
    await expect(chatTab(a!.page)).toHaveAttribute('aria-selected', 'true');
    const bgSel = await chatTab(a!.page).evaluate((el) => getComputedStyle(el).backgroundColor);
    const bgOff = await channelTab(a!.page).evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(bgSel).not.toBe(bgOff);
    const cut = await chatTab(a!.page).evaluate((el) => {
      const t = (el.querySelector('.city-tab__name') ?? el) as HTMLElement;
      const c = getComputedStyle(t);
      return { over: t.scrollWidth > t.clientWidth, ell: c.textOverflow };
    });
    expect(cut.over && cut.ell === 'ellipsis', `cut with … ${JSON.stringify(cut)}`).toBe(true);
    // 2. tooltip with the full name: hover and focus
    const tip = chatTab(a!.page).locator('.city-tip');
    await chatTab(a!.page).hover();
    await expect(tip).toBeVisible();
    await expect(tip).toHaveText(`Trò chuyện với ${LONG}`);
    await a!.page.mouse.move(5, 5);
    await chatTab(a!.page).focus();
    await expect(tip).toBeVisible();
    // 3. "Tùy chọn" then "Thu gọn" right of the tabs
    const tb = (await a!.page.locator('[role="tablist"]').boundingBox())!;
    const ob = (await optionsButton(a!.page).boundingBox())!;
    const fb = (await foldButton(a!.page).boundingBox())!;
    expect(ob.x).toBeGreaterThanOrEqual(tb.x + tb.width - 2);
    expect(fb.x).toBeGreaterThan(ob.x);
    expect(Math.abs(ob.width - ob.height)).toBeLessThanOrEqual(2);
    await optionsButton(a!.page).hover();
    await expect(optionsButton(a!.page).locator('.city-tip')).toHaveText('Tùy chọn');
    await foldButton(a!.page).hover();
    await expect(foldButton(a!.page).locator('.city-tip')).toHaveText('Thu gọn');
    // 4. note per tab
    await expect(a!.page.locator('#city-tabpanel-chat .city-panel__note')).toHaveText('Cuộc trò chuyện này không được lưu lại.');
    await channelTab(a!.page).click();
    await expect(a!.page.locator('#city-tabpanel-channel .city-panel__note')).toHaveText('Tin nhắn Kênh chung được giữ 24 giờ.');
    await evidence(a!.page, 'TC-096', `${vp.width}-1`);
    // 5. after the end: only "Kênh chung"
    await chatTab(a!.page).click();
    await optionsButton(a!.page).click();
    await menu(a!.page).getByRole('menuitem', { name: 'Kết thúc' }).click();
    await a!.page.getByRole('alertdialog').getByRole('button', { name: 'Kết thúc' }).click();
    await expect(tabs).toHaveCount(1);
    await expect(channelTab(a!.page)).toBeVisible();
    await a!.ctx.close();
    await b!.ctx.close();
  }
});

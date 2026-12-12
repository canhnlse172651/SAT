/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read computed styles */
import { expect, test, type Page } from '@playwright/test';
import { axe } from './a11y';
import { HD, PHONE, card, city, closeOpened, evidence, onlineButton, openCity, player, playersDialog, row, toGazebo } from './helpers';
import { profileBox, tapBody, waitProfile } from './profile-helpers';

test.afterEach(closeOpened);

const nums = (c: string) => (c.match(/[\d.]+/g) ?? []).map(Number);

/** The frame of the open box: background (rgb + alpha), backdrop filter, corners, place, text colour, button sizes. */
async function frame(page: Page) {
  // measure the settled box: wait for the kit's entrance animations (rise / sheet slide-in, scrim fade) to end
  await profileBox(page).evaluate((el) =>
    Promise.all(
      [el, el.parentElement]
        .flatMap((n) => (n ? n.getAnimations() : []))
        .filter((a) => a.effect?.getTiming().iterations !== Infinity)
        .map((a) => a.finished.catch(() => undefined)),
    ),
  );
  return profileBox(page).evaluate((el) => {
    const c = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const bar = document.querySelector('.village-bar, .village__bar, header')?.getBoundingClientRect() ?? null;
    const title = el.querySelector('.overlay__title');
    const buttons = Array.from(el.querySelectorAll('button')).map((b) => {
      const q = b.getBoundingClientRect();
      return { name: b.getAttribute('aria-label') ?? b.textContent?.trim(), w: q.width, h: q.height };
    });
    return {
      bg: c.backgroundColor,
      backdrop: c.backdropFilter || (c as any).webkitBackdropFilter || 'none',
      radius: [c.borderTopLeftRadius, c.borderTopRightRadius, c.borderBottomRightRadius, c.borderBottomLeftRadius].map(parseFloat),
      rect: { x: r.x, y: r.y, w: r.width, h: r.height, right: window.innerWidth - r.right, bottom: window.innerHeight - r.bottom },
      bar: bar && { bottom: bar.bottom },
      vw: window.innerWidth,
      vh: window.innerHeight,
      ink: title ? getComputedStyle(title).color : c.color,
      buttons,
    };
  });
}

function checkFrame(f: any, tag: string, opaque: boolean) {
  const [r, g, b, a = 1] = nums(f.bg);
  console.log(`TC-124 ${tag}`, JSON.stringify(f));
  // soft: the phone run still checks its layout when the opaque mode fails
  if (opaque) expect.soft(a, `${tag}: alpha ≥ 0.95`).toBeGreaterThanOrEqual(0.95);
  else {
    expect(a, `${tag}: alpha 0.65 – 0.75`).toBeGreaterThanOrEqual(0.65);
    expect(a, `${tag}: alpha 0.65 – 0.75`).toBeLessThanOrEqual(0.75);
  }
  expect(Math.max(r!, g!, b!), `${tag}: near black`).toBeLessThanOrEqual(60);
  expect(f.backdrop, `${tag}: no backdrop-filter`).toBe('none');
  expect(nums(f.ink).slice(0, 3).every((v) => v >= 235), `${tag}: white text ${f.ink}`).toBe(true);
  for (const btn of f.buttons) {
    expect(btn.w, `${tag}: button ${btn.name} width`).toBeGreaterThanOrEqual(44);
    expect(btn.h, `${tag}: button ${btn.name} height`).toBeGreaterThanOrEqual(44);
  }
  if (f.vw > 430) {
    expect(Math.min(...f.radius), `${tag}: corners`).toBeGreaterThanOrEqual(16);
    expect(f.rect.right, `${tag}: near the right edge`).toBeLessThanOrEqual(80);
    expect(f.rect.y, `${tag}: under the top bar`).toBeGreaterThanOrEqual(f.bar ? f.bar.bottom - 1 : 40);
    expect(f.rect.y, `${tag}: right under the top bar`).toBeLessThanOrEqual((f.bar ? f.bar.bottom : 64) + 40);
  } else {
    expect(f.rect.x, `${tag}: full width`).toBeLessThanOrEqual(0.5);
    expect(f.rect.w, `${tag}: full width`).toBeGreaterThanOrEqual(f.vw - 1);
    expect(Math.abs(f.rect.bottom), `${tag}: on the bottom edge`).toBeLessThanOrEqual(1);
    expect(f.radius[0], `${tag}: top-left rounded`).toBeGreaterThanOrEqual(16);
    expect(f.radius[1], `${tag}: top-right rounded`).toBeGreaterThanOrEqual(16);
    expect(f.radius[2] + f.radius[3], `${tag}: bottom corners square`).toBe(0);
  }
}

/** Presses Tab (up to `max` times) until `pred` holds for the focused element. */
async function tabTo(page: Page, pred: (el: Element) => boolean, max = 60) {
  for (let k = 0; k < max; k++) {
    await page.keyboard.press('Tab');
    if (await page.evaluate(`(${pred.toString()})(document.activeElement)`)) return;
  }
  throw new Error('not reached by Tab');
}

test('[020:AC-16.7] TC-124 "Hồ sơ" frame like "Nhiệm vụ hằng ngày" (≈ 70 %, dark, no blur, white text, ≥ 44 px buttons), right / bottom sheet, keyboard way via "Người chơi online" with focus trap and return, axe AA, opaque under reduced motion + more contrast', async ({ browser }) => {
  test.setTimeout(400_000);
  const bName = 'Phan Thị Bích';
  const cName = 'Đỗ Cường';
  for (const [tag, viewport] of [['hd', HD], ['phone', PHONE]] as const) {
    // run 1: normal look
    const { hvs: [a, b, c] } = await city(browser, ['Trần An', bName, cName], { viewport });
    await openCity(a!.page);
    await openCity(b!.page);
    await expect.poll(async () => (await player(a!.page, b!.id))?.near, { timeout: 10_000 }).toBe(true);
    // 1. A taps B; the frame
    await tapBody(a!.page, b!.id);
    await waitProfile(a!.page, b!.id);
    checkFrame(await frame(a!.page), `${tag} run 1`, false);
    // the green focus ring of the box's buttons (keyboard focus)
    await a!.page.keyboard.press('Tab');
    const ring = await a!.page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const c = getComputedStyle(el);
      return { inBox: !!el.closest('.city-profile'), outline: `${c.outlineStyle} ${c.outlineWidth} ${c.outlineColor}`, color: c.outlineColor };
    });
    console.log(`TC-124 ${tag} focus ring`, JSON.stringify(ring));
    expect(ring.inBox).toBe(true);
    const [rr, rg, rb] = nums(ring.color);
    expect(rg! > rr! && rg! > rb! && rg! >= 150, `green focus ring ${ring.color}`).toBe(true);
    await evidence(a!.page, 'TC-124', `${tag}-1`);
    // 3. axe on the box
    const v = await axe(a!.page, '.overlay__panel.city-profile');
    console.log(`TC-124 ${tag} axe`, JSON.stringify(v));
    expect(v, `${tag}: axe AA on the box`).toEqual([]);
    await a!.page.keyboard.press('Escape');
    await expect(profileBox(a!.page)).toHaveCount(0);

    if (tag === 'hd') {
      // 2. keyboard only: C far away (gazebo); "Đang online" → Tab to B's "Hồ sơ" → Enter
      await openCity(c!.page);
      await toGazebo(c!.page);
      await expect.poll(async () => (await player(a!.page, c!.id))?.near, { timeout: 10_000 }).toBe(false);
      await a!.page.locator('body').focus().catch(() => undefined);
      await a!.page.mouse.move(5, 700);
      await tabTo(a!.page, (el) => el.classList.contains('city-online'));
      await a!.page.keyboard.press('Enter');
      await expect(playersDialog(a!.page)).toBeVisible();
      // the far HV's row has "Đi tới", not "Hồ sơ"; the near one "Hồ sơ", not "Đi tới"
      await expect(row(a!.page, c!.id).getByRole('button', { name: 'Đi tới' })).toBeVisible();
      await expect(row(a!.page, c!.id).getByRole('button', { name: 'Hồ sơ', exact: true })).toHaveCount(0);
      await expect(row(a!.page, b!.id).getByRole('button', { name: 'Đi tới' })).toHaveCount(0);
      await evidence(a!.page, 'TC-124', 'hd-2-list');
      await tabTo(a!.page, (el) => el.textContent?.trim() === 'Hồ sơ' && !!el.closest('[data-player]'));
      const opener = a!.page.locator(':focus');
      expect(await opener.evaluate((el) => el.closest('[data-player]')?.getAttribute('data-player'))).toBe(b!.id);
      await a!.page.keyboard.press('Enter');
      await waitProfile(a!.page, b!.id);
      const dlg = card(a!.page, bName);
      await expect(dlg).toBeVisible();
      await expect(profileBox(a!.page)).toHaveAttribute('role', 'dialog');
      await expect(profileBox(a!.page)).toHaveAttribute('aria-modal', 'true');
      expect(await a!.page.evaluate(() => !!document.activeElement?.closest('.city-profile')), 'focus in the box').toBe(true);
      for (let k = 0; k < 10; k++) {
        await a!.page.keyboard.press('Tab');
        expect(await a!.page.evaluate(() => !!document.activeElement?.closest('.city-profile')), `Tab ${k + 1} stays in the box`).toBe(true);
      }
      for (let k = 0; k < 10; k++) {
        await a!.page.keyboard.press('Shift+Tab');
        expect(await a!.page.evaluate(() => !!document.activeElement?.closest('.city-profile')), `Shift+Tab ${k + 1} stays in the box`).toBe(true);
      }
      await evidence(a!.page, 'TC-124', 'hd-2-box');
      await a!.page.keyboard.press('Escape');
      await expect(profileBox(a!.page)).toHaveCount(0);
      const back = await a!.page.evaluate(() => {
        const el = document.activeElement;
        return { text: el?.textContent?.trim(), row: el?.closest('[data-player]')?.getAttribute('data-player') ?? null };
      });
      expect(back, 'focus back on "Hồ sơ" of B\'s row').toEqual({ text: 'Hồ sơ', row: b!.id });
    }
    await closeOpened();

    // run 2 (4.): reduced motion + more contrast → opaque, same layout
    const { hvs: [a2, b2] } = await city(browser, ['Trần An', bName], {
      viewport,
      reducedMotion: true,
      media: [{ name: 'prefers-contrast', value: 'more' }],
    });
    await openCity(a2!.page);
    await openCity(b2!.page);
    await expect.poll(async () => (await player(a2!.page, b2!.id))?.near, { timeout: 10_000 }).toBe(true);
    await tapBody(a2!.page, b2!.id);
    await waitProfile(a2!.page, b2!.id);
    checkFrame(await frame(a2!.page), `${tag} run 2`, true);
    await evidence(a2!.page, 'TC-124', `${tag}-4`);
    await closeOpened();
  }
});

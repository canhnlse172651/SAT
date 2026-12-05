import { expect, test } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import { api, closeOpened, newHv, newPage, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:NFR-13] TC-191 S24 ở 360 – 1920 px: không cuộn ngang, vùng chạm ≥ 44 px, giá ≥ 14 px và tương phản ≥ 4,5:1, không chồng lấn', async ({ browser }) => {
  test.setTimeout(400_000);
  const h = await newHv(browser);
  await wallet(h.page, { balance: 1250, owned: ['hat:beanie'] });
  await api(h.page, 'PUT', '/api/me/figure', STARTER_FIGURES.female);
  const cookies = await h.ctx.cookies();
  const fails: string[] = [];
  for (const width of [360, 390, 430, 1024, 1920]) {
    const { ctx, page } = await newPage(browser, { viewport: { width, height: width < 1000 ? 800 : 1000 } });
    await ctx.addCookies(cookies);
    await page.goto('/hv/xep-hang');
    const cart = page.getByRole('link', { name: 'Cửa hàng' });
    const cb = (await cart.boundingBox())!;
    if (cb.width < 44 || cb.height < 44) fails.push(`${width} giỏ hàng ${cb.width}×${cb.height}`);
    await page.goto(S24);
    await expect(page.locator('[data-booth]')).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
    const back = (await page.getByRole('button', { name: 'Quay lại' }).or(page.getByRole('link', { name: 'Quay lại' })).first().boundingBox())!;
    if (back.width < 44 || back.height < 44) fails.push(`${width} Quay lại ${back.width}×${back.height}`);
    for (const gender of ['Nam', 'Nữ', 'Chung']) {
      await page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: gender }).click();
      for (const group of ['Nón', 'Áo', 'Quần / Váy', 'Bộ trang phục', 'Phụ kiện', 'Giày dép']) {
        await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: group }).click();
        await page.waitForTimeout(250);
        const r = await page.evaluate(() => {
          const out: string[] = [];
          const doc = document.scrollingElement!;
          if (doc.scrollWidth > doc.clientWidth) out.push(`cuộn ngang ${doc.scrollWidth - doc.clientWidth}`);
          const parse = (c: string) => (c.match(/[\d.]+/g) ?? []).map(Number);
          const lum = ([r, g, b]: number[]) => {
            const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
            return 0.2126 * f(r!) + 0.7152 * f(g!) + 0.0722 * f(b!);
          };
          const boxes: { n: string; r: DOMRect }[] = [];
          for (const b of document.querySelectorAll<HTMLElement>('.shelf-item')) {
            const r = b.getBoundingClientRect();
            if (r.width < 44 || r.height < 44) out.push(`nút ${b.getAttribute('aria-label')} ${Math.round(r.width)}×${Math.round(r.height)}`);
          }
          for (const t of document.querySelectorAll<HTMLElement>('.shelf-item__price, .shelf-item__owned, .shelf-item__premium')) {
            const r = t.getBoundingClientRect();
            if (r.width === 0) continue;
            const cs = getComputedStyle(t);
            if (!t.classList.contains('shelf-item__premium') && parseFloat(cs.fontSize) < 14) out.push(`cỡ chữ ${t.textContent} ${cs.fontSize}`);
            let bg: number[] | null = null;
            for (let a: Element | null = t; a; a = a.parentElement) {
              const c = parse(getComputedStyle(a).backgroundColor);
              if (c.length === 3 || (c.length === 4 && c[3]! >= 0.95)) {
                bg = c.slice(0, 3);
                break;
              }
            }
            if (bg) {
              const [l1, l2] = [lum(parse(cs.color)), lum(bg)].sort((x, y) => y - x);
              const ratio = (l1! + 0.05) / (l2! + 0.05);
              if (ratio < 4.5) out.push(`tương phản ${t.textContent} ${ratio.toFixed(2)}`);
            } else out.push(`không xác định nền sau ${t.textContent}`);
            boxes.push({ n: `${t.closest('.shelf-item')?.getAttribute('aria-label')?.split(',')[0]}:${t.className}`, r });
          }
          const stage = document.querySelector('.booth__stage')?.getBoundingClientRect();
          for (let i = 0; i < boxes.length; i++) {
            for (let j = i + 1; j < boxes.length; j++) {
              const a = boxes[i]!.r, b = boxes[j]!.r;
              if (a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5) out.push(`chồng ${boxes[i]!.n} / ${boxes[j]!.n}`);
            }
            const a = boxes[i]!.r;
            if (stage && a.left < stage.right - 0.5 && stage.left < a.right - 0.5 && a.top < stage.bottom - 0.5 && stage.top < a.bottom - 0.5) out.push(`chồng nhân vật ${boxes[i]!.n}`);
          }
          return out;
        });
        for (const f of r) fails.push(`${width} ${gender}/${group}: ${f}`);
      }
    }
    await ctx.close();
  }
  const uniq = [...new Set(fails)];
  console.log(uniq.length, JSON.stringify(uniq.slice(0, 60), null, 1));
  expect(uniq).toEqual([]);
});

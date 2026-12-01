import { expect, test } from '@playwright/test';
import { HD, closeOpened, evidence, kneelingHv, offerBox, openOffering } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-9.3] TC-059 a typed amount that is not a whole number 10 – 100.000: button off and the rule line, layout intact', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await kneelingHv(browser, { viewport: HD, balance: 200_000 });
  await openOffering(page);
  const box = offerBox(page);
  const field = box.getByRole('textbox', { name: 'Số xu khác' });
  const offer = box.getByRole('button', { name: /^Cúng dường/ });
  const rule = box.getByText('Số xu phải là số nguyên từ 10 đến 100.000 xu.', { exact: true });
  // 1. Nhập lần lượt
  for (const [i, v] of ['10,5', '-50', '0', '9', '1e3', 'abc', '100001'].entries()) {
    await field.fill('');
    await field.pressSequentially(v);
    await expect(field).toHaveValue(v);
    await expect(offer).toBeDisabled();
    await expect(rule).toBeVisible();
    const fit = await box.evaluate((d) => {
      const els = [d, ...Array.from(d.querySelectorAll<HTMLElement>('*'))];
      const r = d.getBoundingClientRect();
      const out = els.filter((e) => {
        const b = e.getBoundingClientRect();
        return b.width > 0 && (b.right > r.right + 1 || b.left < r.left - 1);
      }).length;
      return { overflowing: out, docScroll: document.documentElement.scrollWidth - document.documentElement.clientWidth, boxScroll: d.scrollWidth - d.clientWidth };
    });
    console.log(JSON.stringify(v), JSON.stringify(fit));
    expect(fit).toEqual({ overflowing: 0, docScroll: 0, boxScroll: 0 });
    await evidence(page, 'TC-059', i + 1);
  }
});

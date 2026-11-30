/* eslint-disable @typescript-eslint/no-explicit-any -- fake speech objects */
import { type Browser, type BrowserType, type Page, chromium, expect, firefox, test, webkit } from '@playwright/test';
import { ORIGIN, api, playStage, story, waitPhase } from './helpers';

const FAKE_VOICE = () => {
  const w = window as unknown as Record<string, unknown> & { __spoken: unknown[] };
  w.__spoken = [];
  const voices = [{ name: 'Test zh', lang: 'zh-CN', default: false, localService: true, voiceURI: 'zh' }];
  const synth = {
    speaking: false,
    pending: false,
    paused: false,
    getVoices: () => voices,
    speak(u: { text: string; rate: number; voice?: { lang: string }; onstart?: (e: object) => void; onend?: (e: object) => void }) {
      w.__spoken.push({ text: u.text, rate: u.rate, lang: u.voice?.lang });
      synth.speaking = true;
      u.onstart?.({});
      setTimeout(() => {
        synth.speaking = false;
        u.onend?.({});
      }, 400);
    },
    cancel() {
      w.__spoken.push('cancel');
      synth.speaking = false;
    },
    pause() {},
    resume() {},
    addEventListener() {},
    removeEventListener() {},
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  // a real SpeechSynthesisUtterance refuses a fake voice object: the utterance is faked too
  (window as any).SpeechSynthesisUtterance = class {
    text: string; rate = 1; pitch = 1; volume = 1; lang = ''; voice: unknown = null;
    onstart: unknown = null; onend: unknown = null; onerror: unknown = null; onboundary: unknown = null;
    constructor(t: string) { this.text = t; }
    addEventListener() {}
    removeEventListener() {}
  };
};

async function hv(b: Browser, voice: boolean, base = ORIGIN): Promise<Page> {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, baseURL: base });
  if (voice) await ctx.addInitScript(FAKE_VOICE);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('[console]', m.type(), m.text().slice(0, 200)); });
  await api(page, 'POST', '/api/dev/session', { role: 'GV' }, 201);
  const s = await api(page, 'POST', '/api/students', { displayName: `HV QA ${Date.now()}`, email: `hv+${Date.now()}${Math.random().toString(36).slice(2, 6)}@sat.dev` });
  await api(page, 'POST', `/api/students/${s.id}/activate`);
  await api(page, 'POST', '/api/dev/session', { role: 'HV', userId: s.id }, 201);
  return page;
}

async function stage1(page: Page, topic: string, voice: boolean) {
  await page.goto(`/giai-tri/giao-tiep/${topic}`);
  await waitPhase(page, ['await']);
  const st = await story(page);
  expect(['3d', '2d']).toContain(st.view);
  if (voice) {
    expect(st.voice).toBe('zh-CN');
    await expect(page.getByText('Thiết bị của bạn chưa có giọng đọc tiếng Trung, nên chỉ hiển thị chữ.')).toHaveCount(0);
  } else await expect(page.getByText('Thiết bị của bạn chưa có giọng đọc tiếng Trung, nên chỉ hiển thị chữ.')).toBeVisible();
  // "Tùy chọn": the switches; "Tự động đọc" only with a voice
  await page.getByRole('button', { name: 'Tùy chọn' }).click();
  await expect(page.getByRole('switch', { name: 'Pinyin' })).toBeVisible();
  await expect(page.getByRole('switch', { name: 'Nghĩa' })).toBeVisible();
  await expect(page.getByRole('switch', { name: 'Tự động đọc' })).toHaveCount(voice ? 1 : 0);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  if (voice) {
    await expect(page.locator('.story-bubble').getByRole('button', { name: 'Nghe', exact: true })).toBeVisible({ timeout: 15_000 });
    await page.locator('.story-bubble').getByRole('button', { name: 'Nghe chậm' }).click();
    await expect.poll(() => page.evaluate(() => JSON.stringify((window as unknown as { __spoken: unknown[] }).__spoken))).toContain('0.6');
  } else await expect(page.locator('.story-bubble').getByRole('button', { name: 'Nghe', exact: true })).toHaveCount(0);
  await playStage(page);
  await page.getByRole('button', { name: 'Lịch sử hội thoại' }).click();
  await expect(page.locator('.story-history .story-history__line').first()).toBeVisible();
  await page.getByRole('button', { name: 'Lịch sử hội thoại' }).click();
}

const ENGINES: [string, BrowserType][] = [
  ['chromium', chromium],
  ['firefox', firefox],
  ['webkit', webkit],
];
for (const [name, type] of ENGINES)
  test(`[022:NFR-8] TC-227 S31 Khách sạn and Sân bay stage 1 in ${name}, with and without a voice`, async () => {
    test.setTimeout(300_000);
    const b = await type.launch();
    try {
      for (const voice of [true, false]) {
        // WebKit upgrades the page's http sub-resources on 127.0.0.1 to https (helmet CSP upgrade-insecure-requests) and fails;
        // localhost is a secure context there, and the API allows the localhost origin outside production.
        const page = await hv(b, voice, name === 'webkit' ? 'http://localhost:4173' : ORIGIN);
        await stage1(page, 'khach-san', voice);
        await stage1(page, 'san-bay', voice);
        await page.context().close();
      }
    } finally {
      await b.close();
    }
  });

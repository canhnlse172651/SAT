/**
 * 022 REQ-8 — the device's own Mandarin voice (Web Speech API `speechSynthesis`, no package). Mainland China first,
 * then Taiwan / Singapore Mandarin; Cantonese (zh-HK, yue) never (AC-8.1). One utterance at a time (AC-8.2); the text
 * sent is only the Hanzi of a line or word (NFR-7).
 */

const synth = (): SpeechSynthesis | null =>
  typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;

const norm = (lang: string) => lang.toLowerCase().replace('_', '-');

export function pickMandarin(voices: readonly SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const mandarin = voices.filter((v) => {
    const l = norm(v.lang);
    if (l.startsWith('yue') || l === 'zh-hk' || l.startsWith('zh-hk') || l.includes('yue'))
      return false;
    return l === 'zh' || l.startsWith('zh-') || l.startsWith('cmn');
  });
  const rank = (v: SpeechSynthesisVoice) => {
    const l = norm(v.lang);
    if (l === 'zh-cn' || l.startsWith('cmn-hans') || l === 'zh-hans-cn') return 0;
    if (l === 'zh' || l === 'cmn') return 1;
    return 2;
  };
  return [...mandarin].sort((a, b) => rank(a) - rank(b))[0] ?? null;
}

/** The Mandarin voice of the device, or null after the voices list settled (≤ 1,5 s) without one (AC-8.4). */
export function loadMandarinVoice(timeoutMs = 1500): Promise<SpeechSynthesisVoice | null> {
  const s = synth();
  if (!s || typeof window.SpeechSynthesisUtterance === 'undefined') return Promise.resolve(null);
  const now = pickMandarin(s.getVoices());
  if (now) return Promise.resolve(now);
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      s.removeEventListener?.('voiceschanged', finish);
      resolve(pickMandarin(s.getVoices()));
    };
    s.addEventListener?.('voiceschanged', finish);
    window.setTimeout(finish, timeoutMs);
  });
}

export function stopSpeech(): void {
  synth()?.cancel();
}

/** Read `text` with `voice` at `rate` (1 = "Nghe", 0,6 = "Nghe chậm"); a reading in progress stops first (AC-8.2). */
export function speak(
  text: string,
  voice: SpeechSynthesisVoice,
  rate: number,
  on: { end?: () => void; error?: () => void } = {},
): void {
  const s = synth();
  if (!s) {
    on.error?.();
    return;
  }
  // a browser that refuses the utterance or its voice (no real voice object, engine gone) is a reading that failed —
  // the caller goes on as after a speech error (AC-8.5), never a stuck stage
  try {
    s.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = rate;
    u.onend = () => on.end?.();
    u.onerror = (e) => {
      // a reading cancelled on purpose is not a failure (AC-8.5)
      if (e.error === 'canceled' || e.error === 'interrupted') return;
      on.error?.();
    };
    s.speak(u);
  } catch {
    on.error?.();
  }
}

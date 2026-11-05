/**
 * 020 AC-5.3, §7 "Danh sách từ cấm": every listed word or phrase in a message becomes exactly "***" — whole words only,
 * ignoring case and Vietnamese marks (so "VCL", "vcl" and "Óc Chó" / "oc cho" all match, "vclass" does not).
 *
 * The list below is the **test list** for QA plus common Vietnamese and English profanity; the product owner supplies the
 * release list before production (spec §10). Entries whose unmarked form is an everyday word (e.g. "đéo" → "deo" = "đeo")
 * are left out on purpose, since matching ignores marks.
 */
const WORDS = [
  // Vietnamese (with and without marks, common spellings)
  'vcl',
  'vkl',
  'vl',
  'vcc',
  'đm',
  'đmm',
  'đcm',
  'đkm',
  'dkm',
  'clm',
  'cmm',
  'cmn',
  'địt',
  'địt mẹ',
  'đụ má',
  'đụ mẹ',
  'đếch',
  'lồn',
  'loz',
  'buồi',
  'cặc',
  'vãi lồn',
  'óc chó',
  'mặt lồn',
  'khốn nạn',
  'súc vật',
  // English
  'fuck',
  'fck',
  'fucking',
  'fucker',
  'motherfucker',
  'shit',
  'sh1t',
  'bullshit',
  'bitch',
  'b1tch',
  'asshole',
  'bastard',
  'dick',
  'cunt',
  'slut',
  'whore',
  'wtf',
  'stfu',
] as const;

/** Lower case, no Vietnamese marks ("Đ" → "d"). */
export function fold(s: string): string {
  return s.normalize('NFD').replace(/\p{M}/gu, '').replace(/[đĐ]/g, 'd').toLowerCase();
}

const PHRASES: string[][] = [...new Set(WORDS.map((w) => fold(w)))]
  .map((w) => w.split(/\s+/))
  .sort((a, b) => b.length - a.length);

const TOKEN = /[\p{L}\p{N}]+/gu;

/** The message with every listed word / phrase replaced by "***", and whether anything was replaced. */
export function filterMessage(input: string): { text: string; filtered: boolean } {
  const text = input.normalize('NFC');
  const tokens = [...text.matchAll(TOKEN)].map((m) => ({
    start: m.index,
    end: m.index + m[0].length,
    word: fold(m[0]),
  }));
  const spans: [number, number][] = [];
  for (let i = 0; i < tokens.length;) {
    let matched = 0;
    for (const phrase of PHRASES) {
      if (i + phrase.length > tokens.length) continue;
      if (phrase.every((w, k) => tokens[i + k]?.word === w)) {
        matched = phrase.length;
        break;
      }
    }
    if (matched) {
      const first = tokens[i];
      const last = tokens[i + matched - 1];
      if (first && last) spans.push([first.start, last.end]);
      i += matched;
    } else i++;
  }
  if (!spans.length) return { text, filtered: false };
  let out = '';
  let at = 0;
  for (const [s, e] of spans) {
    out += text.slice(at, s) + '***';
    at = e;
  }
  return { text: out + text.slice(at), filtered: true };
}

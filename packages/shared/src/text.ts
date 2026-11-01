/** Trims and collapses inner whitespace: what names are stored and compared as (002 edge cases). */
export const normalizeSpaces = (value: string): string => value.trim().replace(/\s+/g, ' ');

/**
 * Search / uniqueness key: lower-case, whitespace collapsed, Vietnamese diacritics and pinyin tone marks removed
 * (đ → d, ǐ → i), Hanzi kept as is — "giao trinh" matches "Giáo trình", "ni hao" matches "nǐ hǎo".
 */
export function foldSearch(value: string): string {
  return normalizeSpaces(value)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .normalize('NFC');
}

/** Removes Vietnamese diacritics (đ → d), keeping case. */
const foldDiacritics = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .normalize('NFC');

/**
 * The short name in a bubble on the S09 stage (008 V26-26): the given name (last word) without diacritics, then the
 * upper-case initials of the other words from the nearest back — "Nguyễn Linh Cảnh" → "CanhLN", "Nguyễn Văn An" → "AnVN".
 */
export function shortName(fullName: string): string {
  const words = normalizeSpaces(fullName).split(' ').filter(Boolean).map(foldDiacritics);
  const given = words.pop() ?? '';
  const initials = words
    .reverse()
    .map((w) => w.charAt(0).toUpperCase())
    .join('');
  return given.charAt(0).toUpperCase() + given.slice(1) + initials;
}

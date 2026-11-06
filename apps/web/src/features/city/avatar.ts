/**
 * Letter avatars of the chat (020 AC-13.6, V26-51): the first letter of the given name — the last word of Họ tên, as
 * Vietnamese people go by their given name — upper-cased with its marks ("Phạm Ánh" → "Á", "Lê Văn Đức" → "Đ"), on one
 * of six pale tones fixed by the sender's id (the same HV has the same tone everywhere and every time).
 */
export function avatarLetter(name: string): string {
  const words = name.normalize('NFC').trim().split(/\s+/);
  const given = words[words.length - 1] ?? '';
  const first = Array.from(given)[0] ?? '?';
  return first.toLocaleUpperCase('vi');
}

/** The tone 1 – 6 (`--chat-avatar-{n}`) of a sender. */
export function avatarTone(userId: string): number {
  let h = 0;
  for (const c of userId) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return (h % 6) + 1;
}

/**
 * 011 REQ-6 / REQ-14 on the server, without an image library: the size of a JPEG / PNG / WebP read from its header, and
 * removal of a JPEG's metadata segments (EXIF / GPS / device data in APP1, IPTC in APP13) — defence in depth, since the
 * browser already re-encodes the cropped image through a canvas.
 */

const u16be = (b: Uint8Array, i: number) => ((b[i] ?? 0) << 8) | (b[i + 1] ?? 0);
const u16le = (b: Uint8Array, i: number) => (b[i] ?? 0) | ((b[i + 1] ?? 0) << 8);
const u24le = (b: Uint8Array, i: number) => u16le(b, i) | ((b[i + 2] ?? 0) << 16);
const u32be = (b: Uint8Array, i: number) =>
  (((b[i] ?? 0) << 24) >>> 0) + ((b[i + 1] ?? 0) << 16) + ((b[i + 2] ?? 0) << 8) + (b[i + 3] ?? 0);

/** Width × height from the header, or null when the header cannot be read. */
export function imageSize(
  bytes: Uint8Array,
  type: 'image/jpeg' | 'image/png' | 'image/webp',
): { width: number; height: number } | null {
  if (type === 'image/png') {
    // IHDR is the first chunk: width and height at bytes 16 and 20
    if (bytes.length < 24) return null;
    return { width: u32be(bytes, 16), height: u32be(bytes, 20) };
  }
  if (type === 'image/webp') {
    const kind = String.fromCharCode(...bytes.subarray(12, 16));
    if (kind === 'VP8 ' && bytes.length >= 30)
      return { width: u16le(bytes, 26) & 0x3fff, height: u16le(bytes, 28) & 0x3fff };
    if (kind === 'VP8L' && bytes.length >= 25) {
      const b0 = bytes[21] ?? 0;
      const b1 = bytes[22] ?? 0;
      const b2 = bytes[23] ?? 0;
      const b3 = bytes[24] ?? 0;
      return {
        width: 1 + (((b1 & 0x3f) << 8) | b0),
        height: 1 + (((b3 & 0xf) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6)),
      };
    }
    if (kind === 'VP8X' && bytes.length >= 30)
      return { width: 1 + u24le(bytes, 24), height: 1 + u24le(bytes, 27) };
    return null;
  }
  // JPEG: walk the segments to the first SOFn
  let i = 2;
  while (i + 9 < bytes.length) {
    if (bytes[i] !== 0xff) return null;
    const marker = bytes[i + 1] ?? 0;
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      i += 2;
      continue;
    }
    const len = u16be(bytes, i + 2);
    const sof =
      marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (sof) return { height: u16be(bytes, i + 5), width: u16be(bytes, i + 7) };
    if (len < 2) return null;
    i += 2 + len;
  }
  return null;
}

/** A JPEG without its APP1 (EXIF, XMP) and APP13 (IPTC) segments; other types are returned as they are (AC-14.6). */
export function stripJpegMetadata(bytes: Uint8Array): Uint8Array {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return bytes;
  const keep: Uint8Array[] = [bytes.subarray(0, 2)];
  let i = 2;
  while (i + 4 <= bytes.length) {
    if (bytes[i] !== 0xff) break;
    const marker = bytes[i + 1] ?? 0;
    if (marker === 0xda) break; // start of scan: the rest is image data
    const len = u16be(bytes, i + 2);
    if (len < 2) break;
    const end = i + 2 + len;
    if (marker !== 0xe1 && marker !== 0xed) keep.push(bytes.subarray(i, end));
    i = end;
  }
  keep.push(bytes.subarray(i));
  const out = new Uint8Array(keep.reduce((n, k) => n + k.length, 0));
  let at = 0;
  for (const k of keep) {
    out.set(k, at);
    at += k.length;
  }
  return out;
}

/** Whether a JPEG still carries an EXIF / XMP / IPTC segment (used by QA through the stored bytes). */
export function hasJpegMetadata(bytes: Uint8Array): boolean {
  return stripJpegMetadata(bytes).length !== bytes.length;
}

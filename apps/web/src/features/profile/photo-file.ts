import {
  PHOTO_LIMITS,
  PROFILE_MESSAGES as M,
  type PhotoKind,
  checkSourceImage,
  sniffImageType,
} from '@sat/shared';

export interface PhotoSource {
  bitmap: ImageBitmap;
  width: number;
  height: number;
}

/**
 * REQ-6 in the browser, before any upload (AC-6.2): type by content (AC-6.1), size, readable (AC-6.4), min / max pixels
 * (AC-6.3). The image is decoded upright from its orientation tag (AC-5.2) and, if animated, as its first frame (AC-6.5).
 */
export async function readPhoto(
  file: File,
  kind: PhotoKind,
): Promise<{ source: PhotoSource } | { error: string }> {
  const head = new Uint8Array(await file.slice(0, 32).arrayBuffer());
  // Type and size first: a 12 MB PDF is answered without decoding anything.
  if (!sniffImageType(head)) return { error: M.badType };
  if (file.size > PHOTO_LIMITS.maxSourceBytes) return { error: M.tooBig };
  let bitmap: ImageBitmap | null;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    bitmap = null;
  }
  const error = checkSourceImage(kind, {
    head,
    size: file.size,
    width: bitmap?.width ?? null,
    height: bitmap?.height ?? null,
  });
  if (error || !bitmap) {
    bitmap?.close();
    return { error: error ?? M.unreadable };
  }
  return { source: { bitmap, width: bitmap.width, height: bitmap.height } };
}

/**
 * The cropped area at the stored size (AC-14.5): JPEG on a white background (transparent PNG → white), re-encoded by the
 * canvas so no EXIF / GPS / device data is kept (AC-14.6), at most 1 MB.
 */
export async function cropToBlob(
  src: PhotoSource,
  kind: PhotoKind,
  area: { sx: number; sy: number; sw: number; sh: number },
): Promise<Blob> {
  const out = PHOTO_LIMITS.output[kind];
  const canvas = document.createElement('canvas');
  canvas.width = out.w;
  canvas.height = out.h;
  const g = canvas.getContext('2d');
  if (!g) throw new Error('canvas');
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, out.w, out.h);
  g.imageSmoothingQuality = 'high';
  g.drawImage(src.bitmap, area.sx, area.sy, area.sw, area.sh, 0, 0, out.w, out.h);
  const encode = (q: number) =>
    new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('encode'))), 'image/jpeg', q),
    );
  let quality = kind === 'avatar' ? 0.86 : 0.82;
  let blob = await encode(quality);
  while (blob.size > PHOTO_LIMITS.maxUploadBytes && quality > 0.4) {
    quality -= 0.1;
    blob = await encode(quality);
  }
  return blob;
}

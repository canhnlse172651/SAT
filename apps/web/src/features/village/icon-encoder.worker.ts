/**
 * V26-99 P1-5: encodes the "Chỉ đường" icons (019 AC-14.7) to PNG data URLs off the main thread — the scene sends one
 * `ImageBitmap` per frame holding a row of `count` square icons of `side` px; the worker cuts them apart on an
 * `OffscreenCanvas` and answers with one data URL per icon (null where encoding failed).
 */
interface IconJob {
  key: number;
  bitmap: ImageBitmap;
  count: number;
  side: number;
}

const scope = self as unknown as {
  onmessage: ((e: MessageEvent<IconJob>) => void) | null;
  postMessage: (data: { key: number; urls: (string | null)[] }) => void;
};

const dataUrl = (blob: Blob) =>
  new Promise<string | null>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : null);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(blob);
  });

scope.onmessage = (e) => {
  const { key, bitmap, count, side } = e.data;
  void (async () => {
    const urls: (string | null)[] = [];
    try {
      const canvas = new OffscreenCanvas(side, side);
      const g = canvas.getContext('2d');
      if (!g) throw new Error('no 2d context');
      for (let i = 0; i < count; i++) {
        g.clearRect(0, 0, side, side);
        g.drawImage(bitmap, i * side, 0, side, side, 0, 0, side, side);
        urls.push(await dataUrl(await canvas.convertToBlob({ type: 'image/png' })));
      }
    } catch {
      while (urls.length < count) urls.push(null);
    }
    bitmap.close();
    scope.postMessage({ key, urls });
  })();
};

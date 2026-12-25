/** Read a QR code from a photo, screenshot or camera frame. Uses the browser's own detector when it has one. */

type Detector = { detect: (src: ImageBitmapSource) => Promise<Array<{ rawValue: string }>> };

function nativeDetector(): Detector | null {
  const BD = (globalThis as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => Detector }).BarcodeDetector;
  try {
    return BD ? new BD({ formats: ["qr_code"] }) : null;
  } catch {
    return null;
  }
}

async function withJsQr(canvas: HTMLCanvasElement): Promise<string | null> {
  const { default: jsQR } = await import("jsqr");
  const g = canvas.getContext("2d", { willReadFrequently: true });
  if (!g) return null;
  const img = g.getImageData(0, 0, canvas.width, canvas.height);
  return jsQR(img.data, img.width, img.height, { inversionAttempts: "attemptBoth" })?.data ?? null;
}

function toCanvas(src: CanvasImageSource, w: number, h: number): HTMLCanvasElement {
  // Big photos are slow to scan: keep the long side at 1200 px.
  const scale = Math.min(1, 1200 / Math.max(w, h));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w * scale));
  c.height = Math.max(1, Math.round(h * scale));
  c.getContext("2d")!.drawImage(src, 0, 0, c.width, c.height);
  return c;
}

export async function decodeQrFile(file: Blob): Promise<string | null> {
  const bmp = await createImageBitmap(file);
  const native = nativeDetector();
  if (native) {
    try {
      const r = await native.detect(bmp);
      if (r[0]?.rawValue) return r[0].rawValue;
    } catch {
      /* fall back */
    }
  }
  return withJsQr(toCanvas(bmp, bmp.width, bmp.height));
}

export async function decodeQrVideo(video: HTMLVideoElement): Promise<string | null> {
  if (!video.videoWidth) return null;
  const native = nativeDetector();
  if (native) {
    try {
      const r = await native.detect(video);
      return r[0]?.rawValue ?? null;
    } catch {
      /* fall back */
    }
  }
  return withJsQr(toCanvas(video, video.videoWidth, video.videoHeight));
}

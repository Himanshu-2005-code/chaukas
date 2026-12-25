import type { Analysis } from "../engine/types";
import { REGIONS } from "../engine/regions";

/**
 * Draw a shareable "scam alert" picture (1080×1350, the size WhatsApp and
 * Instagram show best). Families forward pictures far more than text.
 */
export async function drawCard(a: Analysis, message: string, typeName: string | undefined, hi: boolean): Promise<Blob | null> {
  const W = 1080,
    H = 1350;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  if (!g) return null;
  const color = { scam: "#c92a2a", careful: "#b35c00", safe: "#237032" }[a.verdict];
  const font = (w: number, s: number) => `${w} ${s}px "Noto Sans Devanagari", "Noto Sans", system-ui, sans-serif`;

  g.fillStyle = "#14213d";
  g.fillRect(0, 0, W, H);
  // Header band
  g.fillStyle = color;
  g.fillRect(0, 0, W, 330);
  g.fillStyle = "#fff";
  g.font = font(900, 92);
  const head = {
    scam: hi ? "⚠ ठगी से सावधान!" : "⚠ SCAM ALERT",
    careful: hi ? "⚠ सावधान रहें" : "⚠ BE CAREFUL",
    safe: hi ? "✓ कोई ख़तरा नहीं मिला" : "✓ NO RED FLAGS",
  }[a.verdict];
  g.fillText(head, 70, 150);
  g.font = font(600, 44);
  g.fillText(typeName ? typeName : hi ? "संदिग्ध संदेश" : "Suspicious message", 70, 230);
  g.font = font(800, 40);
  g.fillText(`${hi ? "जोखिम" : "Risk"} ${a.risk}/100`, 70, 290);

  // Message bubble
  let y = 390;
  g.fillStyle = "#ffffff";
  const bubbleLines = wrap(g, message.replace(/\s+/g, " ").trim(), W - 220, font(400, 36)).slice(0, 6);
  const bh = bubbleLines.length * 50 + 60;
  roundRect(g, 70, y, W - 140, bh, 28);
  g.fill();
  g.fillStyle = "#14213d";
  g.font = font(400, 36);
  bubbleLines.forEach((l, i) => g.fillText(l, 110, y + 70 + i * 50));
  y += bh + 70;

  // Red flags
  g.fillStyle = "#b9bdff";
  g.font = font(800, 40);
  g.fillText(hi ? "संकेत:" : "Red flags:", 70, y);
  y += 60;
  g.font = font(500, 36);
  g.fillStyle = "#eef0ff";
  for (const f of a.flags.slice(0, 4)) {
    for (const [i, l] of wrap(g, (hi ? f.titleHi : f.title), W - 200, font(500, 36)).slice(0, 2).entries()) {
      g.fillText((i === 0 ? "• " : "  ") + l, 80, y);
      y += 50;
    }
    y += 6;
    if (y > H - 300) break;
  }

  // Footer
  g.fillStyle = "#3d3bbf";
  g.fillRect(0, H - 210, W, 210);
  g.fillStyle = "#fff";
  const r = REGIONS[a.region];
  const help = a.region === "IN" ? "1930" : r.hotline.tel ? r.hotline.label.replace(/^.*?(\d[\d ]+)$/, "$1") : "your bank";
  const foot = hi ? `OTP/PIN कभी न बताएँ · पैसे गए? ${help}` : `Never share a code or PIN · Money lost? Call ${help}`;
  let size = 46;
  do g.font = font(900, size--);
  while (g.measureText(foot).width > W - 140 && size > 24);
  g.fillText(foot, 70, H - 125);
  g.font = font(500, 34);
  g.fillText(hi ? "Unbait से जाँचा · unbait-app.vercel.app" : "Checked with Unbait · unbait-app.vercel.app", 70, H - 65);

  return new Promise((r) => c.toBlob((b) => r(b), "image/png"));
}

function wrap(g: CanvasRenderingContext2D, text: string, max: number, f: string): string[] {
  g.font = f;
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (g.measureText(t).width > max && line) {
      lines.push(line);
      line = w;
    } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

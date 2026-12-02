import type { Messages } from "@/lib/i18n";
import type { Progress } from "@/lib/progress";

// The progress card as a picture to share: 1200×630 (the size link previews
// use), in the app's hologram colors.
export const IMAGE = { width: 1200, height: 630 };

const COLORS = {
  ground: "#0a1220",
  card: "#101c2c",
  track: "rgba(92, 214, 255, 0.16)",
  accent: "#5cd6ff",
  text: "#eef7fb",
  muted: "rgba(238, 247, 251, 0.6)",
  grid: "rgba(92, 214, 255, 0.03)",
};
const FONT = '"Geist Variable", ui-sans-serif, system-ui, sans-serif';

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function bar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  share: number,
) {
  ctx.fillStyle = COLORS.track;
  roundedRect(ctx, x, y, w, h, h / 2);
  if (share > 0) {
    ctx.fillStyle = COLORS.accent;
    roundedRect(ctx, x, y, Math.max(h, w * share), h, h / 2);
  }
}

export async function progressImage(progress: Progress, t: Messages, site: string): Promise<Blob> {
  // The app's font, so the picture matches the page.
  await Promise.all(
    ["400", "600"].map((weight) => document.fonts.load(`${weight} 40px "Geist Variable"`)),
  ).catch(() => {});

  const canvas = document.createElement("canvas");
  canvas.width = IMAGE.width;
  canvas.height = IMAGE.height;
  const ctx = canvas.getContext("2d")!;
  const { works, minutes, phases } = progress;
  const share = works.total > 0 ? works.watched / works.total : 0;

  ctx.fillStyle = COLORS.ground;
  ctx.fillRect(0, 0, IMAGE.width, IMAGE.height);
  // The hologram's grid, and its light glowing in the corner.
  ctx.fillStyle = COLORS.grid;
  for (let x = 0; x < IMAGE.width; x += 64) ctx.fillRect(x, 0, 1, IMAGE.height);
  for (let y = 0; y < IMAGE.height; y += 64) ctx.fillRect(0, y, IMAGE.width, 1);
  const glow = ctx.createRadialGradient(140, 90, 0, 140, 90, 520);
  glow.addColorStop(0, "rgba(92, 214, 255, 0.2)");
  glow.addColorStop(1, "rgba(92, 214, 255, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, IMAGE.width, IMAGE.height);

  const left = 72;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = COLORS.accent;
  ctx.font = `600 28px ${FONT}`;
  ctx.fillText("TVA", left, 96);
  ctx.fillStyle = COLORS.muted;
  ctx.font = `400 26px ${FONT}`;
  ctx.fillText(t.progress, left, 136);

  // The headline: works watched of what's out, and the share.
  ctx.fillStyle = COLORS.text;
  ctx.font = `600 120px ${FONT}`;
  const watched = String(works.watched);
  ctx.fillText(watched, left, 284);
  const watchedWidth = ctx.measureText(watched).width;
  ctx.fillStyle = COLORS.muted;
  ctx.font = `400 48px ${FONT}`;
  ctx.fillText(` / ${works.total}`, left + watchedWidth, 284);
  ctx.fillStyle = COLORS.accent;
  ctx.font = `600 64px ${FONT}`;
  ctx.textAlign = "right";
  ctx.fillText(`${Math.round(share * 100)}%`, 640, 284);
  ctx.textAlign = "left";
  bar(ctx, left, 318, 568, 16, share);
  ctx.fillStyle = COLORS.muted;
  ctx.font = `400 26px ${FONT}`;
  ctx.fillText(`${t.statTime}  ${t.duration(minutes.watched)}`, left, 390);

  // The MCU phase by phase, on the right.
  const right = 720;
  const width = IMAGE.width - right - 72;
  ctx.fillStyle = COLORS.card;
  roundedRect(ctx, right - 32, 64, width + 64, 420, 28);
  ctx.fillStyle = COLORS.muted;
  ctx.font = `400 24px ${FONT}`;
  ctx.fillText(t.byPhase, right, 112);
  const rowGap = Math.min(52, 320 / Math.max(1, phases.length));
  phases.forEach((phase, i) => {
    const y = 160 + i * rowGap;
    ctx.fillStyle = COLORS.text;
    ctx.font = `400 22px ${FONT}`;
    ctx.fillText(t.phase(phase.phase), right, y);
    ctx.fillStyle = COLORS.muted;
    ctx.textAlign = "right";
    ctx.fillText(`${phase.watched}/${phase.total}`, right + width, y);
    ctx.textAlign = "left";
    bar(
      ctx,
      right + 128,
      y - 12,
      width - 200,
      10,
      phase.total > 0 ? phase.watched / phase.total : 0,
    );
  });

  // Where to find it.
  ctx.fillStyle = COLORS.muted;
  ctx.font = `400 24px ${FONT}`;
  ctx.fillText(site.replace(/^https?:\/\//, "").replace(/\/$/, ""), left, IMAGE.height - 64);

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("toBlob"))), "image/png"),
  );
}

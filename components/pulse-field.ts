// The threads share a spline, but each travels at a slightly different angle.
export function paintField(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const dpr = Math.min(devicePixelRatio, 1.6);
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale((w * dpr) / 1600, (h * dpr) / 960);
  let seed = 117;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 1250; i++) {
    const x = random() * 1600,
      y = random() * 960;
    const alpha = random() ** 3 * Math.min(x / 1200, 1) * 0.74;
    const r = random() ** 4 * 1.55 + 0.32;
    ctx.fillStyle = "rgba(109,205,255," + alpha + ")";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 102; i++) {
    const t = i / 101;
    const strong = i % 23 === 0;
    const grad = ctx.createLinearGradient(260, 0, 1640, 0);
    const power = strong ? 0.86 : 0.028 + random() ** 3 * 0.21;
    grad.addColorStop(0, "transparent");
    grad.addColorStop(0.44, "rgba(8,115,255," + power * 0.72 + ")");
    grad.addColorStop(0.68, "rgba(33,210,255," + power + ")");
    grad.addColorStop(0.87, "rgba(5,99,253," + power + ")");
    grad.addColorStop(1, "rgba(14,180,255," + power * 0.58 + ")");
    ctx.strokeStyle = grad;
    ctx.lineWidth = strong ? 1.75 : 0.35 + random() * 0.65;
    ctx.beginPath();
    ctx.moveTo(-90, 820 + t * 240);
    ctx.bezierCurveTo(
      600,
      1120 - t * 330,
      800,
      480 + t * 190,
      1060,
      552 + t * 55,
    );
    ctx.bezierCurveTo(
      1370,
      610 - t * 55,
      1460,
      100 + t * 400,
      1760,
      166 + t * 340,
    );
    ctx.stroke();
    if (strong) {
      ctx.filter = "blur(7px)";
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.filter = "none";
    }
  }
}

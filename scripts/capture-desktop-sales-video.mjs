import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, "../public/videos/captures");
fs.mkdirSync(outDir, { recursive: true });

const sites = [
  {
    id: "webpulse",
    url: "https://www.webpulseservicos.com/",
    waitMs: 3500,
    scrollPasses: 3,
  },
  {
    id: "baracho",
    url: "https://barachosolucoes.com/",
    waitMs: 4000,
    scrollPasses: 3,
  },
  {
    id: "rei",
    url: "https://reidossalgados.webpulseservicos.com/",
    waitMs: 4000,
    scrollPasses: 3,
  },
];

async function smoothScroll(page, passes = 3) {
  await page.evaluate(async (scrollPasses) => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const maxY = Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight
    );
    const viewport = window.innerHeight;
    const target = Math.max(0, maxY - viewport);

    // Hold hero briefly
    await sleep(1800);

    for (let pass = 0; pass < scrollPasses; pass++) {
      const steps = 48;
      for (let i = 1; i <= steps; i++) {
        const y = Math.round((target * i) / steps);
        window.scrollTo({ top: y, behavior: "instant" });
        await sleep(70);
      }
      await sleep(900);
      // Return near top for a second look if not last pass
      if (pass < scrollPasses - 1) {
        const backSteps = 28;
        for (let i = backSteps - 1; i >= 0; i--) {
          const y = Math.round((target * i) / backSteps);
          window.scrollTo({ top: y, behavior: "instant" });
          await sleep(55);
        }
        await sleep(700);
      }
    }
  }, passes);
}

async function captureSite(browser, site) {
  const videoDir = path.join(outDir, site.id);
  fs.mkdirSync(videoDir, { recursive: true });

  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
    locale: "pt-BR",
    recordVideo: {
      dir: videoDir,
      size: { width: 1920, height: 1080 },
    },
  });

  const page = await context.newPage();
  console.log(`Opening ${site.id}: ${site.url}`);
  await page.goto(site.url, { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.waitForTimeout(site.waitMs);

  // Dismiss common cookie/consent banners if present
  for (const text of ["Aceitar", "Accept", "Concordo", "OK", "Entendi"]) {
    try {
      const btn = page.getByRole("button", { name: new RegExp(text, "i") });
      if (await btn.first().isVisible({ timeout: 800 })) {
        await btn.first().click({ timeout: 1000 });
      }
    } catch {
      // ignore
    }
  }

  await page.screenshot({
    path: path.join(outDir, `${site.id}-hero.png`),
    fullPage: false,
  });
  await page.screenshot({
    path: path.join(outDir, `${site.id}-full.png`),
    fullPage: true,
  });

  await smoothScroll(page, site.scrollPasses);
  await page.waitForTimeout(1200);

  await context.close();

  const files = fs.readdirSync(videoDir).filter((f) => f.endsWith(".webm"));
  if (!files.length) throw new Error(`No video recorded for ${site.id}`);
  const src = path.join(videoDir, files[0]);
  const dest = path.join(outDir, `${site.id}-desktop-scroll.webm`);
  fs.renameSync(src, dest);
  console.log(`Saved ${dest}`);
  return dest;
}

const browser = await chromium.launch({ headless: true });
try {
  for (const site of sites) {
    await captureSite(browser, site);
  }
} finally {
  await browser.close();
}

console.log("Done capturing desktop scroll videos.");

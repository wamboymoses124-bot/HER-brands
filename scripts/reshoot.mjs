import { chromium } from "playwright-core";
import { mkdir } from "fs/promises";

const base = "http://127.0.0.1:43123";
const out = "/opt/cursor/artifacts";
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

async function open(viewport) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  return page;
}

async function ready(page, url) {
  await page.goto(url, { waitUntil: "networkidle" });
  const banner = page.getByRole("button", { name: "Necessary only" });
  if (await banner.count()) await banner.click();
  await page.waitForTimeout(200);
}

async function shot(page, name) {
  await page.screenshot({ path: `${out}/${name}.png` });
  console.log(name, page.url());
}

const desktop = { width: 1280, height: 860 };
const mobile = { width: 390, height: 844 };

for (const [name, viewport, path] of [
  ["home-desktop", desktop, "/"],
  ["home-mobile", mobile, "/"],
  ["product-desktop", desktop, "/products/demo-veil-lip-gloss"],
  ["product-mobile", mobile, "/products/demo-veil-lip-gloss"],
  ["gift-desktop", desktop, "/gifts/build"],
  ["gift-mobile", mobile, "/gifts/build"],
]) {
  const page = await open(viewport);
  await ready(page, base + path);
  if (path === "/gifts/build") {
    await page.locator("input[aria-label='Quantity for Demo Veil Lip Gloss Rose Milk']").fill("2");
    await page.waitForTimeout(150);
  }
  await shot(page, name);
}

for (const [name, viewport] of [["admin-desktop", desktop], ["admin-mobile", mobile]]) {
  const page = await open(viewport);
  await ready(page, `${base}/login?next=/admin`);
  await page.locator("input[name=email]").fill("admin@demo.herbrands.test");
  await page.locator("input[name=password]").fill("DemoHouse!2026");
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((url) => url.pathname === "/admin");
  await shot(page, name);
}

await browser.close();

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

async function shot(page, name) {
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: false });
  console.log("saved", name);
}

const desktop = { width: 1280, height: 800 };
const mobile = { width: 390, height: 844 };

async function page(viewport) {
  const context = await browser.newContext({ viewport });
  return context.newPage();
}

const home = await page(desktop);
await home.goto(base, { waitUntil: "networkidle" });
const homeText = await home.locator("body").innerText();
if (!homeText.includes("Dream")) throw new Error("homepage missing tagline");
if (/little blossoms/i.test(homeText)) throw new Error("excluded brand is visible");
if (/cruelty-free/i.test(homeText)) throw new Error("unverified claim is in the copy");
await shot(home, "home-desktop");

const phone = await page(mobile);
await phone.goto(base, { waitUntil: "networkidle" });
await shot(phone, "home-mobile");

const product = await page(desktop);
await product.goto(`${base}/products/demo-veil-lip-gloss`, { waitUntil: "networkidle" });
const productText = await product.locator("body").innerText();
if (!productText.includes("Demonstration item")) throw new Error("product is not labelled demo");
if (/cruelty-free/i.test(productText)) throw new Error("claim on product page");
await shot(product, "product-desktop");
const productMobile = await page(mobile);
await productMobile.goto(`${base}/products/demo-veil-lip-gloss`, { waitUntil: "networkidle" });
await shot(productMobile, "product-mobile");

const gift = await page(desktop);
await gift.goto(`${base}/gifts/build`, { waitUntil: "networkidle" });
await gift.locator("input[aria-label='Quantity for Demo Veil Lip Gloss Rose Milk']").fill("1");
await gift.waitForTimeout(200);
const quote = await gift.locator("aside").innerText();
if (!quote.includes("Recommended")) throw new Error("box size was not recommended");
await shot(gift, "gift-desktop");
const giftMobile = await page(mobile);
await giftMobile.goto(`${base}/gifts/build`, { waitUntil: "networkidle" });
await shot(giftMobile, "gift-mobile");

await product.locator("button", { hasText: "Add to basket" }).click();
await product.waitForURL("**/basket");
if (!(await product.locator("body").innerText()).includes("Demo Veil Lip Gloss")) {
  throw new Error("basket did not receive the item");
}

const login = await page(desktop);
await login.goto(`${base}/login?next=/admin`, { waitUntil: "networkidle" });
await login.locator("input[name=email]").fill("admin@demo.herbrands.test");
await login.locator("input[name=password]").fill("DemoHouse!2026");
await login.locator("button", { hasText: "Sign in" }).click();
await login.waitForURL("**/admin");
const adminText = await login.locator("body").innerText();
if (!adminText.includes("Payments are not connected") && !adminText.includes("not connected")) {
  throw new Error("admin does not say payments are disconnected");
}
await shot(login, "admin-desktop");
const adminMobile = await page(mobile);
await adminMobile.goto(`${base}/login?next=/admin`, { waitUntil: "networkidle" });
await adminMobile.locator("input[name=email]").fill("admin@demo.herbrands.test");
await adminMobile.locator("input[name=password]").fill("DemoHouse!2026");
await adminMobile.locator("button", { hasText: "Sign in" }).click();
await adminMobile.waitForURL("**/admin");
await shot(adminMobile, "admin-mobile");

const checkout = await product;
await checkout.goto(`${base}/checkout`, { waitUntil: "networkidle" });
const checkoutText = await checkout.locator("body").innerText();
if (!checkoutText.includes("Payments are not connected")) throw new Error("checkout missing payment warning");
await checkout.locator("input[name=email]").fill("guest@demo.herbrands.test");
await checkout.locator("input[name=recipient]").fill("Guest Demo");
await checkout.locator("input[name=phone]").fill("0820000000");
await checkout.locator("input[name=line1]").fill("1 Rose Lane");
await checkout.locator("input[name=suburb]").fill("Rosebank");
await checkout.locator("input[name=city]").fill("Johannesburg");
await checkout.locator("input[name=postalCode]").fill("2196");
await checkout.locator("button", { hasText: "Save unpaid order" }).click();
await checkout.waitForURL("**/orders/**");
const orderText = await checkout.locator("body").innerText();
if (!orderText.includes("not connected") || !orderText.includes("Awaiting payment")) {
  throw new Error("order was not left unpaid");
}
console.log("order", orderText.split("\n").slice(0, 12).join(" | "));
await browser.close();
console.log("flows ok");

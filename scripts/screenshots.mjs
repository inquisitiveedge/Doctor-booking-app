// Phone-size screenshots of the booking flow.
// Usage: node scripts/screenshots.mjs <base-url> <out-dir>
// Books one test appointment on a 2035 date (patient "Test Patient").
import { chromium } from "playwright";
const [base = "http://localhost:3123", out = "screenshots"] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const shot = (n) => page.screenshot({ path: `${out}/${n}.png`, fullPage: true });

await page.goto(base + "/"); await page.waitForSelector("text=Morning, text=No free times", { timeout: 20000 }).catch(() => {});
await page.waitForLoadState("networkidle"); await shot("1-home-today");

const day = `2035-10-${String(1 + Math.floor(Math.random() * 28)).padStart(2, "0")}`;
await page.goto(`${base}/?date=${day}`); await page.waitForSelector("text=Morning");
const href = await page.locator('a[href^="/book?slot="]').first().getAttribute("href");
await page.locator('a[href^="/book?slot="]').first().click();
await page.waitForSelector("text=Your details"); await shot("2-details");

await page.fill("#name", "T"); await page.fill("#phone", "12345");
await page.click("text=Confirm booking"); await page.waitForSelector("#phone-error"); await shot("3-field-errors");

await page.fill("#name", "Test Patient"); await page.fill("#phone", "98765 43210");
await page.click("text=Confirm booking"); await page.waitForURL(/confirmed/); await page.waitForSelector("text=You're booked"); await shot("4-confirmed");

await page.goto(base + href); await page.waitForSelector("text=Your details");
await page.fill("#name", "Second Person"); await page.fill("#phone", "9123456789");
await page.click("text=Confirm booking"); await page.waitForSelector("text=someone just booked"); await shot("5-slot-taken");

await browser.close();
console.log("saved to", out, "test day", day);

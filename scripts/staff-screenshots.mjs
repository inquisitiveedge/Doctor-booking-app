// Drives the staff queue at phone size and saves screenshots.
// Usage: node --env-file=.env.local scripts/staff-screenshots.mjs <base-url> <out-dir> <test-day>
// Changes status of bookings on <test-day> (use a 2035 test date) and ends with them back on "Booked".
import { chromium } from "playwright";
const [base = "http://localhost:3123", out = "screenshots", day = "2035-10-08"] = process.argv.slice(2);
const PIN = process.env.STAFF_PIN;
const browser = await chromium.launch();
const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const log = (...a) => console.log("•", ...a);

// 1. Not signed in -> login page
let ctx = await browser.newContext(phone);
let page = await ctx.newPage();
await page.goto(`${base}/staff`);
await page.waitForSelector("text=Staff sign in");
log("unsigned /staff -> login page:", page.url().endsWith("/staff/login"));
await page.screenshot({ path: `${out}/s1-login.png`, fullPage: true });

// 2. Wrong PIN (skipped with SKIP_LOCKOUT: each try counts toward your IP's lockout)
if (!process.env.SKIP_LOCKOUT) {
await page.fill("#pin", "0000");
await page.click("text=Open queue", { noWaitAfter: true });
await page.waitForSelector("#pin-error");
log("wrong PIN message:", await page.textContent("#pin-error"));
await page.screenshot({ path: `${out}/s2-wrong-pin.png`, fullPage: true });

}

// 3. Right PIN -> today's queue
await page.fill("#pin", PIN);
await page.click("text=Open queue", { noWaitAfter: true });
await page.waitForURL(/\/staff$/);
await page.waitForSelector("h1:text-is(\"Today's queue\")");
log("signed in, today's queue shown");
await page.screenshot({ path: `${out}/s3-today.png`, fullPage: true });

// 4. Test day: status flow
await page.goto(`${base}/staff?date=${day}`);
await page.waitForSelector("text=Log out");
const first = page.locator("ol > li", { has: page.locator("text=Test Patient") }).first();
const chip = async () => (await first.locator("span.rounded-full").textContent()).trim();
log("test day cards:", await page.locator("ol > li").count(), "| first status:", await chip());
await page.screenshot({ path: `${out}/s4-day-booked.png`, fullPage: true });

const tap = async (label, expect) => {
  await first.locator(`button:text-is("${label}")`).click();
  await first.locator("span.rounded-full", { hasText: expect }).waitFor({ timeout: 15000 });
  await page.waitForFunction(() => !document.querySelector("button[aria-busy=true]"));
  log(`tap ${label} -> status`, await chip(), await chip() === expect ? "OK" : "WRONG");
};
await tap("Arrived", "Arrived");
await page.screenshot({ path: `${out}/s5-arrived.png`, fullPage: true });
await tap("Done", "Done");
await page.screenshot({ path: `${out}/s6-done.png`, fullPage: true });
await tap("Undo", "Booked");
await tap("No-show", "No-show");
await page.screenshot({ path: `${out}/s7-no-show.png`, fullPage: true });
await tap("Undo", "Booked");

// 5. Log out -> queue locked again
await page.click("text=Log out");
await page.waitForSelector("text=Staff sign in");
await page.goto(`${base}/staff`);
await page.waitForSelector("text=Staff sign in");
log("after logout /staff -> login page:", page.url().endsWith("/staff/login"));
await ctx.close();

// 6. Lockout, from a made-up IP so your own computer isn't locked out.
// Set SKIP_LOCKOUT=1 on hosts that ignore x-forwarded-for (e.g. Vercel), or you'd lock out your own IP.
if (!process.env.SKIP_LOCKOUT) {
ctx = await browser.newContext({ ...phone, extraHTTPHeaders: { "x-forwarded-for": `203.0.113.${1 + Math.floor(Math.random() * 250)}` } });
page = await ctx.newPage();
await page.goto(`${base}/staff/login`);
for (let i = 1; i <= 5; i++) {
  await page.fill("#pin", "9999");
  await page.click("text=Open queue", { noWaitAfter: true });
  await page.waitForFunction(() => document.querySelector("#pin-error") && !document.querySelector("button[disabled]"));
  log(`wrong #${i}:`, await page.textContent("#pin-error"));
}
await page.fill("#pin", PIN);
await page.click("text=Open queue", { noWaitAfter: true });
await page.waitForTimeout(1500);
log("right PIN while locked -> still on login:", page.url().endsWith("/staff/login"), "|", await page.textContent("#pin-error"));
await page.screenshot({ path: `${out}/s8-locked.png`, fullPage: true });
}

await browser.close();

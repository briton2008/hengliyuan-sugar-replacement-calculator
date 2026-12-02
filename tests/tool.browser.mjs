import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";

const base = process.env.QA_BASE_URL || "http://127.0.0.1:5216";
const output = join(tmpdir(), "hly-sugar-replacement-qa");
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const errors = [], leaks = [], results = [];
const secret = "QA-SUGAR-PRIVATE-9041";

try {
  for (const width of [1440, 390]) {
    const context = await browser.newContext({ viewport: { width, height: 1000 }, permissions: ["clipboard-read", "clipboard-write"] });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("request", (r) => {
      if ((r.url() + (r.postData() || "")).includes(secret)) leaks.push(r.url());
    });
    await page.goto(base + "/");
    await page.locator("#replacement-batch").waitFor();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await page.locator(".hly-preset-chip").first().click();
    await page.locator("details.replacement-options").last().locator("summary").click();
    await page.locator("#replacement-project").fill(secret);
    await page.locator("form.replacement-form button.replacement-calculate").click();
    await page.getByTestId("replacement-kg").waitFor();
    const massText = await page.getByTestId("replacement-kg").innerText();
    assert.ok(massText.includes("kg"));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await page.emulateMedia({ media: "print" });
    assert.equal(await page.locator(".topbar").isVisible(), false);
    assert.ok(await page.locator(".company-tool-document").count());
    await page.emulateMedia({ media: "screen" });
    results.push({ width, massText, passed: true });
    await context.close();
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(leaks, []);
  await writeFile(join(output, "result.json"), JSON.stringify({ base, results, errors, leaks }, null, 2));
  console.log(JSON.stringify({ passed: results.length, output }));
} finally {
  await browser.close();
}

import { chromium } from "playwright";
import path from "path";
import fs from "fs";

const OUT_DIR = path.resolve("screenshots");
fs.mkdirSync(OUT_DIR, { recursive: true });

const SITE_URL = process.env.LISTOF_URL ?? "http://127.0.0.1:5001/";
const CSV_PATH = process.argv[2] ?? path.resolve("examples/doctors_full_demo.csv");
const OUT_FILE = path.join(OUT_DIR, process.argv[3] ?? "cards.png");

// Maps CSV column index -> role to select in the config step.
// Matches examples/doctors_full_demo.csv column order:
// 0 name(title,default) 1 specialty 2 gender 3 city 4 address 5 phone 6 website 7 hmo(filter,default) 8 rating(review,default)
const ROLE_BY_COLUMN_INDEX = {
  1: "badge",
  2: "badge",
  3: "location",
  4: "address",
  5: "phone",
  6: "link",
};

async function run() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 1400 } });

  await page.goto(SITE_URL);
  await page.setInputFiles("#fileInput", CSV_PATH);
  await page.waitForSelector("#configStep:not(.hidden)");

  const rows = page.locator("#columnsConfig .column-row");
  for (const [index, role] of Object.entries(ROLE_BY_COLUMN_INDEX)) {
    await rows.nth(Number(index)).locator("select").first().selectOption(role);
  }

  await page.check("#reviewsEnabled");
  await page.fill("#ctaLabel", "כתיבת ביקורת");

  await page.click("#buildBtn");
  await page.waitForSelector("#previewStep:not(.hidden)");
  await page.waitForTimeout(300);

  await page.screenshot({ path: OUT_FILE, fullPage: true });
  await browser.close();
  console.log("Saved screenshot to", OUT_FILE);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

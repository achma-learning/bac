// Prints an HTML file to an A4 PDF. Usage: node render.js in.html out.pdf
const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto("file://" + process.argv[2]);
  const tooTall = await page.evaluate(() => [...document.querySelectorAll(".page")].flatMap((p, i) => (p.scrollHeight > p.clientHeight + 1 ? [i + 1] : [])));
  if (tooTall.length) throw new Error("content overflows on pages " + tooTall);
  await page.pdf({ path: process.argv[3], preferCSSPageSize: true, printBackground: true });
  await browser.close();
})().catch((e) => { console.error(e.message); process.exit(1); });

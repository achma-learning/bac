// Cuts one of our corrigés into pages, between its top-level blocks. Usage: node paginate.js in.html
const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto("file://" + process.argv[2]);
  const pages = await page.evaluate(() => {
    const box = document.querySelector(".own"), room = (297 - 19 - 19) * 96 / 25.4, out = [];
    if ([...box.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) throw new Error("text outside a block would be lost");
    let now = [], top = 0;
    for (const el of [...box.children]) {
      const { top: a, bottom: b } = el.getBoundingClientRect();
      if (b - a > room) throw new Error("block taller than a page: " + el.textContent.slice(0, 60));
      if (!now.length) top = a;
      if (b - top > room) {
        const model = (e) => e.classList.contains("model"), title = []; // a title goes with what follows it
        const last = now.at(-1);
        if (last?.tagName === "P" && !model(last) && (el.tagName !== "P" || model(el))) title.unshift(now.pop());
        while (/^H[34]$/.test(now.at(-1)?.tagName)) title.unshift(now.pop());
        out.push(now);
        now = title;
        top = title.length ? title[0].getBoundingClientRect().top : a;
      }
      now.push(el);
    }
    out.push(now);
    return out.map((els) => els.map((e) => e.outerHTML).join(""));
  });
  await browser.close();
  process.stdout.write(JSON.stringify(pages));
})().catch((e) => { console.error(e.message); process.exit(1); });

// Reads a PDF of this site: lire.html?poly/2bac-sm/….pdf#page=12
// Browsers' own readers open links in the same tab, which closes the PDF. Here, links to other sites open in a new tab.
import * as pdfjs from "./lib/pdfjs/pdf.js";

globalThis.pdfjsLib = pdfjs; // pdf_viewer.js reads it from here
const { EventBus, PDFLinkService, PDFViewer, LinkTarget } = await import("./lib/pdfjs/pdf_viewer.js");
const LIB = new URL("lib/pdfjs/", location.href).href;
pdfjs.GlobalWorkerOptions.workerSrc = `${LIB}pdf.worker.js`;

const $ = (id) => document.getElementById(id);
const file = decodeURIComponent(location.search.slice(1));
const startPage = Number(/page=(\d+)/.exec(location.hash)?.[1]) || 1;
const container = $("container");

const placeContainer = () => container.style.setProperty("--top", `${document.querySelector("header").offsetHeight}px`);
placeContainer();
addEventListener("resize", placeContainer);

const eventBus = new EventBus();
const links = new PDFLinkService({ eventBus, externalLinkTarget: LinkTarget.BLANK });
const viewer = new PDFViewer({ container, viewer: $("viewer"), eventBus, linkService: links });
links.setViewer(viewer);

function go(page) {
  if (page >= 1 && page <= viewer.pagesCount) viewer.currentPageNumber = page;
  $("page").value = viewer.currentPageNumber;
}
$("toc").onclick = () => go(1);
$("prev").onclick = () => viewer.previousPage();
$("next").onclick = () => viewer.nextPage();
$("in").onclick = () => viewer.increaseScale();
$("out").onclick = () => viewer.decreaseScale();
$("page").onchange = (e) => go(Number(e.target.value));
$("page").onfocus = (e) => e.target.select();

eventBus.on("pagesinit", () => {
  viewer.currentScaleValue = container.clientWidth < 900 ? "page-width" : "1.25";
  go(startPage);
  $("status").textContent = "";
  container.focus();
});
// Keep the page in the address, so a reload comes back to it.
eventBus.on("pagechanging", ({ pageNumber }) => {
  $("page").value = pageNumber;
  history.replaceState(history.state, "", `#page=${pageNumber}`);
});
let width = container.clientWidth;
addEventListener("resize", () => {
  if (container.clientWidth === width) return;
  width = container.clientWidth;
  if (viewer.currentScaleValue === "page-width") viewer.currentScaleValue = "page-width";
});

async function open() {
  // Only the PDFs of this site.
  if (!/^(poly|files)\/[^:?#\\]+\.pdf$/i.test(file) || file.includes("..")) throw new Error("unknown file");
  const url = file.split("/").map(encodeURIComponent).join("/");
  $("save").href = url;
  // Load the pages being read, not the whole file, to spare mobile data.
  const pdf = await pdfjs.getDocument({ url, disableAutoFetch: true, disableStream: true,
    standardFontDataUrl: `${LIB}standard_fonts/`, wasmUrl: `${LIB}wasm/` }).promise;
  $("total").textContent = `/ ${pdf.numPages}`;
  const { info } = await pdf.getMetadata();
  document.title = info.Title || file.split("/").pop();
  viewer.setDocument(pdf);
  links.setDocument(pdf, null);
}
open().catch(() => { $("status").textContent = "Impossible d'ouvrir ce PDF. Retournez au site et essayez « Télécharger »."; });

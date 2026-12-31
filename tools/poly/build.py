#!/usr/bin/env python3
"""Build the exam polys of one subject, and the card that poly.html shows for it.

Usage: build.py maths-sm.json CACHE_DIR
Needs pypdf, Pillow, qrcode, latex2mathml, pdftoppm (Poppler), node with Playwright, and the fonts
Inter and TeX Gyre Termes Math (fonts-texgyre-math).
Each subject makes two PDFs: "Sujets" and "Sujets + corrigés". Exam pages and the official
"éléments de réponse" keep their original look; this script only adds the header, footer and
links around them. Corrigés written by teachers are not copied: a sheet links to them.
When there is no official key, a corrigé of our own is printed, marked as not official:
corrections/<slug>/<session>.html, plain HTML with formulas in LaTeX between dollar signs.
The pages it adds are in the language of the exam ("lang" in the data, words in texts.py).
"""
import hashlib
import html
import io
import json
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

import qrcode
import qrcode.image.svg
from latex2mathml.converter import convert as mathml
from PIL import Image, ImageOps
from pypdf import PdfReader, PdfWriter, Transformation
from pypdf.generic import NameObject, NumberObject, StreamObject

from texts import TEXTS

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
MM = 72 / 25.4
# Where an exam page goes: left, bottom, width, height in points.
AREA = (9 * MM, 11 * MM, 192 * MM, 269 * MM)
SITE = "https://achma-learning.github.io/bac/"
SITES = {"monbac": "MonBac.ma (en partie payant)", "alloschool": "AlloSchool", "drive.google": "BacGuide", "levelspace": "Levelspace", "profsamad": "Prof Samad"}
esc = html.escape


def site_name(url):
    return next((name for part, name in SITES.items() if part in url), "")


def qr(url):
    code = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, border=2)
    code.add_data(url)
    svg = code.make_image(image_factory=qrcode.image.svg.SvgPathImage).to_string(encoding="unicode")
    return svg[svg.index("<svg"):]


def download(url, path):
    if path.exists():
        return
    if "alloschool.com" in url:
        time.sleep(10)  # its robots.txt asks for this delay
    with urllib.request.urlopen(url, timeout=60) as r:
        path.write_bytes(r.read())


def image_page(image, quality=80):
    out = io.BytesIO()
    image.save(out, "PDF", quality=quality)
    return PdfReader(out).pages[0]


def half_page(page, side):
    """One half of a scan that holds two exam pages side by side."""
    image = page.images[0].image.convert("RGB")
    w, h = image.size
    return image_page(image.crop((0, 0, w // 2, h) if side == "L" else (w // 2, 0, w, h)), 88)


def cached(url, cache, ext):
    """A local copy, named after its address, so papers that share a file share the copy."""
    path = cache / (hashlib.sha1(url.encode()).hexdigest()[:16] + ext)
    download(url, path)
    return path


def scanned(path, number, dpi, side=None):
    """A page of a heavy scan, as a light grey image; with side, one of the two exam pages on it."""
    out = subprocess.run(["pdftoppm", "-r", str(dpi), "-f", str(number), "-l", str(number), "-gray", path], check=True, capture_output=True).stdout
    image = Image.open(io.BytesIO(out))
    if side:
        w, h = image.size
        image = image.crop((0, 0, w // 2, h) if side == "L" else (w // 2, 0, w, h))
        image = image.crop(ImageOps.invert(image).point(lambda v: 255 * (v > 90)).getbbox())  # drop the white margins
    return image_page(image, 58)


def font_errors(path):
    """How many font problems show up when the file is drawn."""
    return subprocess.run(["pdftoppm", "-r", "10", "-gray", path], stdout=subprocess.DEVNULL, stderr=subprocess.PIPE).stderr.count(b"font")


def lighter(path, cache):
    """The same PDF with images at print resolution (Ghostscript), or the original if that is not smaller or loses a font."""
    light = cache / f"{path.stem if path.parent == cache else hashlib.sha1(str(path.relative_to(ROOT)).encode()).hexdigest()[:16]}.light.pdf"
    if not light.exists():
        part = light.with_suffix(".part")
        subprocess.run(["gs", "-q", "-dNOPAUSE", "-dBATCH", "-sDEVICE=pdfwrite", "-dCompatibilityLevel=1.6", "-dAutoRotatePages=/None", "-dColorConversionStrategy=/LeaveColorUnchanged",
                        "-dColorImageResolution=130", "-dColorImageDownsampleThreshold=1.2", "-dGrayImageResolution=150", "-dGrayImageDownsampleThreshold=1.2",
                        "-dDownsampleColorImages=true", "-dDownsampleGrayImages=true", "-dDownsampleMonoImages=false", f"-sOutputFile={part}", path], check=True, stderr=subprocess.DEVNULL)
        if font_errors(part) > font_errors(path):
            shutil.copyfile(path, part)  # not smaller, so the original is used
        part.rename(light)
    same = len(PdfReader(light).pages) == len(PdfReader(path).pages)
    return light if same and light.stat().st_size < path.stat().st_size * .9 else path


def match_masks(reader):
    """Ghostscript shrinks an image but not its transparency mask. When the mask has a /Matte colour, both must have the same size, or the picture is drawn wrong."""
    for page in reader.pages:
        for image in ((page.get("/Resources") or {}).get("/XObject") or {}).values():
            image = image.get_object()
            mask = image.get("/SMask")
            mask = mask.get_object() if mask is not None else None
            if mask is None or "/Matte" not in mask or (mask["/Width"], mask["/Height"]) == (image["/Width"], image["/Height"]):
                continue
            size = (int(image["/Width"]), int(image["/Height"]))
            grey = mask.decode_as_image().convert("L").resize(size, Image.LANCZOS)
            raw = StreamObject()
            raw.set_data(grey.tobytes())
            small = raw.flate_encode(9)
            for k, v in mask.items():
                if k not in ("/Length", "/Filter", "/DecodeParms", "/Width", "/Height", "/BitsPerComponent"):
                    small[NameObject(k)] = v
            for k, v in (("/Width", size[0]), ("/Height", size[1]), ("/BitsPerComponent", 8)):
                small[NameObject(k)] = NumberObject(v)
            image[NameObject("/SMask")] = small


def document(src, cache, plan=None, dpi=None, rewrite=False, light=False, turn=0):
    """The pages of one document: a PDF address, a PDF of this repository, or a list of image addresses.

    plan: the pages to take, as [number, half], where half is "L", "R" or null.
    dpi: turns heavy scans into grey images of that resolution.
    rewrite: repairs a PDF that pypdf cannot read, with the same look.
    light: makes the images of the file lighter, with no visible change.
    turn: for pages printed sideways, the angle that puts them upright (90 = clockwise).
    """
    if isinstance(src, list):
        pages = []
        for url in src:
            pages.append(image_page(Image.open(cached(url, cache, ".jpg")).convert("L"), 72))
        return pages
    path = cached(src, cache, ".pdf") if src.startswith("http") else ROOT / src
    if rewrite:
        fixed = path.with_suffix(".fixed.pdf")
        subprocess.run(["pdftocairo", "-pdf", path, fixed], check=True, stderr=subprocess.DEVNULL)
        path = fixed
    if light and not dpi:
        path = lighter(path, cache)
    reader = PdfReader(path)
    if light:
        match_masks(reader)
    plan = plan or [[i + 1, None] for i in range(len(reader.pages))]
    pages = [scanned(path, n, dpi, side) if dpi else half_page(reader.pages[n - 1], side) if side else reader.pages[n - 1] for n, side in plan]
    return [p.rotate(turn) for p in pages] if turn else pages


def own_corrections(data, work):
    """Our own corrigés, cut into pages: {session: [html of each page]}."""
    folder = HERE / "corrections" / data["slug"]
    found = {}
    for s in data["sessions"]:
        path = folder / f'{s["id"]}.html'
        if not path.exists():
            continue
        assert not s.get("key") or s["key"].get("complement"), f'{s["id"]} has an official key: remove our corrigé'
        text = re.sub(r"\$([^$]+)\$", lambda m: mathml(html.unescape(m[1])), path.read_text())
        text = re.sub(r"<mn>(\d+)</mn><mrow><mo>(?:,|&#x0002C;)</mo></mrow><mn>(\d+)</mn>", r"<mn>\1,\2</mn>", text)  # 1{,}38 is one number
        text = re.sub(r"<mo([^>]*)>(\[|\]|\||&#x0005[BD];|&#x0007C;)</mo>", r'<mo\1 lspace="0" rspace="0">\2</mo>', text)
        lang = data.get("lang", "fr")
        flow = work / f'{data["slug"]}-{s["id"]}.html'
        flow.write_text(f'<!DOCTYPE html><html lang="{lang}" dir="{TEXTS[lang]["dir"]}"><meta charset="utf-8"><style>{(HERE / "poly.css").read_text()}</style><body><section class="page"><div class="own">{text}</div></section></body></html>')
        found[s["id"]] = json.loads(subprocess.run(["node", HERE / "paginate.js", flow], check=True, capture_output=True, text=True).stdout)
    return found


def place(page, scan, legend=""):
    scan.pop("/Annots", None)  # old links of the source file, some of them broken
    if scan.rotation:
        scan.transfer_rotation_to_content()
    box = scan.mediabox
    left, bottom, width, height = AREA
    if legend:  # keep room for the line under the page
        bottom, height = bottom + 4 * MM, height - 4 * MM
    k = min(width / float(box.width), height / float(box.height))
    x = left + (width - k * float(box.width)) / 2 - k * float(box.left)
    y = bottom + height - k * float(box.height) - k * float(box.bottom)
    page.merge_transformed_page(scan, Transformation().scale(k).translate(x, y))
    page.compress_content_streams(level=9)


class Poly:
    def __init__(self, data, scans, keys, with_answers, own=None):
        self.d, self.scans, self.keys, self.answers, self.own = data, scans, keys, with_answers, own or {}
        self.lang = data.get("lang", "fr")
        self.t = {**TEXTS[self.lang], **data.get("texts", {})}  # "texts": words that differ in this book
        self.sessions = data["sessions"]
        self.solved = data.get("solutions", {}).get("sessions", {})
        self.pages, self.start, self.answer_page = [], {}, {}
        n = 3 + len(data["domain_pages"])  # after the sommaire, the guide and the exercises by domain
        for s in self.sessions:
            self.start[s["id"]] = n
            n += len(scans[s["id"]])
            if with_answers:
                self.answer_page[s["id"]] = n
                n += len(keys.get(s["id"], [])) + len(self.own.get(s["id"], [])) + 1  # and the self-evaluation sheet
        self.total = n - 1

    def label(self, sid):
        return f"{self.t[sid[4]]} {sid[:4]}"

    def points(self, n):
        return "" if n is None else f"{n:g}".replace(".", self.t["decimal"]) + " " + self.t["points" if n >= 2 else "point"]

    def item(self, x):
        """What the paper calls this part: "Exercice 2", or its own name."""
        return x.get("name") or f'{self.t["exercise"]} {x["n"]}'

    def link(self, sid):
        """A corrigé on a website, if there is one."""
        return self.solution(sid) or self.d["online"].get(sid, {}).get("corrige")

    def solution(self, sid):
        """A short address of ours, so printed QR codes survive if the file moves. See corrige.html."""
        return f'{SITE}corrige.html?{self.d["slug"]}-{sid}' if sid in self.solved else None

    def bar(self, buttons, where, detail=""):
        links = "".join(f'<a class="btn{" dark" if i == 0 else ""}" href="{esc(u)}">{t}</a>' for i, (t, u) in enumerate(buttons))
        return f'<div class="bar">{links}<span class="where"><b>{where}</b>{detail}</span></div>'

    def add(self, pid, body, cls="", legend=""):
        n = len(self.pages) + 1
        if legend:
            body += f'<p class="symbols">{esc(legend)}</p>'
        foot = f'<div class="foot"><span>{esc(self.d["stream"])} · {esc(self.d["short"])} · {esc(self.d["option"])}</span><b dir="ltr">{n} / {self.total}</b></div>'
        self.pages.append(f'<section class="page {cls}" id="{pid}">{body}{foot}</section>')

    def button(self, sid, what):
        """A button to a page of this PDF, or to a website when it is not included."""
        page = (self.start if what == "sujet" else self.answer_page).get(sid)
        name = self.t[what]
        if page:
            anchor = f"s{sid}" if what == "sujet" else f"c{sid}"
            return f'<a class="btn{"" if what == "sujet" else " dark"}" href="#{anchor}"><span>{name}</span><span>{page}</span></a>'
        url = (self.solution(sid) if what == "corrige" else None) or self.d["online"].get(sid, {}).get(what)
        return f'<a class="btn web" href="{esc(url)}">{name} ↗</a>' if url else "–"

    def cover(self):
        d, t = self.d, self.t
        new, old = d["years"]
        rows = "".join(
            f'<tr><td class="y">{y}</td>' + "".join(f'<td class="c">{self.button(f"{y}{k}", w)}</td>' for k in "NR" for w in ("sujet", "corrige")) + "</tr>"
            for y in range(new, old - 1, -1))
        count = len(self.keys)
        ours = " " + t["inside_own"].format(n=len(self.own)) if self.own else ""
        solved = " " + esc(d["solutions"]["about"]) if self.solved else ""
        inside = (t["inside_all" if count else "inside_all_no_key"].format(n=count) + ours if self.answers else t["inside"]) + solved
        self.add("sommaire", f'''
<div class="head"><span>{t["level"]}<br><b>{esc(d["filiere"])}</b></span><span style="text-align:end">{t["exam"]}<br><b>{esc(d["option"])}</b></span></div>
<p class="kicker">{t["kicker_all" if self.answers else "kicker"]}</p><h1>{esc(d.get("title", d["name"]))}</h1>
<p class="sub">{t["count"].format(n=len(self.sessions), a=self.sessions[-1]["id"][:4], b=self.sessions[0]["id"][:4], p=self.total)}</p>
<div class="front"><a class="btn dark" href="#guide"><span>{t["guide_title"]}</span><span>2</span></a><a class="btn dark" href="#domaines"><span>{d.get("domains_title") or t["domains_title"]}</span><span>3</span></a></div>
<table class="toc"><tr><th></th><th colspan="2">{t["normale"]}</th><th colspan="2">{t["rattrapage"]}</th></tr>{rows}</table>
<div class="legend small">{t["legend"].format(inside=inside, source=esc(d["source"]))}</div>''', "cover")

    def guide(self):
        """One page on earning the most points in the time given, not on finishing the exam."""
        g, d, t = self.d["guide"], self.d, self.t
        facts = " · ".join(f"{esc(k)}{t['colon']}<b>{esc(v)}</b>" for k, v in g["facts"])
        weights = "".join(f'<tr><td class="big">{i}</td><td><b>{esc(w["domain"])}</b><br><span class="small">{esc(w["chapters"])}</span></td><td class="big num">{str(w["weight"]) + " %" if w["weight"] else ""}</td><td class="big num">{w["points"]}</td><td class="small">{esc(w["why"])}</td></tr>' for i, w in enumerate(g["weights"], 1))
        passes = "".join(f"<div><b>{esc(name)}</b><i>{esc(when)}</i>{esc(x)}</div>" for name, when, x in g["passes"])
        skills = "".join(f'<div><b>{p} · {esc(name)}</b><br>{esc(x)}</div>' for p, name, x in g["skills"])
        finds = "".join(f"<p><b>{esc(name)}</b>{esc(x)}</p>" for name, x in g["findings"])
        tips = "".join(f"<li>{esc(x)}</li>" for x in g["tips"])
        c = g["cadre"]
        self.add("guide", self.bar([(t["sommaire"], "#sommaire"), (t["by_domain"], "#domaines")], t["guide_title"]) + f'''
<h1>{t["most_points"]}</h1><p class="sub">{esc(d.get("title", d["name"]))} · {esc(d["filiere"])} · <b>{esc(g["goal"])}</b></p>
<p class="facts">{facts}</p>
<h2>{t["passes"]}</h2>
<p class="rule">{g["rule"]}</p><div class="passes">{passes}</div>
<h2>{t["where"]}</h2>
<table class="where-points"><tr><th></th><th>{t["th_domain"]}</th><th class="num">{t["th_weight"]}</th><th class="num">{t["th_points"]}</th><th>{t["th_why"]}</th></tr>{weights}</table>
<div class="skills">{skills}</div><p class="small target">{esc(g["target"])}</p>
<h2>{t["recurring"]}</h2><div class="find">{finds}</div>
<div class="bottom"><div><h2>{t["stuck"]}</h2><ul>{tips}</ul></div>
<a class="qr" href="{esc(c["url"])}"><b>{esc(c["title"])}</b>{qr(c["url"])}{esc(c["text"])}<br>{t["scan"]}</a></div>''')

    def domains(self):
        t = self.t
        for k, names in enumerate(self.d["domain_pages"]):
            blocks = []
            for dom in names:
                rows, older, years = "", "", []
                for s in self.sessions:
                    for x in s["exercises"]:
                        if x["domain"] != dom:
                            continue
                        page = self.start[s["id"]] + x["page"] - 1
                        if x["topic"]:
                            rows += (f'<tr><td class="box"><i></i></td><td class="s">{self.label(s["id"])}</td><td class="g">{esc(self.item(x))}</td><td>{esc(x["topic"])}</td>'
                                     f'<td class="g num">{self.points(x["points"]) or t["included"]}</td><td class="p"><a class="btn" href="#p{page}"><span>{t["page"]}</span><span>{page}</span></a></td></tr>')
                        else:
                            name = "" if self.d.get("one_exercise_per_domain") else f' · {t["ex"]} {x["n"]}'
                            years.append(int(s["id"][:4]))
                            older += f'<a class="btn" href="#p{page}"><span>{s["id"][:4]} {s["id"][4]}{name}</span><span>{page}</span></a>'
                blocks.append(f'<h2 class="t">{esc(dom)}</h2><table class="themes">{rows}</table>' + (f'<div class="older"><b>{t["older"].format(a=min(years), b=max(years))}</b>{older}</div>' if older else ""))
            included = t["included_note"].format(x=esc(self.d["included_in"])) if self.d.get("included_in") else ""
            last = k == len(self.d["domain_pages"]) - 1
            self.add("domaines" if k == 0 else f"domaines{k + 1}", self.bar([(t["sommaire"], "#sommaire"), (t["guide"], "#guide")], self.d.get("domains_title") or t["domains_title"], f'{k + 1}/{len(self.d["domain_pages"])}') + "".join(blocks)
                     + (f'<p class="small" style="margin-top:3mm">{t["domains_note"].format(included=included)}</p>' if last else ""))

    def exam(self, s):
        sid, count = s["id"], len(self.scans[s["id"]])
        online = self.solution(sid) or self.d["online"].get(sid, {}).get("corrige")
        answer = f"#c{sid}" if self.answers else online
        t = self.t
        links = [(t["sommaire"], "#sommaire")] + ([(t["corrige"] + ("" if self.answers else " ↗"), answer)] if answer else [])
        for i in range(count):
            n = len(self.pages) + 1
            note = f' · {esc(s["note"])}' if s.get("note") and i == 0 else ""
            anchor = f'<a id="p{n}"></a>'
            self.add(f"s{sid}" if i == 0 else f"x{n}", anchor + self.bar(
                links, self.label(sid), f'{t["sujet"]} · {i + 1}/{count}{note}'), legend=s.get("legend", ""))

    def key(self, s):
        """The official answer key, page by page."""
        sid, count = s["id"], len(self.keys[s["id"]])
        for i in range(count):
            n = len(self.pages) + 1
            self.add(f"c{sid}" if i == 0 else f"x{n}", self.bar([(self.t["sommaire"], "#sommaire"), (self.t["sujet"], f"#s{sid}")] + [(self.t["self"], f"#f{sid}")], self.label(sid),
                     f'{self.t["official_pages"]} · {i + 1}/{count}'), legend=s["key"].get("legend", ""))

    def own_key(self, s):
        """Our own corrigé, marked as not official on every page. After an official key that lacks pages ("complement"), it adds what is missing."""
        sid, t, pages = s["id"], self.t, self.own[s["id"]]
        for i, body in enumerate(pages):
            n = len(self.pages) + 1
            self.add(f"c{sid}" if i == 0 and sid not in self.keys else f"x{n}", self.bar([(t["sommaire"], "#sommaire"), (t["sujet"], f"#s{sid}"), (t["self"], f"#f{sid}")], self.label(sid),
                     f'{t["own"]} · {i + 1}/{len(pages)}') + f'<div class="own">{body}</div><p class="own-note">{t["own_note"]}</p>')

    def answer(self, s):
        sid, t = s["id"], self.t
        official = sid in self.keys or sid in self.own
        other = self.d["online"].get(sid, {}).get("corrige")
        url = self.solution(sid) or other
        if self.solution(sid):
            title, credit = t["full"], esc(self.solved[sid]["credit"]).replace("\n", "<br>")
        else:
            title, credit = t["online"], site_name(url or "")
        heading = t["self"]
        code = f'''<a class="qr" href="{esc(url)}"><b>{title}</b>{qr(url)}{credit}<br>{t["scan"]}</a>''' if url else "" if official else f'<div class="qr"><b>{t["no_answer"]}</b><br>{t["no_answer2"]}</div>'
        second = t["other"].format(link=f'<a href="{esc(other)}"><u>{site_name(other)} ↗</u></a>') if self.solution(sid) and other and not official else ""
        parts = lambda x: [p for p in s["exercises"] if p["n"] == x["n"] and p["points"] is None]
        rows = "".join(
            f'<tr><td><b>{esc(self.item(x))}</b></td><td>{esc(t["joined"].join([x["domain"]] + [p["domain"].lower() for p in parts(x)]))}<br><span class="small">{esc(x["topic"])}</span></td><td class="num">…… / {self.points(x["points"])}</td></tr>'
            for x in s["exercises"] if x["points"] is not None)
        if self.d.get("marking"):  # one essay, marked by skill
            rows = "".join(f'<tr><td><b>{esc(name)}</b></td><td class="small">{esc(what)}</td><td class="num">…… / {self.points(n)}</td></tr>' for name, what, n in self.d["marking"])
        choice = esc(self.d.get("choice_note", "")) if s.get("choice") or self.d.get("choice_always") else ""
        buttons = [(t["sommaire"], "#sommaire"), (t["sujet"], f"#s{sid}")] + ([(t["official"] if sid in self.keys else t["corrige"], f"#c{sid}")] if official else [])
        self.add(f"f{sid}" if official else f"c{sid}", self.bar(buttons, self.label(sid), heading) + f'''
<h1 style="margin-top:6mm">{heading}</h1><p class="sub">{esc(self.d.get("title", self.d["name"]))} · {self.label(sid)}</p>
<div class="cor"><div><table><tr><th></th><th>{"" if self.d.get("marking") else t["domain"]}</th><th class="num">{t["my_points"]}</th></tr>{rows}<tr><td colspan="2"><b>{t["total"]}</b> <span class="small">{choice}</span></td><td class="num"><b>…… / {self.d.get("out_of", 20)}</b></td></tr></table></div>
{code}</div>
<h2 style="margin-top:9mm">{t["mistakes"]}</h2>{'<div class="line"></div>' * self.d.get("mistake_lines", 11)}
<p class="small" style="margin-top:5mm">{t["mistakes_note"]}{" " + t["online_note"] if url else ""}{second}</p>''')

    def build(self, out, work):
        self.cover()
        self.guide()
        self.domains()
        for s in self.sessions:
            self.exam(s)
            if self.answers:
                if s["id"] in self.keys:
                    self.key(s)
                if s["id"] in self.own:
                    self.own_key(s)
                self.answer(s)
        assert len(self.pages) == self.total
        css = (HERE / "poly.css").read_text()
        page = work / f'{self.d["slug"]}.html'
        page.write_text(f'<!DOCTYPE html><html lang="{self.lang}" dir="{self.t["dir"]}"><meta charset="utf-8"><title>{esc(self.d["name"])}</title><style>{css}</style><body>{"".join(self.pages)}</body></html>')
        frame = work / f'{self.d["slug"]}-frame.pdf'
        subprocess.run(["node", HERE / "render.js", page, frame], check=True)
        w = PdfWriter(clone_from=frame)
        assert len(w.pages) == self.total, "a page was split in two"
        for s in self.sessions:
            for i, scan in enumerate(self.scans[s["id"]]):
                place(w.pages[self.start[s["id"]] - 1 + i], scan, s.get("legend"))
            for i, scan in enumerate(self.keys.get(s["id"], []) if self.answers else []):
                place(w.pages[self.answer_page[s["id"]] - 1 + i], scan, s["key"].get("legend"))
        w.add_outline_item(self.t["sommaire"], 0)
        w.add_outline_item(self.t["guide_title"], 1)
        w.add_outline_item(self.d.get("domains_title") or self.t["domains_title"], 2)
        for s in self.sessions:
            item = w.add_outline_item(self.label(s["id"]), self.start[s["id"]] - 1)
            if self.answers:
                w.add_outline_item(self.t["official"] if s["id"] in self.keys else self.t["own"] if s["id"] in self.own else self.t["self"], self.answer_page[s["id"]] - 1, parent=item)
        kind = self.t["pdf_all" if self.answers else "pdf"]
        w.add_metadata({"/Title": f'{self.d["name"]} {self.d["stream"]} – {kind}', "/Subject": self.t["subject"], "/Author": ""})
        w.compress_identical_objects(remove_unreferenced=True)
        out.parent.mkdir(parents=True, exist_ok=True)
        w.write(out)


def main():
    data = json.loads((HERE / sys.argv[1]).read_text())
    cache = Path(sys.argv[2]).resolve()
    cache.mkdir(parents=True, exist_ok=True)
    versions = []
    scans = {s["id"]: document(s["src"], cache, s.get("pages"), s.get("dpi"), s.get("rewrite", False), data.get("light", False)) for s in data["sessions"]}
    keys = {s["id"]: document(s["key"]["src"], cache, s["key"].get("pages"), s["key"].get("dpi"), False, data.get("light", False), s["key"].get("turn", 0)) for s in data["sessions"] if s.get("key")}
    own = own_corrections(data, cache)
    for name, suffix, with_answers in (("Sujets", "Sujets", False), ("Sujets + corrigés", "Sujets-Corriges", True)):
        poly = Poly(data, scans, keys, with_answers, own)
        rel = f'poly/{data["file"]}_{suffix}.pdf'
        poly.build(ROOT / rel, cache)
        versions.append({"name": name, "file": rel, "pages": poly.total, "size": os.path.getsize(ROOT / rel)})
        print(rel, poly.total, "pages", round(versions[-1]["size"] / 1e6, 1), "Mo")
    index = ROOT / "data/polys.json"
    cards = json.loads(index.read_text()) if index.exists() else []
    ids = [s["id"][:4] for s in data["sessions"]]
    card = {"slug": data["slug"], "section": data["section"], "module": data["module"], "label": data["label"], "name": data["name"], "option": data.get("card_option", data["option"]),
            "sessions": len(ids), "from": int(min(ids)), "to": int(max(ids)), "cadre": data["guide"]["cadre"]["url"].rsplit("/", 1)[-1], "versions": versions}
    card["inside"] = len({**keys, **own})  # papers whose corrigé is in the PDF
    if data.get("sections"):  # one exam shared by several streams
        card["sections"] = data["sections"]
    done = data.get("solutions")
    if done:
        if done.get("card"):
            card["solutions"] = done["card"]
        target = ROOT / "data/solutions.json"
        links = json.loads(target.read_text()) if target.exists() else {}
        links = {k: v for k, v in links.items() if not k.startswith(data["slug"] + "-")}
        links.update({f'{data["slug"]}-{sid}': s["url"] for sid, s in done.get("sessions", {}).items()})
        target.write_text(json.dumps(links, ensure_ascii=False, indent=1) + "\n")
    cards = [c for c in cards if c["slug"] != data["slug"]] + [card]
    index.write_text(json.dumps(cards, ensure_ascii=False, indent=1) + "\n")


main()

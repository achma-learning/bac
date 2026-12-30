#!/usr/bin/env python3
"""Build the exam polys of one subject, and the card that poly.html shows for it.

Usage: build.py maths-sm.json CACHE_DIR
Needs pypdf, Pillow, qrcode, pdftoppm (Poppler), node with Playwright, and the Inter font.
Each subject makes two PDFs: "Sujets" and "Sujets + corrigés". Exam pages and the official
"éléments de réponse" keep their original look; this script only adds the header, footer and
links around them. Corrigés written by teachers are not copied: a sheet links to them.
"""
import hashlib
import html
import io
import json
import os
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

import qrcode
import qrcode.image.svg
from PIL import Image, ImageOps
from pypdf import PdfReader, PdfWriter, Transformation

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
MM = 72 / 25.4
# Where an exam page goes: left, bottom, width, height in points.
AREA = (9 * MM, 11 * MM, 192 * MM, 269 * MM)
SITE = "https://achma-learning.github.io/bac/"
KIND = {"N": "Normale", "R": "Rattrapage"}
esc = html.escape


def label(sid):
    return f"{KIND[sid[4]]} {sid[:4]}"


def points(n):
    return "" if n is None else f"{n:g}".replace(".", ",") + (" pts" if n >= 2 else " pt")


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


def document(src, cache, plan=None, dpi=None, rewrite=False):
    """The pages of one document: a PDF address, or a list of image addresses.

    plan: the pages to take, as [number, half], where half is "L", "R" or null.
    dpi: turns heavy scans into grey images of that resolution.
    rewrite: repairs a PDF that pypdf cannot read, with the same look.
    """
    if isinstance(src, list):
        pages = []
        for url in src:
            pages.append(image_page(Image.open(cached(url, cache, ".jpg")).convert("L"), 72))
        return pages
    path = cached(src, cache, ".pdf")
    if rewrite:
        fixed = path.with_suffix(".fixed.pdf")
        subprocess.run(["pdftocairo", "-pdf", path, fixed], check=True, stderr=subprocess.DEVNULL)
        path = fixed
    reader = PdfReader(path)
    plan = plan or [[i + 1, None] for i in range(len(reader.pages))]
    return [scanned(path, n, dpi, side) if dpi else half_page(reader.pages[n - 1], side) if side else reader.pages[n - 1] for n, side in plan]


def place(page, scan, legend=""):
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
    def __init__(self, data, scans, keys, with_answers):
        self.d, self.scans, self.keys, self.answers = data, scans, keys, with_answers
        self.sessions = data["sessions"]
        self.solved = data.get("solutions", {}).get("sessions", {})
        self.pages, self.start, self.answer_page = [], {}, {}
        n = 3 + len(data["domain_pages"])  # after the sommaire, the guide and the exercises by domain
        for s in self.sessions:
            self.start[s["id"]] = n
            n += len(scans[s["id"]])
            if with_answers:
                self.answer_page[s["id"]] = n
                n += len(keys.get(s["id"], [])) + self.has_sheet(s["id"])
        self.total = n - 1

    def has_sheet(self, sid):
        """A sheet that links to a teacher's corrigé: when there is no official key, or a full solution exists."""
        return sid not in self.keys or sid in self.solved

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
        foot = f'<div class="foot"><span>2BAC SM · {esc(self.d["short"])} · {esc(self.d["option"])}</span><b>{n} / {self.total}</b></div>'
        self.pages.append(f'<section class="page {cls}" id="{pid}">{body}{foot}</section>')

    def button(self, sid, what):
        """A button to a page of this PDF, or to a website when it is not included."""
        page = (self.start if what == "sujet" else self.answer_page).get(sid)
        name = "Sujet" if what == "sujet" else "Corrigé"
        if page:
            anchor = f"s{sid}" if what == "sujet" else f"c{sid}"
            return f'<a class="btn{"" if what == "sujet" else " dark"}" href="#{anchor}"><span>{name}</span><span>{page}</span></a>'
        url = (self.solution(sid) if what == "corrige" else None) or self.d["online"].get(sid, {}).get(what)
        return f'<a class="btn web" href="{esc(url)}">{name} ↗</a>' if url else "–"

    def cover(self):
        d = self.d
        new, old = d["years"]
        rows = "".join(
            f'<tr><td class="y">{y}</td>' + "".join(f'<td class="c">{self.button(f"{y}{k}", w)}</td>' for k in "NR" for w in ("sujet", "corrige")) + "</tr>"
            for y in range(new, old - 1, -1))
        count = len(self.keys)
        solved = " " + esc(d["solutions"]["about"]) if self.solved else ""
        inside = f"Après chaque sujet : les éléments de réponse officiels ({count} sessions) et, si une solution de professeur existe en ligne, une fiche avec son lien et son QR code.{solved}" if self.answers \
            else f"Cette version contient les sujets seuls, pour travailler dans les conditions de l’examen. Les corrigés s’ouvrent en ligne.{solved}"
        self.add("sommaire", f'''
<div class="head"><span>2e année du baccalauréat<br><b>{esc(d["filiere"])}</b></span><span style="text-align:right">Examen national unifié<br><b>{esc(d["option"])}</b></span></div>
<p class="kicker">{"SUJETS ET CORRIGÉS" if self.answers else "RECUEIL DES SUJETS"}</p><h1>{esc(d["name"])}</h1>
<p class="sub">{len(self.sessions)} sujets officiels, de {self.sessions[-1]["id"][:4]} à {self.sessions[0]["id"][:4]} · {self.total} pages</p>
<div class="front"><a class="btn dark" href="#guide"><span>Guide de l’épreuve</span><span>2</span></a><a class="btn dark" href="#domaines"><span>Exercices par domaine</span><span>3</span></a></div>
<table class="toc"><tr><th></th><th colspan="2">Session normale</th><th colspan="2">Session de rattrapage</th></tr>{rows}</table>
<div class="legend small"><b>Bouton plein :</b> ouvre une page de ce PDF, sans connexion ; le nombre est la page. <b>Bouton en pointillés ↗ :</b> ouvre un site externe (corrigés de professeurs). Chaque page a un bouton « Sommaire ». {inside}<br>
Sujets et éléments de réponse : Centre national des examens, documents d’origine. Copies : {esc(d["source"])}. Recueil d’étude gratuit, sans lien avec le ministère.</div>''', "cover")

    def guide(self):
        """One page on earning the most points in the time given, not on finishing the exam."""
        g, d = self.d["guide"], self.d
        facts = " · ".join(f"{esc(k)} : <b>{esc(v)}</b>" for k, v in g["facts"])
        weights = "".join(f'<tr><td class="big">{i}</td><td><b>{esc(w["domain"])}</b><br><span class="small">{esc(w["chapters"])}</span></td><td class="big num">{w["weight"]} %</td><td class="big num">{w["points"]}</td><td class="small">{esc(w["why"])}</td></tr>' for i, w in enumerate(g["weights"], 1))
        passes = "".join(f"<div><b>{esc(t)}</b><i>{esc(when)}</i>{esc(x)}</div>" for t, when, x in g["passes"])
        skills = "".join(f'<div><b>{p} · {esc(t)}</b><br>{esc(x)}</div>' for p, t, x in g["skills"])
        finds = "".join(f"<p><b>{esc(t)}</b>{esc(x)}</p>" for t, x in g["findings"])
        tips = "".join(f"<li>{esc(x)}</li>" for x in g["tips"])
        c = g["cadre"]
        self.add("guide", self.bar([("Sommaire", "#sommaire"), ("Par domaine", "#domaines")], "Guide de l’épreuve") + f'''
<h1>Le plus de points possible</h1><p class="sub">{esc(d["name"])} · {esc(d["filiere"])} · <b>{esc(g["goal"])}</b></p>
<p class="facts">{facts}</p>
<h2>Trois passages sur le sujet</h2>
<p class="rule">{g["rule"]}</p><div class="passes">{passes}</div>
<h2>Où sont les points, et par où commencer</h2>
<table class="where-points"><tr><th></th><th>Domaine et chapitres</th><th class="num">Cadre</th><th class="num">Points</th><th>Pourquoi à ce rang</th></tr>{weights}</table>
<div class="skills">{skills}</div><p class="small target">{esc(g["target"])}</p>
<h2>Ce qui revient dans les sujets</h2><div class="find">{finds}</div>
<div class="bottom"><div><h2>Bloqué ? Prenez quand même des points</h2><ul>{tips}</ul></div>
<a class="qr" href="{esc(c["url"])}"><b>{esc(c["title"])}</b>{qr(c["url"])}{esc(c["text"])}<br>Scannez ou cliquez.</a></div>''')

    def domains(self):
        for k, names in enumerate(self.d["domain_pages"]):
            blocks = []
            for dom in names:
                rows, older = "", ""
                for s in self.sessions:
                    for x in s["exercises"]:
                        if x["domain"] != dom:
                            continue
                        page = self.start[s["id"]] + x["page"] - 1
                        if x["topic"]:
                            rows += (f'<tr><td class="box"><i></i></td><td class="s">{label(s["id"])}</td><td class="g">Exercice {x["n"]}</td><td>{esc(x["topic"])}</td>'
                                     f'<td class="g num">{points(x["points"]) or "inclus"}</td><td class="p"><a class="btn" href="#p{page}"><span>p.</span><span>{page}</span></a></td></tr>')
                        else:
                            name = "" if self.d.get("one_exercise_per_domain") else f' · ex. {x["n"]}'
                            older += f'<a class="btn" href="#p{page}"><span>{s["id"][:4]} {s["id"][4]}{name}</span><span>{page}</span></a>'
                blocks.append(f'<h2 class="t">{esc(dom)}</h2><table class="themes">{rows}</table>' + (f'<div class="older"><b>{self.sessions[-1]["id"][:4]} à 2018</b>{older}</div>' if older else ""))
            last = k == len(self.d["domain_pages"]) - 1
            self.add("domaines" if k == 0 else f"domaines{k + 1}", self.bar([("Sommaire", "#sommaire"), ("Guide", "#guide")], "Exercices par domaine", f'{k + 1}/{len(self.d["domain_pages"])}') + "".join(blocks)
                     + (f'<p class="small" style="margin-top:3mm">Case à cocher : exercice travaillé. « Inclus » : points comptés avec {esc(self.d["included_in"])}. N : normale, R : rattrapage. Le nombre de chaque bouton est la page.</p>' if last else ""))

    def exam(self, s):
        sid, count = s["id"], len(self.scans[s["id"]])
        online = self.solution(sid) or self.d["online"].get(sid, {}).get("corrige")
        answer = f"#c{sid}" if self.answers else online
        links = [("Sommaire", "#sommaire")] + ([("Corrigé" if self.answers else "Corrigé ↗", answer)] if answer else [])
        for i in range(count):
            n = len(self.pages) + 1
            note = f' · {esc(s["note"])}' if s.get("note") and i == 0 else ""
            anchor = f'<a id="p{n}"></a>'
            self.add(f"s{sid}" if i == 0 else f"x{n}", anchor + self.bar(
                links, label(sid), f"Sujet · {i + 1}/{count}{note}"), legend=s.get("legend", ""))

    def key(self, s):
        """The official answer key, page by page."""
        sid, count = s["id"], len(self.keys[s["id"]])
        for i in range(count):
            n = len(self.pages) + 1
            self.add(f"c{sid}" if i == 0 else f"x{n}", self.bar([("Sommaire", "#sommaire"), ("Sujet", f"#s{sid}")] + ([("Solution détaillée", f"#f{sid}")] if self.has_sheet(sid) else []), label(sid),
                     f"Éléments de réponse officiels · {i + 1}/{count}"), legend=s["key"].get("legend", ""))

    def answer(self, s):
        sid = s["id"]
        official = sid in self.keys
        other = self.d["online"].get(sid, {}).get("corrige")
        url = self.solution(sid) or other
        if self.solution(sid):
            title, credit = "Solution détaillée", esc(self.solved[sid]["credit"]).replace("\n", "<br>")
        else:
            title, credit = "Corrigé en ligne", "MonBac.ma" if url and "monbac" in url else "AlloSchool"
        code = f'''<a class="qr" href="{esc(url)}"><b>{title}</b>{qr(url)}{credit}<br>Scannez ou cliquez.</a>''' if url else '<div class="qr"><b>Pas de corrigé trouvé</b><br>pour cette session.</div>'
        second = f' Autre corrigé : <a href="{esc(other)}"><u>AlloSchool ↗</u></a>.' if self.solution(sid) and other and not official else ""
        parts = lambda x: [p for p in s["exercises"] if p["n"] == x["n"] and p["points"] is None]
        rows = "".join(
            f'<tr><td><b>Exercice {x["n"]}</b></td><td>{esc(" et ".join([x["domain"]] + [p["domain"].lower() for p in parts(x)]))}<br><span class="small">{esc(x["topic"])}</span></td><td class="num">…… / {points(x["points"])}</td></tr>'
            for x in s["exercises"] if x["points"] is not None)
        choice = "Exercice 1 ou exercice 2, au choix : comptez un seul des deux." if s.get("choice") else ""
        buttons = [("Sommaire", "#sommaire"), ("Sujet", f"#s{sid}")] + ([("Éléments de réponse", f"#c{sid}")] if official else [])
        self.add(f"f{sid}" if official else f"c{sid}", self.bar(buttons, label(sid), title) + f'''
<h1 style="margin-top:6mm">{title}</h1><p class="sub">{esc(self.d["name"])} · {label(sid)}</p>
<div class="cor"><div><table><tr><th></th><th>Domaine</th><th class="num">Mes points</th></tr>{rows}<tr><td colspan="2"><b>Total</b> <span class="small">{choice}</span></td><td class="num"><b>…… / 20</b></td></tr></table></div>
{code}</div>
<h2 style="margin-top:9mm">Mes erreurs à retravailler</h2>{'<div class="line"></div>' * 11}
<p class="small" style="margin-top:5mm">Le corrigé est l’œuvre de ses auteurs et reste sur leur site : ce n’est pas un corrigé officiel du ministère. Notez d’abord vos points question par question, puis cherchez pourquoi chaque point manque : résultat oublié, calcul ou rédaction.{second}</p>''')

    def build(self, out, work):
        self.cover()
        self.guide()
        self.domains()
        for s in self.sessions:
            self.exam(s)
            if self.answers:
                if s["id"] in self.keys:
                    self.key(s)
                if self.has_sheet(s["id"]):
                    self.answer(s)
        assert len(self.pages) == self.total
        css = (HERE / "poly.css").read_text()
        page = work / "poly.html"
        page.write_text(f'<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><title>{esc(self.d["name"])}</title><style>{css}</style><body>{"".join(self.pages)}</body></html>')
        frame = work / "frame.pdf"
        subprocess.run(["node", HERE / "render.js", page, frame], check=True)
        w = PdfWriter(clone_from=frame)
        assert len(w.pages) == self.total, "a page was split in two"
        for s in self.sessions:
            for i, scan in enumerate(self.scans[s["id"]]):
                place(w.pages[self.start[s["id"]] - 1 + i], scan, s.get("legend"))
            for i, scan in enumerate(self.keys.get(s["id"], []) if self.answers else []):
                place(w.pages[self.answer_page[s["id"]] - 1 + i], scan, s["key"].get("legend"))
        w.add_outline_item("Sommaire", 0)
        w.add_outline_item("Guide de l’épreuve", 1)
        w.add_outline_item("Exercices par domaine", 2)
        for s in self.sessions:
            item = w.add_outline_item(label(s["id"]), self.start[s["id"]] - 1)
            if self.answers:
                w.add_outline_item("Éléments de réponse" if s["id"] in self.keys else "Corrigé en ligne", self.answer_page[s["id"]] - 1, parent=item)
        kind = "Sujets et corrigés" if self.answers else "Sujets"
        w.add_metadata({"/Title": f'{self.d["name"]} 2BAC SM BIOF – {kind}', "/Subject": "Examens nationaux du baccalauréat marocain", "/Author": ""})
        w.compress_identical_objects(remove_unreferenced=True)
        out.parent.mkdir(parents=True, exist_ok=True)
        w.write(out)


def main():
    data = json.loads((HERE / sys.argv[1]).read_text())
    cache = Path(sys.argv[2]).resolve()
    cache.mkdir(parents=True, exist_ok=True)
    versions = []
    scans = {s["id"]: document(s["src"], cache, s.get("pages"), s.get("dpi"), s.get("rewrite", False)) for s in data["sessions"]}
    keys = {s["id"]: document(s["key"]["src"], cache, s["key"].get("pages"), s["key"].get("dpi")) for s in data["sessions"] if s.get("key")}
    for name, suffix, with_answers in (("Sujets", "Sujets", False), ("Sujets + corrigés", "Sujets-Corriges", True)):
        poly = Poly(data, scans, keys, with_answers)
        rel = f'poly/{data["file"]}_{suffix}.pdf'
        poly.build(ROOT / rel, cache)
        versions.append({"name": name, "file": rel, "pages": poly.total, "size": os.path.getsize(ROOT / rel)})
        print(rel, poly.total, "pages", round(versions[-1]["size"] / 1e6, 1), "Mo")
    index = ROOT / "data/polys.json"
    cards = json.loads(index.read_text()) if index.exists() else []
    ids = [s["id"][:4] for s in data["sessions"]]
    card = {"slug": data["slug"], "section": data["section"], "module": data["module"], "label": data["label"], "name": data["name"], "option": data["option"],
            "sessions": len(ids), "from": int(min(ids)), "to": int(max(ids)), "cadre": data["guide"]["cadre"]["url"].rsplit("/", 1)[-1], "versions": versions}
    done = data.get("solutions")
    if done:
        if done.get("card"):
            card["solutions"] = done["card"]
        target = ROOT / "data/solutions.json"
        links = json.loads(target.read_text()) if target.exists() else {}
        links = {k: v for k, v in links.items() if not k.startswith(data["slug"] + "-")}
        links.update({f'{data["slug"]}-{sid}': s["url"] for sid, s in done["sessions"].items()})
        target.write_text(json.dumps(links, ensure_ascii=False, indent=1) + "\n")
    cards = [c for c in cards if c["slug"] != data["slug"]] + [card]
    index.write_text(json.dumps(cards, ensure_ascii=False, indent=1) + "\n")


main()

# Bac Maroc

> Past exams, official programmes and lessons for the Moroccan bac, sorted by stream and subject, with exam books you can print or keep on your phone.

**Quick start:** 1. Open [achma-learning.github.io/bac](https://achma-learning.github.io/bac/) · 2. Pick your stream, then your subject · 3. Open or download the PDF you need.

![The subjects of 2bac sciences maths, shown as cards](./docs/preview.png)

## What it is

A free website for students of the 1re and 2e année du bac, mostly in sciences. Each subject has one page with its official programme (*cadre de référence*), its national exams and its lessons. Entrance exams (*concours*) are sorted by school.

What makes it different is the **exam book**: every national exam of a subject in one PDF that works offline. You get:

- a clickable table of contents, and a button back to it on every page
- a one-page guide to earn the most points in the time given: what to do first, when to skip, what keeps coming back
- the exercises sorted by chapter, with their page numbers
- two versions: papers only, to train like on exam day, or papers with the official answers

There are fifteen books so far: Maths, Physique-Chimie, SVT and Sciences de l'ingénieur for sciences maths; Maths, Physique-Chimie and SVT for sciences physiques, and also for the SVT stream (all BIOF); and Anglais and Philosophie, shared by all science streams. For the 1re année, there are four, with the regional exams of Marrakech-Safi: Français, Arabe, Histoire-Géographie and Éducation islamique. Each guide is in the language of its exam.

The site itself is in French, with some files in Arabic and English.

## Install & run

You don't need to install anything to use the site. To run your own copy:

```bash
git clone https://github.com/achma-learning/bac.git
cd bac
python3 -m http.server
```

Then open http://localhost:8000. It is plain HTML, CSS and JavaScript, with no build step. The PDF reader uses [PDF.js](https://mozilla.github.io/pdf.js/), included in the repo.

## Usage

Say you are in 2bac sciences maths and you want to revise complex numbers:

1. Open **2bac SM → Maths**.
2. In the card *Mathématiques : tous les examens*, open **Sujets**.
3. Tap **Exercices par domaine**, then an exercise under *Nombres complexes*.
4. Tap **Sommaire** at the top of any page to go back. Corrections open in a new tab, so you keep your place.

Looking for one file? The search box of each stream takes several words, such as `svt 2021`.

## Add a file

1. Put a small file in `files/<section>/<folder>/`, or a big one in an [Internet Archive](https://archive.org) item.
2. Add its line to `config.js`, in the right section. For an Internet Archive item, its identifier is enough:

```js
"1bac": { items: ["my-item"] },
```

The site finds the subject and the year from the file name, so follow the existing ones: `(PC) 2022 N c.pdf` is the correction (`c`) of the 2022 normal session (`N`) in Physique-Chimie.

If the files are in a zip on Internet Archive, build an index of it from a local copy, then list its folders under `zips` in `config.js`:

```bash
python3 tools/build_catalog.py my-item my-file.zip > data/my-item.json
```

## Build an exam book

The text and sources of a subject are in `tools/poly/<subject>.json`. You need Python 3 with `pypdf`, `Pillow`, `qrcode` and `latex2mathml`, Poppler, Ghostscript, `jbig2dec`, Node with Playwright, and the fonts Inter, Noto Sans Arabic and TeX Gyre Termes Math.

```bash
python3 tools/poly/build.py maths-sm.json /tmp/poly-cache
```

This writes the two PDFs in `poly/` and their card on the page *Examens nationaux / régionaux*.

## What's new

**December 2026** — card-based site, 2025 official programmes for sciences maths and sciences physiques, and the first exam book. [Full changelog →](./CHANGELOG.md)

## Why I built this

The goal isn't to finish the whole exam. It is to get the highest grade in the time you have: 4, 3 or 2 hours. That starts with having every past paper in one place, then knowing which chapters give the most points.

## About the documents

Exam papers, official answers and programmes come from the Moroccan ministry of education. Corrections written by teachers belong to them, so the books link to those instead of copying them. This site is not affiliated with the ministry.

Found a mistake or a missing exam? [Open an issue](https://github.com/achma-learning/bac/issues).

## See also

- [`CONTEXT.md`](./CONTEXT.md) — for AI assistants joining the project
- [`CHANGELOG.md`](./CHANGELOG.md) — what shipped when
- [`TRAJECTORY.md`](./TRAJECTORY.md) — the final goal and the to-do list

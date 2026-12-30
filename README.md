# bac

Static website for the Moroccan bac. Visitors pick a section, then a subject (or a school), and see its files as cards:

- **2bac-sm** (2e année du bac, sciences maths)
- **2bac-sp** (2e année du bac, sciences physiques)
- **1bac** (1re année du bac)
- **concours** (by school)
- **polys** (printable exam books)

Each page has its own address, such as `#2bac-sm/maths`.

## Add data

1. Upload the files to an [Internet Archive](https://archive.org) item.
2. Put the item's identifier in `config.js`, under the right section:

```js
"1bac": { items: ["my-item"] },
```

The site reads the file list live, so files added to the item later appear without another change here. Audio files get a player.

Small files can also be stored here, under `files/<section>/<folder>/`, and listed in `config.js` under `files`.

If the item holds a zip, build an index of it from a local copy, then list its folders in `config.js` under `zips`:

```bash
python3 tools/build_catalog.py my-item my-file.zip > data/my-item.json
```

## How files are sorted

`organize.js` puts each file under lessons, exams or cadres de référence, then by module. Exams named like `(PC) 2022 N c.pdf` (N or R, `c` for a correction) go on year cards on their own. Other files are guessed from their name and folder; add a line to `KNOWN` to choose the module and title.

The official cadres de référence of the 2bac national exam are in `files/2bac/`, named `Cadre <year> - <module> - <filière> - <BIOF or arabe>.pdf`. When a new edition comes out, add its files there and update `config.js`.

In **concours**, files are grouped by school first. The school is found in the file name or folder, so `Concours/Medecine/...` goes under Médecine.

## Exam polys

`#polys` lists one printable PDF per subject, usable offline, in two versions: "Sujets" and "Sujets + corrigés". Each has a clickable sommaire, a guide to the exam and the exercises sorted by domain. `tools/poly/<subject>.json` holds the content. Build with:

```bash
python3 tools/poly/build.py maths-sm.json /tmp/poly-cache
```

This writes the PDFs in `poly/` and their card in `data/polys.json`. The PDFs contain documents of the national exam centre: papers and official "éléments de réponse". Corrigés written by teachers are linked, not copied. A `legend` explains symbols that are misprinted in the original document.

The QR code of a cadre de référence opens `cadre.html?<subject>`, so printed copies stay valid when the edition changes.

## Preview

```bash
python3 -m http.server
```

# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). This project does not use version numbers or tags (it is a website, live from `main`), so it does not follow Semantic Versioning: sections are dated instead.

**How to read this:**
- Newest first. Dates are commit dates. The whole history is here; search it (`Ctrl+F`) for an error message, a file name or a feature.
- `(a3f291)` is a short SHA — `git show a3f291` to see the diff.
- Entries explain symptom + cause, not just "fixed."
- Last known-good commit: search for `✅`. The first hit from the top is the newest change that was checked and worked.

---

## [Unreleased]
_On branch `claude/fervent-bohr-qghxrp`, not on `main` yet._

### Changed
- Page "Cadres": a card "Autres filières" leads to the Google Drive folder with all the 2025 programmes. `(a8a9f9b)`
- `tools/poly/build.py` keeps the original file when the lighter one would lose a font, and never writes next to the files of this repository. `(af0a672)`

### Removed
- 52 cadres of streams this site does not cover (47 MB): économie, lettres, langues, STE and STM, agronomie, arts, bac professionnel. Before removing them, all 65 files copied from the Drive folder were found there again. The cadres of 1bac, SM, SP and SVT, and the two official notes, stay. `(a8a9f9b)`

### Known issues
- Twelve older books can be about 240 MB lighter with the same exam pages. They were built and compared, then set aside at the owner's request: restore the folder `poly/`, `data/polys.json` and the `"light"` lines of `tools/poly/*.json` from `af0a672`. `(af0a672, a8a9f9b)`

---

## 2026-12-31 — Sciences de l'ingénieur and the SVT stream
_Merged in PR #22 (`e20dea5`). Entries moved here from `[Unreleased]`._

### Added
- Sciences de l'ingénieur exam book (SM B), two versions: 32 papers from 2010 to 2025. 29 official keys, and corrigés written for this site for 2017 R, 2018 N and 2022 R, with the diagrams to complete. The 2013 N key leaves four questions blank: they are answered on an extra page. ✅ verified (b928f36): 0 broken links, every page rendered without error. `(bc03217, b928f36)`
- 2bac SVT: a page for the stream, and two exam books of 22 papers each, from 2016 to 2026. Physique-Chimie has 18 official keys and 4 corrigés written for this site; SVT has 20 and 2. Maths, Anglais and Philosophie are the same exams as for the other streams. ✅ verified (ef01553): 0 broken links, QR codes decoded, each new corrigé compared with its paper. `(e307bb0, 38272be, ef01553)`

### Changed
- `tools/poly/build.py`: `"light": true` reduces the images of a book to print resolution, which made files two to four times smaller with no visible change; `"turn": 90` on a `key` puts sideways pages upright. Needs Ghostscript. `(e307bb0, 38272be)`

### Fixed
- Pictures with a transparent part could be drawn wrong in lighter files — Ghostscript shrinks the picture but not its mask. The builder now resizes the mask too. `(38272be)`

### Known issues
- SVT, SVT stream: both 2017 papers print "2016" in their header. The file of tawjih.pro named 2017 normale is the key of the 2017 rattrapage; the right one comes from AlloSchool. `(38272be)`
- Sciences de l'ingénieur 2017 R: the printed points add up to 30, not 20. The book says so. `(bc03217)`

---

## 2026-12-31 — three 1bac books, and Physique-Chimie SM complete
_Merged in PR #21 (`9476f0f`). Entries moved here from `[Unreleased]`._

### Added
- Three 1bac exam books (Marrakech-Safi), two versions each, with an Arabic guide: Arabe (13 papers), Histoire-Géographie (11), Éducation islamique (10). Every paper has its corrigé inside: 28 official keys, and 6 written for this site (Arabe 2016, 2019, 2024 and 2025; Histoire-Géographie and Éducation islamique 2024). The official key of Histoire-Géographie 2025 lacks its last page, so the missing essay was written too. ✅ verified (839e7fb): 0 broken links, guide QR codes decoded, new corrigés read. `(b9352d8, 839e7fb)`
- Physique-Chimie SM: detailed corrigés written for this site for the last 8 papers without an official key: 2008 N and R, 2009 N, 2015 R, 2025 N and R, 2026 N and R. All 38 papers now have their corrigé in the PDF. ✅ verified (2bfa591): 161 results recomputed by script, 0 broken links, 39 QR codes decoded. `(1248d17, 2bfa591)`

### Changed
- `tools/poly/build.py`: `"complement": true` in a `key` lets our own pages follow an official key that lacks pages; `mistake_lines` sets the number of lines on the self-evaluation page. `(b9352d8)`

### Known issues
- Errors in official documents are left as they are, with a short note under the page: dates in five Histoire-Géographie keys, two misprinted verses in the Éducation islamique key of 2018 R. `(b9352d8)`
- Physique-Chimie SM: contradictions in the papers of 2008 N, 2008 R and 2026 N are pointed out in the corrigés. `(1248d17)`

---

## 2026-12-31 — a corrigé for every Physique-Chimie SP paper
_Merged in PR #20 (`f7c7652`). Entries moved here from `[Unreleased]`._

### Added
- Physique-Chimie SP: detailed corrigés written for this site for the 15 papers without an official key: 2008 N and R, 2009 N, 2010 to 2013 N and R, 2025 N and R, 2026 N and R, with the circuits and diagrams the questions ask for. All 38 papers now have their corrigé in the PDF. ✅ verified (8599690): 180 results recomputed by script, 0 broken links, 39 QR codes decoded. `(40e7308, 8599690)`

### Fixed
- In our corrigés, two fractions side by side looked like one, because their bars touched — the page style gave fractions no margin. `(40e7308)`

### Known issues
- Physique-Chimie SP 2008 R: the French paper forgets the concentration C_B, and its figure 3 shows 4 A where the data give 2 A. The corrigé says so and gives the method. `(40e7308)`

---

## 2026-12-31 — a corrigé for every SVT paper
_Merged in PR #19 (`dfa2499`). Entries moved here from `[Unreleased]`._

### Added
- SVT SM and SVT SP: corrigés written for this site for the four papers without an official key, 2026 N and R of each stream, with the diagrams and the tables of crosses. SVT SP also gets the official key of 2020 N. All 21 and 22 papers now have their corrigé in the PDF, and a self-evaluation page. ✅ verified (ecff400): statistics computed by script, 0 broken links, 11 QR codes decoded. `(84b9368, ecff400)`

### Fixed
- In our corrigés, the title of an exercise could stay alone at the bottom of a page — the page cutter moved only the question title with its text, not the exercise title above it. `(84b9368)`

---

## 2026-12-31 — a corrigé for every Maths SM paper
_Merged in PR #18 (`2857a4d`). Entries moved here from `[Unreleased]`._

### Added
- Maths SM: corrigés written for this site for the last six papers without an official key: 2014 N, 2019 N, 2025 N, 2025 R, 2026 N and 2026 R, with the graphs they ask for. All 34 papers now have their corrigé in the PDF, and a self-evaluation page. ✅ verified (ad010c3): results checked by computer, 0 broken links, 33 QR codes decoded. `(6ef44e6, ad010c3)`

### Fixed
- In our corrigés, matrix columns touched each other and brackets did not grow around fractions — the page style removed the spacing, and the font had no large brackets. They now use TeX Gyre Termes Math. Maths sciences expérimentales 2025 N and 2026 N were rebuilt. `(6ef44e6, ad010c3)`

---

## 2026-12-31 — corrigés inside the PDF, Cadres and Sources
_Merged in PR #17 (`2b2b100`). Entries moved here from `[Unreleased]`._

### Added
- Français 1bac exam book (Marrakech-Safi), two versions: 9 papers from 2016 to 2025, all with their corrigé inside. Papers of 2019 and 2026 exist online only as retyped copies, so they are linked. ✅ verified (56f8e26): 0 broken links, QR codes decoded, every page looked at. `(56f8e26)`
- Corrigés written for this site when no official key was found, marked "non officiel" on every page: Français 2016 and 2024, Anglais 2008 N and R, 2016 N and R, 2025 N, 2026 N, Maths sciences expérimentales 2025 N and 2026 N. Maths results were checked by computer. `(1056cd1, 56f8e26)`
- A self-evaluation page after every paper in the "Sujets + corrigés" version, with the QR code of an online solution if there is one. In the books rebuilt so far: Français, Anglais, Philosophie, Maths sciences expérimentales, Physique-Chimie SP. `(1056cd1, 56f8e26)`
- Official keys found: Philosophie 2009 N, Physique-Chimie SP 2009 R, 2014 N, 2014 R, 2015 N and 2015 R, SVT SP 2020 N (goes into its book at the next build). `(56f8e26)`
- Page "Cadres": all the 2025 programmes of the lycée, 80 documents by stream, plus the two official notes and a link to the original Google Drive folder. ✅ verified (73655dc): the title printed in each new file was read. `(73655dc)`
- Page "Sources": where the files come from and where to search. Its data file has notes for AI agents: which site allows robots, file addresses, known mistakes. `(73655dc)`

### Changed
- 1bac programmes: 2025 edition instead of 2021 for Français, Arabe, Histoire-Géographie and Éducation islamique. `(73655dc)`
- Search says where recent exams are when it finds nothing. `(73655dc)`

### Fixed
- Scans with a rotation mark were printed sideways — the builder ignored it. No published book had the problem. `(1056cd1)`
- A stream that shares a book (Anglais, Philosophie) lost its "Examens PDF" chip after a search — the search looked at one stream only. `(73655dc)`

---

## 2026-12-31 — six more books and the 1bac exams
_Merged in PR #16 (`b4aaab2`). Entries moved here from `[Unreleased]`._

### Added
- Six exam books, two versions each: SVT SM A (21 papers), Anglais (36), Philosophie (32), Maths for sciences expérimentales (20), Physique-Chimie SP (38), SVT SP (22). Guides are in the language of the exam. ✅ verified (4e03daf): 0 broken links, QR codes decoded, no blank page. `(9f1a144, 3d59d99, 4e03daf)`
- 1bac: 43 regional exams of Marrakech-Safi, 2014 to 2025, in Français, Arabe, Histoire-Géographie and Éducation islamique, with 35 official keys. ✅ verified (a2beb56): region, year and session read on each paper. `(a2beb56)`
- Maths SM: the 2014 rattrapage, so all 34 sessions since 2010 are there, and official keys for 2014 R, 2018 N, 2019 R and 2024 N. `(3d59d99)`
- Links: the YouTube channel Math & Phys, and Moutamadris for entrance exams. `(6a503ca)`

### Changed
- Physique-Chimie SM: every session now links to a full solution in French by Pr Youssef Ettaaj, on BacGuide. Before, most were in Arabic. `(3d59d99)`
- `tools/poly/build.py` prints in French, English or Arabic (`texts.py`), and an exam can belong to several streams (`sections`). `(9f1a144)`
- "Examens nationaux / régionaux" has a group for the exams shared by all science streams. `(6a503ca)`

### Fixed
- Physique-Chimie SM 2025 and 2026 linked to MonBac corrections that are mostly behind a payment — only the first pages are free, which was missed. They now lead to free ones. Books that still link to MonBac say it is partly paid. `(9f1a144, 3d59d99)`
- Correction links to Google Drive were credited to AlloSchool. `(9f1a144)`

---

## 2026-12-30 — Physique-Chimie SM and sharing
_Merged in PR #15 (`5abd9e8`). Entries moved here from `[Unreleased]`._

### Added
- Physique-Chimie SM exam book, two versions: 38 papers from 2008 to 2026, 28 official answer keys. Every paper has a correction: the official key, a link with QR code to a full solution, or both. ✅ verified (9039739): 0 broken links, 34 QR codes decoded, every paper totals 20 points. `(9039739)`
- Home page: QR code of the site and a "Partager" button (the phone's share menu, or a copied link). ✅ verified (1bac52d) `(1bac52d)`

### Changed
- The guide page of the exam books is about the most points in the time given, not about finishing: three passes, minutes per question, which domain first, how to get partial points. `(9039739)`
- Wider layout with a menu that stays in view on laptops, larger buttons on phones. `(1bac52d)`
- Exam books are lighter: Maths went from 29 to 23 MB and from 43 to 34 MB, because the page instructions were stored uncompressed. `(9039739)`

### Fixed
- The PDF reader asked for a missing image (`loading-icon.gif`, 404) — PDF.js expects it, but it was never added to `lib/pdfjs/`. `(1bac52d)`

---

## 2026-12-30 — corrections open in a new tab
_Merged in PR #14 (`db9b178`). Entries moved here from `[Unreleased]`._

### Added
- PDF reader page `lire.html`, built on PDF.js 6.5 (`lib/pdfjs/`): loads only the pages being read, and a reload comes back to the same page. `(5730143)`

### Fixed
- Opening a correction closed the exam PDF — browsers' own PDF readers open every link in the same tab. "Ouvrir" now uses `lire.html`, where links open in a new tab. ✅ verified (5730143) `(5730143)`

---

## 2026-12-30 — Maths solutions and exams page
_Merged in PR #13 (`2932be4`). Entries moved here from `[Unreleased]`._

### Added
- Maths SM 2015–2020: a sheet per session with a link and QR code to Pr El Fatihi's full solution, because official keys mostly give points and hints. ✅ verified (e1829a5): 18 QR codes decoded. `(e1829a5)`
- `corrige.html?<key>` and `data/solutions.json`: stable addresses for these links, so printed copies survive if the file moves. `(e1829a5)`

### Changed
- The page "Polys" is now "Examens nationaux / régionaux" (`#examens`), grouped by year, a clearer name for students. `#polys` still works. `(e1829a5)`

### Fixed
- Symbol key at the foot of some exam pages did not explain `ò`, `å` and `Û` — ∫, Σ and ⇔ were missing from the list. `(e1829a5)`

---

## 2026-12-30 — card-based site and first exam book
_Merged in PR #9 (`f015283`). Entries moved here from `[Unreleased]`._

### Added
- Section `2bac-sp` (sciences physiques): this stream had no place on the site. `(a5a4a86)`
- 15 official 2025 cadres de référence in `files/2bac/`, SM and SP, BIOF then Arabic: 2bac had none. ✅ verified (a5a4a86): every link opens a PDF, every cover read. `(a5a4a86)`
- Poly builder `tools/poly/`: makes one offline exam book per subject, with sommaire, exam guide and exercises by domain. `(51e0118)`
- `cadre.html?<key>`: stable address for printed QR codes, so paper copies survive a new edition of the cadres. `(51e0118)`
- Poly Maths SM BIOF, 33 papers from 2010 to 2026 in two PDFs, with 24 official answer keys. ✅ verified (ba032b9): all links lead to the page they print. `(ba032b9)`
- Page `#polys` and poly cards, read from `data/polys.json`. `(51e0118)`

### Changed
- Architectural: the site is now stream → subject → files, as cards; it listed file types first, which buried the subject. ✅ verified (51e0118): all files reachable, search, back button, phone width. `(51e0118)`
- Every page has its own address, such as `#2bac-sm/maths`, so a subject can be shared. Old addresses `#1bac`, `#2bac-sm`, `#concours` still work. `(51e0118)`
- Exams are shown as one card per year instead of a table, which was cramped on phones. `(51e0118)`

### Fixed
- Maths files listed as plain "Sujets 2008-2020" were not the original papers — caused by a teacher's rewritten version being labelled from its file name. `(c35c591)`

### Broken
- Several official files of 2013, 2015–2017, 2020 and 2022 print wrong maths symbols (`Î` for ∈, `□` for ℝ) — in the source documents; a key at the foot of the page explains them. `(ba032b9)`

---

## 2026-12-30 — calculator link

### Added
- Casio FX-991ES emulator link in 2bac-sm, under "Conseils et liens". `(d3636b9)`
- Backup download on Internet Archive and the emulator's key (all zeros), in case the main link dies. `(22e0f71, 7746216, 0134bb0)`

---

## 2026-12-27 — concours by school

### Added
- One PrepBac link per school for past entrance exams. `(6e1928d)`

### Changed
- Concours are grouped by school first (Ensam, Médecine, Architecture…): files of different schools were mixed. The school is read from the file or folder name in `organize.js`. `(6e1928d)`

---

## 2026-12-27 — files sorted by subject

### Added
- Search by words that are not in the file name, such as the subject, the kind or the session. `(bd74a47)`
- PrepBac concours link. `(bd74a47)`

### Changed
- Architectural: new `organize.js` gives each file a kind, a subject and a readable title from its name; the site showed raw file and folder names. `(bd74a47)`
- National exams are shown by year and session (normale, rattrapage). `(bd74a47)`
- Updated the DocJamal channel link in `data/supports-lycee-maroc-2023.json`. `(bd74a47)`

---

## 2026-12-27 — Internet Archive library

### Added
- Files of the archive.org zip `supports-lycee-maroc-2023` in 1bac and 2bac-sm, each opened without downloading the whole zip. `(db7d2ac)`
- Section `concours`. `(db7d2ac)`
- `tools/build_catalog.py`: indexes a zip hosted on Internet Archive, because the site cannot list a zip's content itself. `(db7d2ac)`
- Sourat Yassine recitation in 2bac-sm. `(db7d2ac)`

---

## 2026-12-26 — first website

### Added
- Static site with sections `1bac` and `2bac-sm`, files listed live from Internet Archive items named in `config.js`. `(f8d0331)`
- Audio player, and Sourat Yussuf in full and in six parts for 1bac. `(f8d0331)`

---

## 2026-12-26 — Initial commit
- Project started: a repository with a one-line `README.md`, then its description. `(2b754b7, 01a4576)`

---

## Update Protocol (Verbatim)
> **For the AI Assistant:** When asked to "Update CHANGELOG.md":
> 1. Quick mode (default): find the most recent SHA cited in the existing file. Full rebuild (only if I ask, or there's no file): start from the first commit.
> 2. Run `git log` and `git diff --stat` for everything since that SHA.
> 3. Apply the WIP Decoder — derive intent from diffs when commit messages are vague.
> 4. Group consecutive same-intent commits into single entries; split when intent changes.
> 5. Skip noise (lockfiles, formatter passes, typos, no-op commits).
> 6. Detect version bumps in manifests — if found, move the `[Unreleased]` entries into a `## [vX.Y.Z] — YYYY-MM-DD` section and add its link reference at the bottom.
> 7. Append new entries above existing ones. **Never rewrite past entries** except to fix factual errors or repair the Keep a Changelog shape (and note the correction inline).
> 8. Keep every past section, however old. Never trim, archive or delete history.
> 9. Keep every entry under 2 lines. The file itself has no length limit.
> 10. Add ✅ markers only for tagged versions and for changes I confirmed or a check passed. For "rescue", follow Rescue Mode.
> 11. Follow [Keep a Changelog](https://keepachangelog.com/en/): bucket order, ISO dates, link references, `[YANKED]`, deprecations and breaking changes always listed.

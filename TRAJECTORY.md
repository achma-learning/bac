# TRAJECTORY
_Last synced: 2026-12-31 @ ad010c3 · built from: my requests (chat) + GitHub issues #1–#12_

## 🎯 Final Goal
A site where every 2bac student finds the national exams of their stream in one PDF per subject, usable offline, with the official cadre de référence. The exams are read by OCR (French, Arabic, English) to build a study guide per subject. The goal isn't to finish the whole exam: it is to get the highest grade in a limited time of 4 h, 3 h or 2 h, depending on the subject.

**Done when:**
- [ ] Every subject of 1bac (Marrakech-Safi), 2bac SM and sciences expérimentales BIOF has its book, in two versions
- [ ] In the "Sujets + corrigés" version, every paper has its corrigé **inside the PDF**: official if it exists, else written by us. A student never needs a phone, because the phone distracts
- [x] The latest cadres de référence are online for 1bac and 2bac, all streams
- [ ] Every question of these exams exists as checked text, linked to its chapter and points
- [ ] Every subject has a guide that ranks what to study and how to use the exam time

## ✅ To Do
_One task after the other, in this order._

### Now
- [ ] **T027** — Corrigé inside the PDF for every paper. Order: official key, else our own, marked "non officiel". Keep the self-evaluation page with the QR code. Philosophie: official keys only. Complete: Français 1bac, Anglais, Philosophie, Maths SM, SVT SM, SVT SP, Maths sciences expérimentales. Left: Physique-Chimie SM (8 papers), Physique-Chimie SP (15 papers) — "all subject have correction in their pdf" · `(ecff400, #10, chat)`
- [ ] **T024** — 1bac Marrakech-Safi, one book per subject, guide in its language: Français is built; then Arabe, Histoire-Géographie, Éducation islamique · `(56f8e26, #10, chat)`
- [ ] **T002** — Last 2bac SM book: Sciences de l'ingénieur (SM B) · `(#10, #3, chat)`

### Next
- [ ] **T031** — Physique-Chimie: detailed step-by-step corrigés inside the PDF, also for papers that have an official key (it gives only short answers). Write our own; the BacGuide ones belong to Pr Youssef Ettaaj, so copying them needs their permission. Until then they stay linked — "include the correction detailer into file" · `(#10, chat)`
- [ ] **T003** — Sciences expérimentales BIOF, SVT stream: Physique-Chimie and SVT books, and a page for the stream. Papers and programmes are ready · `(#10, chat)`
- [ ] **T004** — OCR the exams in French, Arabic and English — base for the study guides · `(#11, chat)`
- [ ] **T028** — OCR the cadres de référence of 2bac SM, 2bac SP and 1bac sciences: a text version with the weight of each chapter — needed to link questions to chapters · `(#11, chat)`
- [ ] **T005** — High-yield guide per subject, like https://achma-learning.github.io/qe/high-yield.html: rank, merged questions with model answers, traps, quiz. Method in #12. First: Français 1bac · `(#12, chat)`
- [ ] **T026** — Concours: gather the papers of BacGuide and Moutamadris, by school. The links are on the Sources page · `(73655dc, chat)`
- [ ] **T025** — More useful links and YouTube channels, on the Sources page · `(73655dc, chat)`
- [ ] **T006** — Find the missing papers: Marrakech-Safi 2023 and 2026, Philosophie 2026, Anglais and Maths rattrapage 2026 · `(#3, #10)`

### Later
- [ ] **T008** — Replace `(Pc) 2015 N c (bad quality).pdf` with a clean copy — hard to read · start when: Physique-Chimie SM is rebuilt for T027 · `(#3)`
- [ ] **T009** — Decide whether to keep the 2021 cadres of other 1bac streams, now that the 2025 ones are on the site · start when: I say so · `(#4)`

## ✔️ Done (latest 10)
- [x] **T029** — Page "Sources", for students and for AI agents — "add a section source" · `(73655dc, chat)`
- [x] **T030** — Link to the Drive folder of the 2025 cadres, a backup on the site, and the cadres of all other streams · `(73655dc, #4, chat)`
- [x] **T007** — 1bac cadres: 2025 edition. No newer one was found · `(73655dc, #4)`
- [x] **T022** — Physique-Chimie SM BIOF, two versions · `(9039739, #15, #10, chat)`
- [x] **T023** — Home page: QR code, share button, better on laptop and phone · `(1bac52d, #15, chat)`
- [x] **T021** — Corrections open in a new tab, so the current PDF stays open · `(5730143, #14, chat)`
- [x] **T019** — Link Pr El Fatihi's solutions for Maths SM 2015–2020 · `(e1829a5, #13, chat)`
- [x] **T020** — Rename "Polys" to "Examens nationaux / régionaux", grouped by year · `(e1829a5, #13, chat)`
- [x] **T001** — Poly of Maths SM BIOF, two versions, 33 papers and 24 official answer keys · `(f015283, #9, #10, chat)`
- [x] **T010** — Easier site with card views — "website look too brute" · `(51e0118, chat)`

## ❌ Won't Do
_Nothing rejected so far._

## ❓ Questions for me
- "There is a slight bug in the PDF": which book and page, and what do you see?
- Moutamadris refuses robots. Can you download by hand the official keys of Physique-Chimie, sciences physiques, 2008 to 2013, from https://moutamadris.ma/examens-2bac/ and send them here?
- PR #8 adds a calculator link that overlaps with the emulator note already on `main`: merge it or close it? `(#8)`
- First high-yield guide: Français 1bac (suggested) or Maths SM? `(#12)`

---

## Update Protocol (Verbatim)
> **For the AI Assistant:** when asked to "Update TRAJECTORY.md":
> 1. Re-run Phase 0: the existing file, this conversation, all GitHub issues, CHANGELOG, git log since the last sync, TODO comments.
> 2. New requests or issues → new items with the next free ID (`T` + number). IDs never change and are never reused.
> 3. Finished items → tick them and move them to **Done** with the commit or PR. Keep only the latest 10 there; older ones are already in CHANGELOG.
> 4. An issue closed as not planned, or an item I rejected → move it to **Won't Do** with the reason.
> 5. Re-order **Next** by value to me ÷ effort, and say in one line what moved and why.
> 6. Rewrite the **Final Goal** only if my requests changed the direction. Then say what changed.
> 7. Refresh the `_Last synced_` line.

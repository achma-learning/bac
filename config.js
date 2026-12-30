// Internet Archive items shown on the site.
// The identifier is the last part of the item's address:
//   https://archive.org/details/my-item  ->  "my-item"
// A section can list several items. Files are read live from Internet Archive,
// and organize.js sorts them into lessons and exams, by module.
// "files" lists files stored in this repository, as files/<section>/<folder>/<name>.
// "zips" lists folders of a zip hosted on Internet Archive. Its index in data/ is made
// by tools/build_catalog.py. "skip" hides files already stored in this repository.
// "bySchool" groups a section by school first.
// "notes" adds short texts under "Conseils et liens"; web addresses in them become links.
window.BAC_SECTIONS = {
  "1bac": {
    items: [],
    zips: [{ catalog: "data/supports-lycee-maroc-2023.json", folder: "Supports lycée/Support 1BAC Sc", skip: ["سورة يوسف"] }],
    files: [
      { path: "files/1bac/Education islamique/12 - sourat yussuf full [1-111].m4a", size: 11152550 },
      { path: "files/1bac/Education islamique/12 - sourat yussuf part 1 [1-21].m4a", size: 1853197 },
      { path: "files/1bac/Education islamique/12 - sourat yussuf part 2 [22-42].m4a", size: 2567156 },
      { path: "files/1bac/Education islamique/12 - sourat yussuf part 3 [43-57].m4a", size: 1532278 },
      { path: "files/1bac/Education islamique/12 - sourat yussuf part 4 [58-76].m4a", size: 2011864 },
      { path: "files/1bac/Education islamique/12 - sourat yussuf part 5 [77-93].m4a", size: 1645740 },
      { path: "files/1bac/Education islamique/12 - sourat yussuf part 6 [94-111].m4a", size: 1786975 },
    ],
  },
  "2bac-sm": {
    items: [],
    zips: [{ catalog: "data/supports-lycee-maroc-2023.json", folder: "Supports lycée/Support 2BAC SM", skip: ["سورة يس"] }],
    files: [
      { path: "files/2bac-sm/Education islamique/36 - sourat yassine full [1-83].mp3", size: 2604476 },
      { path: "files/2bac/Cadres de référence 2025/Cadre 2025 - Maths - SM - BIOF.pdf", size: 700368 },
      { path: "files/2bac/Cadres de référence 2025/Cadre 2025 - Maths - SM - arabe.pdf", size: 579488 },
      { path: "files/2bac/Cadres de référence 2025/Cadre 2025 - Physique-Chimie - SM - BIOF.pdf", size: 3741769 },
      { path: "files/2bac/Cadres de référence 2025/Cadre 2025 - Physique-Chimie - SM - arabe.pdf", size: 2977391 },
      { path: "files/2bac/Cadres de référence 2025/Cadre 2025 - SVT - SM A - BIOF.pdf", size: 1138421 },
      { path: "files/2bac/Cadres de référence 2025/Cadre 2025 - SVT - SM A - arabe.pdf", size: 1030599 },
      { path: "files/2bac/Cadres de référence 2025/Cadre 2025 - Sciences de l'ingénieur - SM B - arabe.pdf", size: 426308 },
      { path: "files/2bac/Cadres de référence 2025/Cadre 2025 - Philosophie - toutes filières.pdf", size: 745045 },
      { path: "files/2bac/Cadres de référence 2025/Cadre 2025 - Anglais - toutes filières.pdf", size: 1213975 },
    ],
    hint: "N = session normale, R = session de rattrapage.",
    notes: [
      { school: "Outils", title: "Emulateur Casio FX-991ES", text: "Téléchargement principal: https://github.com/kishyassin/casio-fx-991es-emulator/archive/refs/heads/main.zip\nBackup: https://archive.org/download/fx_ES_PLUS_Emulator_Subscription_for_fx_991ES_PLUS_C_2nd_edition_Ver.5.00_a/casio-fx-991es-emulator-main.zip\nkey = 00000000000000000000000000000000" },
    ],
  },
  "2bac-sp": {
    items: [],
    files: [
      { path: "files/2bac/Cadres de référence 2025/Cadre 2025 - Maths - Sciences expérimentales - BIOF.pdf", size: 574001 },
      { path: "files/2bac/Cadres de référence 2025/Cadre 2025 - Maths - Sciences expérimentales - arabe.pdf", size: 492752 },
      { path: "files/2bac/Cadres de référence 2025/Cadre 2025 - Physique-Chimie - SP - BIOF.pdf", size: 3654746 },
      { path: "files/2bac/Cadres de référence 2025/Cadre 2025 - Physique-Chimie - SP - arabe.pdf", size: 3022470 },
      { path: "files/2bac/Cadres de référence 2025/Cadre 2025 - SVT - SP - BIOF.pdf", size: 2538007 },
      { path: "files/2bac/Cadres de référence 2025/Cadre 2025 - SVT - SP - arabe.pdf", size: 1716155 },
      { path: "files/2bac/Cadres de référence 2025/Cadre 2025 - Philosophie - toutes filières.pdf", size: 745045 },
      { path: "files/2bac/Cadres de référence 2025/Cadre 2025 - Anglais - toutes filières.pdf", size: 1213975 },
    ],
  },
  "concours": {
    bySchool: true,
    items: [],
    zips: [{ catalog: "data/supports-lycee-maroc-2023.json", folder: "Supports lycée/Concours" }],
    notes: [
      { school: "Plusieurs écoles", title: "PrepBac : sommaire des concours", text: "https://prepbaccom.wordpress.com/concours/" },
      // One PrepBac page per school: [school, page number]
      ...[
        ["Médecine", 2], ["Architecture (ENA)", 3], ["Médecine dentaire", 4], ["Pharmacie", 5],
        ["Agronomie (APESA)", 6], ["Agriculture de Meknès (ENAM)", 7], ["ISCAE", 8], ["ISIC", 9],
        ["ISSS", 10], ["INAS", 11], ["ISITT", 12], ["ISPITS", 13], ["ISEM", 14], ["ISPM", 15],
        ["ISMAC", 16], ["IFCS", 17], ["ISTP", 18],
      ].map(([school, page]) => ({
        school,
        title: "Anciens concours sur PrepBac",
        text: `https://prepbaccom.wordpress.com/concours/${page}/`,
      })),
    ],
  },
};

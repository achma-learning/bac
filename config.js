// Internet Archive items shown on the site.
// The identifier is the last part of the item's address:
//   https://archive.org/details/my-item  ->  "my-item"
// A section can list several items. Files are read live from Internet Archive,
// and organize.js sorts them into lessons and exams, by module.
// "files" lists files stored in this repository, as files/<section>/<folder>/<name>.
// "zips" lists folders of a zip hosted on Internet Archive. Its index in data/ is made
// by tools/build_catalog.py. "skip" hides files already stored in this repository.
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
    ],
    hint: "N = session normale, R = session de rattrapage.",
  },
  "concours": {
    items: [],
    zips: [{ catalog: "data/supports-lycee-maroc-2023.json", folder: "Supports lycée/Concours" }],
    notes: [
      {
        title: "PrepBac : sommaire des concours",
        text: "Médecine, médecine dentaire, pharmacie, architecture, APESA, ENAM, ISCAE, ISPITS et autres : https://prepbaccom.wordpress.com/concours/",
      },
    ],
  },
};

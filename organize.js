"use strict";
// Decides where each file goes: kind (cours, examen, cadre, note), module, title,
// and for exams the year and session. school() gives the school of a concours file. Unknown files are guessed from their name and folder.
(() => {
  const PC = "Physique-Chimie", EI = "Éducation islamique", ALL = "Tous les modules", OTHER = "Autres";
  const MODULES = ["Maths", PC, "SVT", "Sciences de l'ingénieur", "Anglais", "Français", "Arabe", "Histoire-Géographie", "Philosophie", EI, ALL, "Autres filières", OTHER];

  // [name pattern, kind, module, title]. Order here is the order on the page.
  const KNOWN = [
    // 2bac: lessons
    [/^limites et continuité/i, "cours", "Maths", "Limites et continuité"],
    [/^Dérivation et fonctions/i, "cours", "Maths", "Dérivation et étude de fonctions"],
    [/^Suites numériques/i, "cours", "Maths", "Suites numériques"],
    [/^Fonctions logarithmes/i, "cours", "Maths", "Fonctions logarithmes"],
    [/^Intégration/i, "cours", "Maths", "Intégration"],
    [/^Trigonométrie - /i, "cours", "Maths", "Trigonométrie"],
    [/^Résumé Maths 2 BAC SM/i, "cours", "Maths", "Résumé de tout le cours (Pr Karza)"],
    [/^Résumer maths excellence/i, "cours", "Maths", "Résumé de tout le cours (Pr El Fatihi)"],
    [/^Résumer PC - BABA/i, "cours", PC, "Résumé de tout le cours (Baba El Houssine)"],
    [/^resumes-de-cours-physique/i, "cours", PC, "Résumé de tout le cours (Pr Karim)"],
    [/bridge_final/i, "cours", "Anglais", "Bridge : livre de cours et d'exercices"],
    [/^الوضع البشري/, "cours", "Philosophie", "الوضع البشري"],
    [/^المعرفة/, "cours", "Philosophie", "المعرفة"],
    [/^السياسة/, "cours", "Philosophie", "السياسة"],
    [/^المنهجيات/, "cours", "Philosophie", "المنهجية: جميع المنهجيات"],
    [/^النص philo/, "cours", "Philosophie", "المنهجية: النص"],
    [/^القولة philo/, "cours", "Philosophie", "المنهجية: القولة"],
    [/^السؤال philo/, "cours", "Philosophie", "المنهجية: السؤال"],
    [/^ملخصات الفلسفة/, "cours", "Philosophie", "ملخصات الفلسفة"],
    [/^الفلسفة علوم/, "cours", "Philosophie", "الفلسفة، الحجاجي (شامل)"],
    [/^نشرة صدى الحكمة/, "cours", "Philosophie", "صدى الحكمة: تمارين ونماذج في الإنشاء الفلسفي (شامل)"],
    [/^BLUE-OCEAN/i, "cours", OTHER, "Blue Ocean Strategy (résumé de livre, hors programme)"],
    // Concours: lessons
    [/^techniques_ensam/i, "cours", "Maths", "Techniques de calcul"],
    [/^trigonometrie-circulaire/i, "cours", "Maths", "Trigonométrie circulaire"],
    [/^derivees-usuelles/i, "cours", "Maths", "Dérivées usuelles"],
    [/^primitives-usuelles/i, "cours", "Maths", "Primitives usuelles"],
    [/^developpements-limites/i, "cours", "Maths", "Développements limités"],
    [/^equivalents-usuels/i, "cours", "Maths", "Équivalents usuels"],
    [/^valeurs-numeriques/i, "cours", "Maths", "Valeurs numériques usuelles"],
    [/^rochdi formule/i, "cours", "Maths", "Formules utiles pour les concours (Rochdi)"],
    [/^astuces-concours/i, "cours", "Maths", "Astuces pour les concours (Pr Atmani)"],
    [/^Livre_Astuces/i, "cours", "Maths", "Livre d'astuces pour les concours 2023"],
    // Exam collections
    [/^Maths nationnal/i, "examen", "Maths", "Sujets 2008-2020 (N + R), réécrits par Pr El Fatihi"],
    [/^math natio 2015/i, "examen", "Maths", "Sujets 2015-2020 (N + R), réécrits par Pr El Fatihi"],
    [/^correctione exam maths/i, "examen", "Maths", "Corrigés des examens depuis 2015 (Pr El Fatihi)"],
    [/^Examens 2 Bac MATHS/i, "examen", "Maths", "Livre d'examens : nationaux, blancs et corrigés (Pr El Fatihi)"],
    [/^كتاب الامتحانات/, "examen", "Maths", "Livre d'examens (Pr El Fatihi), deuxième exemplaire"],
    [/^PC nationaux/i, "examen", PC, "Tous les sujets 2008-2021 (N + R)"],
    [/^Nationals svt/i, "examen", "SVT", "Recueil 2016-2021"],
    [/^ENGLISH National/i, "examen", "Anglais", "Recueil des examens nationaux"],
    [/^Philo - Nationals/i, "examen", "Philosophie", "Sujets et corrigés 2009-2020 (sans 2016, 2018 R et 2019)"],
    [/^ensam 2012,2014/i, "examen", PC, "Sujets 2012 et 2014"],
    [/^livres_concours_ensam/i, "examen", ALL, "Livre des concours Ensam 2011-2018 (Ensam Events)"],
    [/^livre-des-concours/i, "examen", ALL, "Livre des concours d'accès à l'Ensam (Ensam Events)"],
    [/^concours d'accès à l'ENSAM/i, "examen", ALL, "Concours d'accès à l'Ensam"],
    // 1bac: cadres de référence 2021
    [/^CDR .* FRANCAIS/i, "cadre", "Français", "Français, toutes options (2021)"],
    [/^CDR .* ARABE Op SC/i, "cadre", "Arabe", "Arabe, options sciences et technique (2021)"],
    [/^CDR .* HG SC EXP/i, "cadre", "Histoire-Géographie", "Histoire-Géographie, sciences, éco et charia (2021)"],
    [/^CDR .* INSTRUCTION ISLAMIQUE/i, "cadre", EI, "Éducation islamique, toutes options (2021)"],
    [/^CDR .* HG ORIGINEL ARABE/i, "cadre", "Autres filières", "Histoire-Géographie, arabe originel (2021)"],
    [/^CDR .* LOGHA CHARIA/i, "cadre", "Autres filières", "Langue arabe, charia (2021)"],
    [/^CDR .* MATH LETTRE/i, "cadre", "Autres filières", "Maths, lettres et arabe originel (2021)"],
    [/^CDR .* MATH ARTS APPLIQUES/i, "cadre", "Autres filières", "Maths, arts appliqués"],
    [/^CDR .* PRO LANGUE/i, "cadre", "Autres filières", "Langue et culture arabes, bac pro (2021)"],
    [/^CDR .* MATH ART CULINAIRE/i, "cadre", "Autres filières", "Maths, bac pro art culinaire (2021)"],
    [/^CDR .* MATH STYLISME/i, "cadre", "Autres filières", "Maths, bac pro stylisme (2021)"],
    // Text notes. With a module, a note joins that module's lessons.
    [/^Good support\.txt/i, "note", "Philosophie", "Vidéos conseillées"],
    [/^Source\.txt/i, "note", "Maths", "Site du Pr Badr Eddine El Fatihi"],
    [/^Advice\.txt/i, "note", "", "Conseils"],
    [/^entrainemnt exercice\.txt/i, "note", "", "Livres d'exercices conseillés"],
    [/^Pour nationaux\.txt/i, "note", "", "Pour préparer les nationaux"],
    [/^Voire cadre/i, "note", "", "Important : voir le cadre de référence"],
    [/^some link\.txt/i, "note", "", "Ensam : liens utiles"],
    [/^Medecine\.txt/i, "note", "", "Médecine : liens utiles"],
  ];

  const GUESS = [
    [/\b(ang|anglais|english)\b/i, "Anglais"], [/\b(pc|physique|chimie)\b/i, PC], [/\bsvt\b/i, "SVT"],
    [/\bmaths?\b|رياضيات/i, "Maths"], [/philo|فلسفة/i, "Philosophie"], [/fran[cç]ais/i, "Français"],
    [/islami|sourat|سورة/i, EI], [/\barabe\b/i, "Arabe"], [/histoire|\bhg\b/i, "Histoire-Géographie"],
  ];
  const guess = (text) => (GUESS.find(([re]) => re.test(text)) || [])[1];
  const bare = (name) => name.replace(/\.[a-z0-9]{2,4}$/i, "");

  // Schools, in page order. The first pattern found in the file name, then in its folder, wins.
  const SCHOOLS = [
    ["Ensam", /\bensam\b/i],
    ["Ensa", /\bensa\b/i],
    ["Médecine", /m[ée]decine(?! dentaire)/i],
    ["Médecine dentaire", /dentaire|\bfmd\b/i],
    ["Pharmacie", /pharmacie/i],
    ["Architecture (ENA)", /architecture|\bena\b/i],
    ["ISCAE", /\biscae\b/i],
    ["Agronomie (APESA)", /\bapesa\b/i],
    ["Agriculture de Meknès (ENAM)", /\benam\b/i],
    ["ISPITS", /\bispits\b/i],
    ["ISSS", /\bisss\b/i],
    ["IFCS", /\bifcs\b/i],
    ["ISIC", /\bisic\b/i],
    ["ISEM", /\bisem\b/i],
    ["ISPM", /\bispm\b/i],
    ["ISITT", /\bisitt\b/i],
    ["ISMAC", /\bismac\b/i],
    ["INAS", /\binas\b/i],
    ["ISTP", /\bistp\b/i],
  ];
  const SEVERAL = "Plusieurs écoles";
  // Books written for several schools, whatever folder they are in.
  const SHARED = /^(astuces-concours|rochdi formule)/i;
  function school({ name, folder }) {
    if (SHARED.test(name)) return SEVERAL;
    const text = [name, folder].map((t) => t.replace(/[_-]/g, " "));
    for (const t of text) {
      const found = SCHOOLS.find(([, re]) => re.test(t));
      if (found) return found[0];
    }
    return SEVERAL;
  }

  function details(text) {
    const v = /\bv(\d)\b/i.exec(text);
    const extra = [/\bar\b/i.test(text) && "arabe", v && `version ${v[1]}`, /bad quality/i.test(text) && "qualité moyenne"].filter(Boolean);
    return extra.length ? ` (${extra.join(", ")})` : "";
  }

  function organize({ name, folder }) {
    const i = KNOWN.findIndex(([re]) => re.test(name));
    if (i >= 0) return { kind: KNOWN[i][1], module: KNOWN[i][2], title: KNOWN[i][3], order: i };

    // National exams, like "(ANG) 2015 N c.pdf"
    let m = /^\((ANG|PC|SVT)\) (\d{4}) ([NR])\b(.*)\.pdf$/i.exec(name);
    if (m) {
      const official = /عناصر/.test(folder);
      const title = /d[ée]tails/i.test(m[4]) ? "Corrigé détaillé" : / c\b/.test(m[4]) ? (official ? "Éléments de réponse" : "Corrigé") : "Sujet";
      return { kind: "examen", module: guess(m[1]), year: Number(m[2]), session: m[3].toUpperCase(), title: title + details(m[4]),
        order: ["Sujet", "Éléments de réponse", "Corrigé"].findIndex((t) => title.startsWith(t)) };
    }
    // Entrance exams, like "ENSAM 2018 - pc v2.pdf"
    m = /^ENSAM (\d{4}) - (?:epreuve )?(maths|pc)(.*)\.pdf$/i.exec(name);
    if (m) return { kind: "examen", module: guess(m[2]), year: Number(m[1]), session: "", title: `Sujet Ensam${details(m[3])}`, order: 0 };

    // Regional exams of the first year, like "Régional 2025 N - Français - sujet.pdf"
    m = /^Régional (\d{4}) ([NR]) - (.+) - (sujet|corrigé|corrigé non officiel)\.pdf$/i.exec(name);
    if (m) {
      const key = /corrigé/i.test(m[4]);
      return { kind: "examen", module: m[3], year: Number(m[1]), session: m[2].toUpperCase(), title: /non officiel/i.test(m[4]) ? "Corrigé (non officiel)" : key ? "Éléments de réponse" : "Sujet", order: key ? 1 : 0 };
    }
    // Cadres de référence, like "Cadre 2025 - Maths - SM - BIOF.pdf". BIOF comes first.
    m = /^Cadre (\d{4}) - (.+?) - (.+?)(?: - (BIOF|arabe))?\.pdf$/i.exec(name);
    if (m) {
      const option = { BIOF: "option française (BIOF)", arabe: "option arabe" }[m[4]];
      return { kind: "cadre", module: MODULES.includes(m[2]) ? m[2] : guess(m[2]) || OTHER, order: m[4] === "arabe" ? 1 : 0,
        title: `Cadre de référence ${m[1]}, ${m[3]}${option ? `, ${option}` : ""}` };
    }
    // Recitations, like "12 - sourat yussuf part 1 [1-21].m4a"
    m = /^\d+ - sourat (\S+) (?:full|part (\d+)) \[(\d+)-(\d+)\]/i.exec(name);
    if (m) {
      const sourat = m[1][0].toUpperCase() + m[1].slice(1);
      return { kind: "cours", module: EI, order: Number(m[2] || 0),
        title: `Sourat ${sourat}, ${m[2] ? `partie ${m[2]}` : "complète"} (ayat ${m[3]} à ${m[4]})` };
    }
    const where = `${folder} ${name}`;
    const kind = /\.txt$/i.test(name) ? "note" : /cadre|\bcdr\b/i.test(where) ? "cadre"
      : /examen|nationa|concours|rattrapage|sujet/i.test(where) ? "examen" : "cours";
    return { kind, module: guess(name) || guess(folder) || (kind === "note" ? "" : OTHER), title: bare(name), order: 1000 };
  }
  globalThis.BAC_ORGANIZE = { organize, school, MODULES, SCHOOLS: [...SCHOOLS.map(([s]) => s), SEVERAL] };
})();

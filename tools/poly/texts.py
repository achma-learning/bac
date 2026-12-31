"""The words build.py prints on the pages it adds, in the language of each exam."""

FR = dict(
    dir="ltr", N="Normale", R="Rattrapage", point="pt", points="pts", decimal=",", colon=" : ",
    sommaire="Sommaire", guide="Guide", guide_title="Guide de l’épreuve", by_domain="Par domaine", domains_title="Exercices par domaine",
    sujet="Sujet", corrige="Corrigé", official="Éléments de réponse", official_pages="Éléments de réponse officiels", full="Solution détaillée", online="Corrigé en ligne",
    level="2e année du baccalauréat", exam="Examen national unifié", kicker_all="SUJETS ET CORRIGÉS", kicker="RECUEIL DES SUJETS",
    count="{n} sujets officiels, de {a} à {b} · {p} pages", normale="Session normale", rattrapage="Session de rattrapage",
    inside_all="Après chaque sujet : les éléments de réponse officiels ({n} sessions) et, si une solution de professeur existe en ligne, une fiche avec son lien et son QR code.",
    inside_all_no_key="Après chaque sujet : une fiche avec le lien et le QR code d’un corrigé en ligne, s’il existe.",
    inside="Cette version contient les sujets seuls, pour travailler dans les conditions de l’examen. Les corrigés s’ouvrent en ligne.",
    legend="<b>Bouton plein :</b> ouvre une page de ce PDF, sans connexion ; le nombre est la page. <b>Bouton en pointillés ↗ :</b> ouvre un site externe (corrigés de professeurs). Chaque page a un bouton « Sommaire ». {inside}<br>Sujets et éléments de réponse : Centre national des examens, documents d’origine. Copies : {source}. Recueil d’étude gratuit, sans lien avec le ministère.",
    most_points="Le plus de points possible", passes="Trois passages sur le sujet", where="Où sont les points, et par où commencer", th_domain="Domaine et chapitres", th_weight="Cadre", th_points="Points", th_why="Pourquoi à ce rang",
    recurring="Ce qui revient dans les sujets", stuck="Bloqué ? Prenez quand même des points", scan="Scannez ou cliquez.",
    exercise="Exercice", included="inclus", ex="ex.", page="p.", older="{a} à {b}",
    domains_note="Case à cocher : exercice travaillé.{included} N : normale, R : rattrapage. Le nombre de chaque bouton est la page.", included_note=" « Inclus » : points comptés avec {x}.",
    domain="Domaine", my_points="Mes points", total="Total", no_answer="Pas de corrigé trouvé", no_answer2="pour cette session.", other=" Autre corrigé : {link}.", joined=" et ",
    mistakes="Mes erreurs à retravailler",
    mistakes_note="Le corrigé est l’œuvre de ses auteurs et reste sur leur site : ce n’est pas un corrigé officiel du ministère. Notez d’abord vos points question par question, puis cherchez pourquoi chaque point manque : résultat oublié, calcul ou rédaction.",
    pdf_all="Sujets et corrigés", pdf="Sujets", subject="Examens nationaux du baccalauréat marocain")

EN = dict(
    dir="ltr", N="Normale", R="Rattrapage", point="pt", points="pts", decimal=".", colon=": ",
    sommaire="Contents", guide="Guide", guide_title="Exam guide", by_domain="By topic", domains_title="Exams by topic",
    sujet="Paper", corrige="Answers", official="Answer key", official_pages="Official answer key", full="Full solution", online="Answers online",
    level="2nd year of the baccalaureate", exam="National exam", kicker_all="PAPERS AND ANSWERS", kicker="EXAM PAPERS",
    count="{n} official papers, {a} to {b} · {p} pages", normale="Session normale", rattrapage="Session de rattrapage",
    inside_all="After each paper: the official answer key ({n} sessions), or a sheet with the link and QR code of answers found online.",
    inside_all_no_key="After each paper: a sheet with the link and QR code of answers found online, if there are any.",
    inside="This version has the papers only, to practise in exam conditions. The answers open online.",
    legend="<b>Solid button:</b> opens a page of this PDF, offline; the number is the page. <b>Dashed button ↗:</b> opens a website (teachers’ answers). Every page has a “Contents” button. {inside}<br>Papers and answer keys: Centre national des examens, original documents. Copies: {source}. Free study book, not linked to the ministry.",
    most_points="As many points as possible", passes="Go through the paper three times", where="Where the points are, and where to start", th_domain="Part of the exam", th_weight="Weight", th_points="Points", th_why="Why in this order",
    recurring="What keeps coming back", stuck="Stuck? Take points anyway", scan="Scan or click.",
    exercise="Exercise", included="included", ex="ex.", page="p.", older="{a} to {b}",
    domains_note="Tick a box when you have done it.{included} N: normale (June), R: rattrapage (July). The number on each button is the page.", included_note=" “Included”: points counted with {x}.",
    domain="Part", my_points="My points", total="Total", no_answer="No answers found", no_answer2="for this session.", other=" Other answers: {link}.", joined=" and ",
    mistakes="My mistakes to work on",
    mistakes_note="These answers belong to their authors and stay on their website: they are not an official answer key. First mark your own paper question by question, then find out why each point is missing: vocabulary, grammar, or a question you misread.",
    pdf_all="Papers and answers", pdf="Papers", subject="Moroccan baccalaureate, national exams")

AR = dict(
    dir="rtl", N="العادية", R="الاستدراكية", point="ن", points="ن", decimal=",", colon=": ",
    sommaire="الفهرس", guide="الدليل", guide_title="دليل الامتحان", by_domain="حسب المفهوم", domains_title="المواضيع حسب المفهوم",
    sujet="الموضوع", corrige="التصحيح", official="عناصر الإجابة", official_pages="عناصر الإجابة الرسمية", full="تصحيح مفصل", online="تصحيح على الأنترنت",
    level="السنة الثانية من سلك البكالوريا", exam="الامتحان الوطني الموحد", kicker_all="المواضيع مع التصحيح", kicker="مواضيع الامتحانات",
    count="{n} موضوعا رسميا، من {a} إلى {b} · {p} صفحة", normale="الدورة العادية", rattrapage="الدورة الاستدراكية",
    inside_all="بعد كل موضوع: عناصر الإجابة الرسمية ({n} دورة)، أو ورقة فيها رابط ورمز QR لتصحيح على الأنترنت.",
    inside_all_no_key="بعد كل موضوع: ورقة فيها رابط ورمز QR لتصحيح على الأنترنت، إن وجد.",
    inside="هذه النسخة تضم المواضيع فقط، للتدرب في ظروف الامتحان. التصحيح يفتح على الأنترنت.",
    legend="<b>زر بخط متصل:</b> يفتح صفحة من هذا الملف دون أنترنت، والعدد هو رقم الصفحة. <b>زر بخط متقطع ↗:</b> يفتح موقعا خارجيا (تصحيح أساتذة). في كل صفحة زر «الفهرس». {inside}<br>المواضيع وعناصر الإجابة: المركز الوطني للامتحانات، وثائق أصلية. مصدر النسخ: {source}. كتاب مجاني للمراجعة، لا علاقة له بالوزارة.",
    most_points="أكبر عدد ممكن من النقط", passes="ثلاث مراحل في ورقتك", where="أين توجد النقط، وبماذا تبدأ", th_domain="الجزء", th_weight="الوزن", th_points="النقط", th_why="لماذا هذا الترتيب",
    recurring="ما يتكرر في المواضيع", stuck="توقفت؟ خذ النقط رغم ذلك", scan="امسح الرمز أو اضغط.",
    exercise="تمرين", included="ضمن", ex="", page="ص", older="من {a} إلى {b}",
    domains_note="ضع علامة في الخانة بعد إنجاز الموضوع.{included} العدد في كل زر هو رقم الصفحة.", included_note="",
    domain="المفهوم", my_points="نقطتي", total="المجموع", no_answer="لم نجد تصحيحا", no_answer2="لهذه الدورة.", other=" تصحيح آخر: {link}.", joined=" و",
    mistakes="أخطائي التي سأعمل عليها",
    mistakes_note="هذا التصحيح ملك لأصحابه ويبقى في موقعهم، وليس تصحيحا رسميا من الوزارة. قيّم موضوعك أولا جزءا بجزء، ثم ابحث عن سبب كل نقطة ضائعة: الفهم، أو التحليل، أو المناقشة، أو اللغة.",
    pdf_all="المواضيع مع التصحيح", pdf="المواضيع", subject="الامتحانات الوطنية للبكالوريا المغربية")

TEXTS = {"fr": FR, "en": EN, "ar": AR}

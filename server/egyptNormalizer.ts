/**
 * Egyptian Arabic dialect, spelling, and archaeological typo normalizer
 * plus query intent trait detector for Athary AI.
 */

const TYPO_REPLACEMENTS: Array<[RegExp, string]> = [
  [/خوفوا/g, "خوفو"],
  [/رعمسيس|رامسيس|رمسس/g, "رمسيس"],
  [/توت عنج|توت عنغ|توتانخ|توتعنخ/g, "توت عنخ"],
  [/حتشبصوت|حتشبوت|حتشبسوط/g, "حتشبسوت"],
  [/كليوبطرا|كليوباتر|كيلوباترا/g, "كليوباترا"],
  [/اخناتوون|إخناتوون|اخنتون/g, "اخناتون"],
  [/نفر تيتي|نفرتيتى/g, "نفرتيتي"],
  [/ابو هول|ابوالهول|ابو الهول/g, "ابو الهول"],
  [/الكرنغ|كرنك/g, "كرنك"],
  [/الاقصر|الأقصر|لقصر/g, "اقصر"],
  [/سقاره|سقاراه/g, "سقاره"],
  [/دهشوره/g, "دهشور"],
  [/جيزه|الجيزه/g, "جيزه"],
  [/هيرغليفي|هيرغليفيه|هيروغلوفي|هيروغلوفيه|هيروجليفي/g, "هيروغليفي"],
  [/ديموطيقى|ديموتيكي|ديموتيقى/g, "ديموطيقي"],
  [/قبطى/g, "قبطي"],
  [/مملوكى/g, "مملوكي"],
  [/فاطمى/g, "فاطمي"],
  [/ايوبى/g, "ايوبي"],
  [/عثمانى/g, "عثماني"],
  [/بطلمى/g, "بطلمي"],
  [/فرعونى|فرعونيين|فراعنه/g, "فرعوني"],
  [/الازهر|الأزهر/g, "ازهر"],
  [/القاهره|قاهره/g, "قاهره"],
  [/اسكندريه|الاسكندريه|الإسكندرية/g, "اسكندريه"],
  [/منقرع|منكاورع|منكورع/g, "منقرع"],
  [/خفره|خفرع/g, "خفرع"],
  [/زوسير|دجوسر/g, "زوسر"],
  [/تحوتمس|تحتموس/g, "تحتمس"],
  [/امنحتب|أمنحتب|امنحوتب/g, "امنحتب"],
  [/امنمحات|أمنمحات/g, "امنمحات"],
  [/سيتى/g, "سيتي"],
  [/حورمحب|حور محب/g, "حورمحب"],
  [/نفرتارى/g, "نفرتاري"],
  [/ايزيس|إيزيس/g, "ايزيس"],
  [/اوزيريس|أوزيريس|اوزوريس/g, "اوزيريس"],
  [/انوبيس|أنوبيس/g, "انوبيس"],
  [/امون|آمون/g, "امون"],
  [/محمد على|محمدعلي/g, "محمد علي"],
  [/عبد الناصر|عبدالناصر/g, "عبد الناصر"],
  [/السد العالى/g, "السد العالي"],
  [/صلاح الدين الايوبى/g, "صلاح الدين"],
  [/السلطان حسن|سلطان حسن/g, "سلطان حسن"],
  [/قايتباى/g, "قايتباي"],
  [/بيبرص/g, "بيبرس"],
  [/قطز/g, "قطز"],
  [/الاهرام|الأهرام|اهرامات|الأهرامات/g, "اهرام"],
  [/\bcheops\b/gi, "khufu"],
  [/\bchephren\b/gi, "khafre"],
  [/\bmycerinus\b/gi, "menkaure"],
  [/\bramses\b/gi, "ramesses"],
  [/\btutankhamen\b/gi, "tutankhamun"],
  [/\btuthmosis\b/gi, "thutmose"],
  [/\bamenophis\b/gi, "amenhotep"],
  [/\bmykerinos\b/gi, "menkaure"],
  [/\bsakkara\b/gi, "saqqara"],
  [/\bfayum\b/gi, "faiyum"],
  [/\bfayoum\b/gi, "faiyum"],
  [/\bhieroglyphic\b/gi, "hieroglyphs"],
  [/\bpharoah\b/gi, "pharaoh"],
  [/\bcleopatria\b/gi, "cleopatra"],
  [/\bneferteti\b/gi, "nefertiti"],
  [/\bmameluk\b/gi, "mamluk"],
  [/\bmohammed ali\b/gi, "muhammad ali"],
  [/\bmehmet ali\b/gi, "muhammad ali"],
];

const ARABIC_STOPWORDS = new Set([
  "من", "في", "على", "إلى", "الى", "عن", "مع", "هو", "هي", "هم", "هذا", "هذه",
  "ذلك", "تلك", "كان", "كانت", "اللي", "الي", "ده", "دي", "دول", "ايه", "إيه",
  "ازاي", "إزاي", "ليه", "فين", "امتى", "إمتى", "مين", "عايز", "عاوز", "اعرف",
  "احكيلي", "قولي", "كلمني", "اشرحلي", "اشرح", "لخصلي", "لخص", "هات", "ممكن",
  "لو", "سمحت", "يا", "أثري", "اثري", "الفرق", "بين", "قارن", "ما", "ماذا",
  "كيف", "لماذا", "متى", "أين", "اين", "هل", "عنها", "عنه", "فيها", "فيه",
  "كل", "بعض", "اكتر", "أكتر", "اكثر", "أكثر", "جدا", "يعني", "بتاع", "بتاعه",
  "ولا", "او", "أو", "ثم", "حتى", "منذ", "قبل", "بعد", "عند", "غير", "فوق",
  "تحت", "حول", "ضد", "نحو", "كما", "لكن", "لأن", "لان", "ان", "أن", "إن",
]);

const ENGLISH_STOPWORDS = new Set([
  "the", "and", "for", "with", "about", "from", "that", "this", "what", "who",
  "when", "where", "why", "how", "tell", "me", "explain", "compare", "between",
  "difference", "versus", "vs", "give", "show", "please", "can", "you", "does",
  "did", "was", "were", "are", "is", "into", "over", "more", "some", "most",
  "very", "just", "like", "know", "want", "find", "book", "books", "page",
]);

export function normalizeEgyptianText(input: string): string {
  if (!input) return "";
  let text = input
    // Remove Arabic diacritics (tashkeel) and tatweel
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[^\p{L}\p{N}\s'-]/gu, " ")
    .toLowerCase();

  for (const [pattern, replacement] of TYPO_REPLACEMENTS) {
    text = text.replace(pattern, replacement);
  }

  return text.replace(/\s+/g, " ").trim();
}

export function extractSearchTokens(input: string): string[] {
  const normalized = normalizeEgyptianText(input);
  const rawTokens = normalized.split(/\s+/);
  const out: string[] = [];
  const seen = new Set<string>();

  for (let tok of rawTokens) {
    if (!tok || tok.length < 2) continue;
    // Strip leading Arabic definite article "ال" for looser matching
    const strippedAl = tok.length > 4 && tok.startsWith("ال") ? tok.slice(2) : tok;
    if (ARABIC_STOPWORDS.has(tok) || ARABIC_STOPWORDS.has(strippedAl)) continue;
    if (ENGLISH_STOPWORDS.has(tok)) continue;
    if (/^\d+$/.test(tok)) continue;

    // Push both stripped and full token if different
    for (const candidate of strippedAl !== tok ? [strippedAl, tok] : [tok]) {
      if (candidate.length >= 2 && !seen.has(candidate)) {
        seen.add(candidate);
        out.push(candidate);
      }
    }
  }
  return out.slice(0, 14);
}

export interface QueryTraits {
  isComparison: boolean;
  isInscriptionReading: boolean;
  isRecentDiscovery: boolean;
  isComplex: boolean;
  isEgyptRelated: boolean;
  asksForBooks: boolean;
  requestedPageNum?: number;
  depthHint?: "simple" | "academic";
}

export function detectQueryTraits(
  rawText: string,
  hasImage: boolean
): QueryTraits {
  const t = rawText || "";
  const lower = t.toLowerCase();

  const isComparison =
    /(الفرق\s+بين|قارن|مقارنه|مقارنة|إيه\s+الفرق|ايه\s+الفرق|vs\.?|versus|compare|difference\s+between|distinguish|différence\s+entre|comparer)/i.test(
      t
    );

  const isInscriptionReading =
    /(هيروغليف|هيرغليف|ديموطيق|ديموتيق|هيراطي|قبط[يى]|خرطوش|بردي[ةه]|نقش|نقوش|ترجم\s+النقش|اقرا\s+النقش|اقرأ|علام[ةه]|hieroglyph|demotic|hieratic|coptic|cartouche|inscription|papyrus|transliterat|rosetta|translate\s+this)/i.test(
      t
    ) ||
    /[\u{13000}-\u{1342F}\u2C80-\u2CFF\u03E2-\u03EF]/u.test(t) ||
    (hasImage &&
      /(اقرا|اقرأ|ترجم|فك|رموز|نقش|بردي|خرطوش|تمثال|لوح[ةه]|أثر|اثر|read|translate|decode|symbol|artifact|inscription|stela)/i.test(
        t
      ));

  const isRecentDiscovery =
    /(أحدث|احدث|جديد[ةه]?|اكتشاف|اكتشافات|كشف\s+اثري|كشف\s+أثري|مؤخر[اً]?|أخبار|اخبار|السنه\s+دي|اليوم|الآن|الان|2024|2025|2026|وزار[ةه]\s+السياح|وزار[ةه]\s+الآثار|المتحف\s+المصري\s+الكبير|افتتاح|latest|recent|new\s+discovery|excavation|breaking|news|discovered\s+in|grand\s+egyptian\s+museum)/i.test(
      t
    );

  const isEgyptRelated =
    /(مصر|مصري|فرعون|فراعن|اهرام|أهرام|هرم|معبد|مقبر|ملك|ملكه|ملكة|سلطان|مملوك|فاطم|أيوب|ايوب|عثمان|بطلم|رومان|قبط|حجر|اسرات|أسرات|نقادة|بداري|جيزه|جيزة|سقار|دهشور|اقصر|أقصر|كرنك|اسوان|أسوان|نوبه|نوبة|قاهره|قاهرة|اسكندر|إسكندر|ازهر|أزهر|قلع[ةه]|مسجد|جامع|كنيس|دير|متحف|بردي|اثار|آثار|اثر|أثر|محمد\s*علي|خديوي|اسماعيل|ناصر|السادات|سعد\s*زغلول|اكتوبر|أكتوبر|قناة\s*السويس|نيل|هيروغليف|ديموطيق|كيميت|egypt|pharaoh|pyramid|sphinx|luxor|karnak|giza|saqqara|cairo|alexandria|nile|tut|ramesses|cleopatra|hatshepsut|mamluk|fatimid|ayyubid|ottoman|ptolem|coptic|nasser|sadat|suez|kemet|museum|temple|tomb|obelisk|papyrus|archaeolog)/i.test(
      lower
    );

  const asksForBooks =
    /(كتاب|كتب|مرجع|مراجع|مصدر|مصادر|مجل[ةه]|مجلات|جريد[ةه]|جرايد|قراءة|اقرأ|pdf|book|books|reference|source|magazine|newspaper|read)/i.test(
      t
    );

  let requestedPageNum: number | undefined;
  const pageMatch = t.match(
    /(?:صفح[ةه]|ص\.?|page|p\.)\s*(\d{1,4})/i
  );
  if (pageMatch) {
    const parsed = Number(pageMatch[1]);
    if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 5000) {
      requestedPageNum = parsed;
    }
  }

  let depthHint: "simple" | "academic" | undefined;
  if (
    /(ببساط[ةه]|بسيط|مختصر|باختصار|للسياح|للأطفال|للاطفال|بطريق[ةه]\s+سهله|simple|briefly|eli5|short\s+summary)/i.test(
      t
    )
  ) {
    depthHint = "simple";
  } else if (
    /(بالتفصيل|تفصيلي|أكاديمي|اكاديمي|علمي|بحثي|بحث\s+متعمق|academic|in\s+depth|detailed|scholarly|rigorous)/i.test(
      t
    )
  ) {
    depthHint = "academic";
  }

  const isComplex =
    isComparison ||
    isInscriptionReading ||
    t.length > 140 ||
    /(لماذا|كيف|قارن|حلل|اشرح\s+بالتفصيل|تطور|تسلسل\s+زمني|أسباب|نتائج|why|how\s+did|analyze|timeline|evolution|causes|impact)/i.test(
      t
    );

  return {
    isComparison,
    isInscriptionReading,
    isRecentDiscovery,
    isComplex,
    isEgyptRelated,
    asksForBooks,
    requestedPageNum,
    depthHint,
  };
}

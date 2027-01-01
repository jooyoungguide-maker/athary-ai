import type { SkillId } from "../types/chat";

export interface AtharySkillDefinition {
  id: SkillId;
  nameAr: string;
  nameEn: string;
  taglineAr: string;
  taglineEn: string;
  descriptionAr: string;
  descriptionEn: string;
  placeholderAr: string;
  placeholderEn: string;
  starterPromptAr: string;
  accentHex: string;
}

export const ATHARY_SKILLS: AtharySkillDefinition[] = [
  {
    id: "deep_research",
    nameAr: "DeepDive",
    nameEn: "Deep Research",
    taglineAr: "بحث عميق وتحليل بالمصادر",
    taglineEn: "Multi-source web investigation",
    descriptionAr:
      "يجمع المعلومات من الويب ويبحث في عدة زوايا ويقدم لك تقريراً منظماً وموثقاً بروابط ومصادر.",
    descriptionEn:
      "Searches across multiple angles on the web, cross-checks key facts, and builds a clear, structured report backed by real citations and links.",
    placeholderAr: "اكتب موضوع البحث العميق...",
    placeholderEn: "Enter a topic for deep research...",
    starterPromptAr:
      "اعمل بحثاً عميقاً وموثقاً عن اكتشافات سقارة الأثرية الحديثة وأهميتها التاريخية",
    accentHex: "#3b4aff",
  },
  {
    id: "academic_research",
    nameAr: "Scholar",
    nameEn: "Academic Research",
    taglineAr: "بحث علمي وأكاديمي بمراجع",
    taglineEn: "Structured papers & references",
    descriptionAr:
      "يصيغ أبحاثاً أكاديمية وعلمية متكاملة تشمل الملخص والمنهجية والمصادر الأولية والمراجع المقارنة.",
    descriptionEn:
      "Writes disciplined academic studies with an abstract, methodology, primary historical sources, comparative analysis, and properly organized references.",
    placeholderAr: "اكتب عنوان البحث العلمي...",
    placeholderEn: "Enter your academic research title...",
    starterPromptAr:
      "اكتب دراسة أكاديمية منظمة عن نظام الطب والجراحة في بردية إبيرس وإدوين سميث",
    accentHex: "#4f46e5",
  },
  {
    id: "code_generator",
    nameAr: "CodeForge",
    nameEn: "Code Generator",
    taglineAr: "كتابة الأكواد وحل الأخطاء",
    taglineEn: "Clean code & fast debugging",
    descriptionAr:
      "يولّد أكواداً نظيفة واحترافية بأي لغة برمجة مع شرح واضح للخطوات ومعالجة الأخطاء.",
    descriptionEn:
      "Generates clean, production-ready code in any programming language, explains each step clearly, and helps track down and fix tricky bugs.",
    placeholderAr: "اشرح الكود أو الخطأ البرمجي...",
    placeholderEn: "Describe the feature or bug to solve...",
    starterPromptAr:
      "اكتب لي صفحة HTML و JavaScript تفاعلية لقاموس رموز هيروغليفية مع شريط بحث فوري",
    accentHex: "#5855ff",
  },
  {
    id: "visual_studio",
    nameAr: "VisionCraft",
    nameEn: "Image & Video",
    taglineAr: "تصميم صور وفيديوهات متحركة",
    taglineEn: "Posters, storyboards & motion",
    descriptionAr:
      "يبني لوحات بصرية قابلة للتحميل (PNG) وفيديوهات عرض متحركة (WebM) مع سيناريو ومؤثرات حركة وبرومبتات احترافية.",
    descriptionEn:
      "Creates downloadable visual posters (PNG) and animated storyboard videos (WebM) complete with scenes, camera direction, and polished prompts.",
    placeholderAr: "صف الصورة أو الفيديو...",
    placeholderEn: "Describe the image or video scene...",
    starterPromptAr:
      "صمّم فيديو قصيراً يحكي رحلة بناء الهرم الأكبر في الجيزة عند غروب الشمس",
    accentHex: "#4338ca",
  },
  {
    id: "ancient_translator",
    nameAr: "Rosetta",
    nameEn: "Script Translator",
    taglineAr: "ترجمة اللغات القديمة من الصور",
    taglineEn: "Ancient script photo decoder",
    descriptionAr:
      "صوّر أو ارفع أي نقش قديم (هيروغليفي، مسماري، قبطي، فينيقي، يوناني، لاتيني، مسند...) ليقرأه ويترجمه كلمة بكلمة.",
    descriptionEn:
      "Upload a photo of any ancient inscription — Hieroglyphs, Cuneiform, Coptic, Phoenician, Greek, Latin, or South Arabian — for sign-by-sign reading and translation.",
    placeholderAr: "ارفع صورة النقش أو اكتب النص القديم...",
    placeholderEn: "Upload an inscription photo or paste text...",
    starterPromptAr:
      "ترجم هذا النقش الهيروغليفي ووضح اتجاه القراءة والنطق الصوتي ومعنى كل رمز",
    accentHex: "#6366f1",
  },
];

export function getSkillById(skillId?: SkillId | null): AtharySkillDefinition | null {
  if (!skillId) return null;
  return ATHARY_SKILLS.find((s) => s.id === skillId) ?? null;
}

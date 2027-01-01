import type { PublicationKind } from "./egyptPublications.ts";

export interface ExtraEgyptBook {
  id: string;
  archiveId: string;
  title: string;
  author: string;
  year?: string;
  language: "ar" | "en" | "fr";
  kind: PublicationKind;
}

/**
 * Curated open-access Egyptology & Egyptian history books.
 * Religious scriptures, polemics, and unrelated literature are strictly excluded.
 */
export const EGYPT_EXTRA_BOOKS: ExtraEgyptBook[] = [
  {
    "id": "bk-x-3",
    "archiveId": "elshandawily12721",
    "title": "صفحات من تاريخ مصر - يحيي حقي",
    "author": "يحيي حقي",
    "year": "1989",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-8",
    "archiveId": "elshandawily9643",
    "title": "صفحات مطوية من تاريخ مصر العثمانية موسي موسي نصر",
    "author": "موسي نصر",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-11",
    "archiveId": "misr.mn.nafitha",
    "title": "مصر من نافذة التاريخ كان وأخواتها - جمال بدوي",
    "author": "كتب قيمة",
    "year": "1994",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-22",
    "archiveId": "elshandawily13478",
    "title": "مصر العثمانية جمال الغيطاني",
    "author": "جمال الغيطاني",
    "year": "1994",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-33",
    "archiveId": "elshandawily1561",
    "title": "مصورو الجماعات الفنية في مصر خلال الاربعينات",
    "author": "عبدالرحمن الشندويلي",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-36",
    "archiveId": "BBib-Alex-04533",
    "title": "تاريخ الأدب العربي 7 عصر الدول والإمارات مصر 04533 د شوقي ضيف",
    "author": "د شوقي ضيف",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-37",
    "archiveId": "BBib-Alex-05888",
    "title": "تاريخ مصر المعاصر 05888 أ د شوقي الجمل أ د عبد الله عبد الرازق إبراهيم",
    "author": "أ د شوقي الجمل - أ د عبد الله عبد الرازق إبراهيم",
    "year": "1997",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-38",
    "archiveId": "BBib-Alex-05891",
    "title": "تاريخ مصر القديمة 05891 السيد، رمضان",
    "author": "السيد، رمضان.",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-39",
    "archiveId": "BBib-Alex-05899",
    "title": "تاريخ مصر في عصري البطالمة والرومان 05899 د أبو اليسر فرح",
    "author": "د أبو اليسر فرح",
    "year": "2002",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-40",
    "archiveId": "BBib-Alex-06012",
    "title": "تاريخ مصر الفاطمية ابحاث و دراسات 06012 ـ",
    "author": "None",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-41",
    "archiveId": "BBib-Alex-14660",
    "title": "الشيطان تاريخ مصر بالوثائق السرية البريطانية و الامريكية 14660 محمد،",
    "author": "محمد، محسن.",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-42",
    "archiveId": "BBib-Alex-14842",
    "title": "اوراق فى تاريخ مصر 14842 رمضان، عبد العظيم محمد",
    "author": "رمضان، عبد العظيم محمد.",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-43",
    "archiveId": "BBib-Alex-03496",
    "title": "كان و اخواتها مشاهد من تاريخ مصر الحديث 03496 بدوى، جمال",
    "author": "بدوى، جمال.",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-45",
    "archiveId": "khatabaya2007_yahoo_1_201710",
    "title": "آلهة مصر العربية ج 1 على فهمي خشيم",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-46",
    "archiveId": "khaled_sitcegypt_20170606",
    "title": "من تاريخ الحركة الشيوعية في مصر..شهادات ورؤى ..الجزء الرابع",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-47",
    "archiveId": "khaled_sitcegypt_20170725_1427",
    "title": "الجزء السابع..من تاريخ الحركة الشيوعية في مصر ..شهادات ورؤى",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-48",
    "archiveId": "khatabaya2007_yahoo_20170928_2157",
    "title": "الحياة الجنسية في مصر القديمة",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-49",
    "archiveId": "kaoikaprophe_20180816",
    "title": "التاریخ و المؤرخون في مصر و الأندلس في القرن الرابع الهجري",
    "author": "الدكتور:عبد الفتاح فتحي عبد الفتاح",
    "year": "2018",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-50",
    "archiveId": "kalisaojite_20170913_1527",
    "title": "الفراعنة إمبراطورية الرعامسة",
    "author": "المؤلف: كلير لالويت المترجم: ماهر جويجاتى",
    "year": "2017",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-52",
    "archiveId": "20261121_20261121",
    "title": "فؤاد الأول المعلوم والمجهول",
    "author": "يونان لبيب رزق",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-53",
    "archiveId": "maarakit-rashid",
    "title": "معركة رشيد عام 1807.. قرنان على مقاومة حملة فريزر 1807 - 2007.. أعمال ندوة مركز تاريخ مصر المعاصرة 25 نوفمبر 2007 - السيد فليفل",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-64",
    "archiveId": "elshandawily6682",
    "title": "رحلة إلى مصر . الوادي وسيناء . نيكوس كازنتزاكس",
    "author": "نيكوس كازنتزاكس",
    "year": "1991",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-65",
    "archiveId": "20220707..misarh_20220707",
    "title": "الاحتفالات الدينية في مصر القديمة خلال عصر المملكة الحديثة",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-66",
    "archiveId": "BBib-Alex-16565",
    "title": "الدور السياسى للملكات فى مصر القديمة 16565 سعد الله, محمد على، مختار،",
    "author": "سعد الله, محمد على،-مختار، محمد جمال الدين.",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-67",
    "archiveId": "BBib-Alex-06475",
    "title": "بعض جوانب جغرافية العمران فى مصر القديمة 06475 جابر، محمد مدحت",
    "author": "جابر، محمد مدحت.",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-74",
    "archiveId": "elhilalymohamad_gmail_20170320_0528",
    "title": "الدين فى مصر القديمة",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-80",
    "archiveId": "malhardan_hotmail",
    "title": "مستشرقون في علم الاثار",
    "author": "محمد الأسعد",
    "year": "2010",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-81",
    "archiveId": "AAlexandrina-009664",
    "title": "009664 الوحدة الوطنية فى مصر عبر التاريخ",
    "author": "\"الشاعر، حسين عبد الواحد\"",
    "year": "1972",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-82",
    "archiveId": "AAlexandrina-010699",
    "title": "010699 - مصر القديمة",
    "author": "\"حسن، سليم\"",
    "year": "1992",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-83",
    "archiveId": "AAlexandrina-010823",
    "title": "010823 - حضارة مصر و الشرق القديم",
    "author": "\"رزقانة، ابراهيم احمد.\"",
    "year": "1900",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-84",
    "archiveId": "AAlexandrina-010917",
    "title": "010917 - دراسات فى تاريخ مصر",
    "author": "\"يحيى، لطفى عبد الوهاب.\"",
    "year": "1900",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-85",
    "archiveId": "AAlexandrina-025595",
    "title": "025595 ام الحضارات ملامح عامة لاول حضارة صنعها الانسان",
    "author": "\"جاب الله، جاب الله على.\"",
    "year": "1999",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-86",
    "archiveId": "1_20211116_20211116_2042",
    "title": "بغية الطالبين , في علوم وأحوال قدماء المصريين أحمد كمال الأثري النابغة ج 1",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-88",
    "archiveId": "20200917",
    "title": "فرعون ذو الأوتاد - أحمد سعد الدين",
    "author": "Maktbty",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-89",
    "archiveId": "20210103_20210103_1939",
    "title": "الفراعنة في مملكة مصر - زمن الملوك الآلهة",
    "author": "كلير لالويت",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-90",
    "archiveId": "20210113_20210113_2105",
    "title": "الأديرة الأثرية في مصر",
    "author": "ك. ك. والترز",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-91",
    "archiveId": "SowarMinAlHadaraAlmiseryaAlkadeema",
    "title": "صور من الحضارة في مصر القديمة",
    "author": "مصطفى أحمد الشهابي",
    "year": "1954",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-92",
    "archiveId": "20201124_20201124_1058",
    "title": "سليم حسن .. موسوعة مصر القديمة ٦",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-93",
    "archiveId": "20201230_20201230_1710",
    "title": "الحياة اليومية في مصر القديمة - اللاهون نموذجا",
    "author": "كاشا شباكوفسكا",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-94",
    "archiveId": "2_20260404_20260404_1955",
    "title": "لفنون والحرف اليدوية في مصر القديمة 2",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-96",
    "archiveId": "AAlexandrina-139626",
    "title": "139626 - فتح العرب لمصر",
    "author": "\"بتلر، الفريد ج.\"",
    "year": "1933",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-97",
    "archiveId": "AAlexandrina-416289",
    "title": "416289 المعبودات المصرية خارج مصر فى العصرين اليونانى والرومانى",
    "author": "\"قادوس، عزت زكي حامد.\"",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-98",
    "archiveId": "AAlexandrina-115917",
    "title": "115917 مصر القديمة تاريخها وحضارتها",
    "author": "\"عبد الحليم، نبيلة محمد.\"",
    "year": "1996",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-99",
    "archiveId": "AAlexandrina-153111",
    "title": "153111 - غرائب وعجائب الفراعنة",
    "author": "\"إبراهيم، بكر محمد.\"",
    "year": "2007",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-100",
    "archiveId": "AAlexandrina-241814",
    "title": "241814 الخروج فى النهار كتاب الموتى نصوص مصرية قديمة",
    "author": "\"الصيفي، شريف.\"",
    "year": "2009",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-101",
    "archiveId": "AAlexandrina-009879",
    "title": "009879 الامبراطورية الرومانية النظام الامبراطورى ومصر الرومانية",
    "author": "\"العبادي، مصطفى\"",
    "year": "1999",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-102",
    "archiveId": "AAlexandrina-009998",
    "title": "009998 - مصر القديمة",
    "author": "\"حسن، سليم\"",
    "year": "1948",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-103",
    "archiveId": "AAlexandrina-011668",
    "title": "011668 - كليوباترة السابعة",
    "author": "\"توفيق، ثريا.\"",
    "year": "2026",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-104",
    "archiveId": "AAlexandrina-010811",
    "title": "010811 - الاهرامات المصرية",
    "author": "\"فخرى، احمد\"",
    "year": "1963",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-105",
    "archiveId": "AAlexandrina-006992",
    "title": "006992 وادى الملوك افق الابدية العالم الاخر لدى قدماء المصريين",
    "author": "\"نونج، اريك هور.\"",
    "year": "1996",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-106",
    "archiveId": "AAlexandrina-117303",
    "title": "117303 - اثار وحضارة مصر القديمة",
    "author": "\"نور الدين، عبد الحليم.\"",
    "year": "2008",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-107",
    "archiveId": "AAlexandrina-129506",
    "title": "129506 ام الحضارات ملامح عامة لاول حضارة صنعها الانسان",
    "author": "\"جاب الله، جاب الله على.\"",
    "year": "1999",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-108",
    "archiveId": "AAlexandrina-143007",
    "title": "143007 - كلابشة",
    "author": "مركز تسجيل الاثار المصرية",
    "year": "2025",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-109",
    "archiveId": "AAlexandrina-070300",
    "title": "070300 - العمارة فى مصر القديمة",
    "author": "\"شكري، محمد أنور.\"",
    "year": "1970",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-110",
    "archiveId": "AAlexandrina-073505",
    "title": "073505 - وصف مصر",
    "author": "\"الشايب، زهير.\"",
    "year": "2002",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-111",
    "archiveId": "AAlexandrina-074027",
    "title": "074027 - وصف مصر",
    "author": "\"الشايب، زهير.\"",
    "year": "2002",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-112",
    "archiveId": "AAlexandrina-159045",
    "title": "159045 - موسوعة مصر القديمة",
    "author": "\"حسن، سليم\"",
    "year": "2007",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-113",
    "archiveId": "AAlexandrina-112337",
    "title": "112337 متون الاهرام المصرية القديمة",
    "author": "\"صابر، حسن.\"",
    "year": "2002",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-119",
    "archiveId": "AAlexandrina-128077",
    "title": "128077 - المتحف المفتوح بالكرنك",
    "author": "\"وزارة الثقافة، هيئة الآثار المصرية\"",
    "year": "1986",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-120",
    "archiveId": "AAlexandrina-154228",
    "title": "Fīktūr Lūryah fī Miṣr, 1881-1899 : min arshīf Jāmiʻat Mīlānū ilá al-Matḥaf al-Miṣrī bi-al-Qāhirah",
    "author": "\"بياتشينتينى، باتريتشيا.\"",
    "year": "2008",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-121",
    "archiveId": "AAlexandrina-011431",
    "title": "011431 القاهرة تاريخها وآثارها 969 1825 من جوهر القائد إلى الجبرتي",
    "author": "\"زكى، عبد الرحمن.\"",
    "year": "1966",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-122",
    "archiveId": "AAlexandrina-129426",
    "title": "al-Ahrāmāt al-Miṣrīyah : usṭūrat al-bināʼ wa-al-wāqiʻ",
    "author": "ʻAzab, Khālid Muḥammad",
    "year": "2000",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-123",
    "archiveId": "AAlexandrina-073503",
    "title": "073503 - وصف مصر",
    "author": "\"الشايب، زهير.\"",
    "year": "2002",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-124",
    "archiveId": "AAlexandrina-073774",
    "title": "073774 حضارة مصر القديمة منذ اقدم العصور حتى نهاية عصور الاس لوطنية",
    "author": "\"علي، رمضان عبده.\"",
    "year": "2004",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-125",
    "archiveId": "AAlexandrina-073563",
    "title": "073563 - وصف مصر",
    "author": "\"الشايب، زهير.\"",
    "year": "2002",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-126",
    "archiveId": "AAlexandrina-098497",
    "title": "098497 - وصف مصر",
    "author": "\"الشايب، زهير.\"",
    "year": "2002",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-127",
    "archiveId": "BBib-Alex-06122",
    "title": "الآثار المصرية فى وادى النيل 06122 بيكى، جيمس حبشى، لبيب،",
    "author": "بيكى، جيمس.-حبشى، لبيب،",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-129",
    "archiveId": "AAlexandrina-084545",
    "title": "084545 ام الحضارات ملامح عامة لاول حضارة صنعها الانسان",
    "author": "\"جاب الله، جاب الله على.\"",
    "year": "1999",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-130",
    "archiveId": "AAlexandrina-143706",
    "title": "143706 قلعة صلاح الدين الايوبى وما حولها من الاثار",
    "author": "\"زكى، عبد الرحمن.\"",
    "year": "1971",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-131",
    "archiveId": "AAlexandrina-152883",
    "title": "152883 عجائب الآثار فى التراجم والأخبار",
    "author": "\"عبد الرحيم، عبد الرحيم عبد الرحمن.\"",
    "year": "2003",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-132",
    "archiveId": "AAlexandrina-415914",
    "title": "415914 المعبودة مافدت فى المعتقدات المصرية القديمة حتى ن القديم",
    "author": "\"نور الدين، عبد الحليم\"",
    "year": "2006",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-133",
    "archiveId": "AAlexandrina-073507",
    "title": "073507 - وصف مصر",
    "author": "\"الشايب، زهير.\"",
    "year": "2002",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-134",
    "archiveId": "AAlexandrina-073759",
    "title": "073759 - وصف مصر",
    "author": "\"الشايب، زهير.\"",
    "year": "2002",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-137",
    "archiveId": "AAlexandrina-070355",
    "title": "070355 الصحراء المصرية جبانة البجوات فى الواحة الخارجة",
    "author": "\"عبد التواب، عبد الرحمن محمود.\"",
    "year": "1989",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-139",
    "archiveId": "AAlexandrina-304929",
    "title": "304929 - مراكب خوفو - حقائق لا اكاذيب",
    "author": "\"السويفي، مختار\"",
    "year": "1989",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-140",
    "archiveId": "AAlexandrina-073524",
    "title": "073524 حضارة مصر القديمة منذ اقدم العصور حتى نهاية عصور الاس لوطنية",
    "author": "\"علي، رمضان عبده.\"",
    "year": "2004",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-141",
    "archiveId": "AAlexandrina-074029",
    "title": "074029 - وصف مصر",
    "author": "\"الشايب، زهير.\"",
    "year": "2002",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-145",
    "archiveId": "20221213_20221213_1630",
    "title": "نصوص الشرق الادنى القديم",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-146",
    "archiveId": "AAlexandrina-111158",
    "title": "111158 العمارة العربية بمصر فى شرح المميزات البنائيةالرئيسية للطراز",
    "author": "\"احمد، محمود.\"",
    "year": "2006",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-147",
    "archiveId": "AAlexandrina-118820",
    "title": "118820 - موسوعة مصر القديمة",
    "author": "\"حسن، سليم\"",
    "year": "2007",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-148",
    "archiveId": "AAlexandrina-200954",
    "title": "200954 - مآذن القاهرة",
    "author": "\"فوزى، الحسين.\"",
    "year": "1900",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-149",
    "archiveId": "AAlexandrina-010688",
    "title": "010688 دراسات علمية فى ترميم وصيانة الاثار غير العضوية",
    "author": "\"محمد، محمد عبد الهادى.\"",
    "year": "1997",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-151",
    "archiveId": "AAlexandrina-129507",
    "title": "129507 ام الحضارات ملامح عامة لاول حضارة صنعها الانسان",
    "author": "\"جاب الله، جاب الله على.\"",
    "year": "1999",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-152",
    "archiveId": "alsorogy_3",
    "title": "الآثار المصرية فى وادى النيل ج 3",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-153",
    "archiveId": "elshandawily9560",
    "title": "فراعنة من؟ علم الآثار والمتاحف والهوية القومية المصرية من حملة نابليون",
    "author": "دونالد مالكوم ريد",
    "year": "2005",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-154",
    "archiveId": "TarikhWaWasfAlGameaAlToloni",
    "title": "تاريخ ووصف الجامع الطولوني",
    "author": "محمود عكوش",
    "year": "1927",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-157",
    "archiveId": "AAlexandrina-010713",
    "title": "010713 الآثار المصرية فى وادى النيل",
    "author": "\"بيكي، جيمس\"",
    "year": "1993",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-158",
    "archiveId": "AAlexandrina-200940",
    "title": "200940 - الزخرفة المصرية القديمة",
    "author": "\"يوسف، أحمد\"",
    "year": "2026",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-160",
    "archiveId": "AAlexandrina-415904",
    "title": "415904 المعبودة سشات ودورها فى العقائد المصرية القديمة من اية ال",
    "author": "\"نور الدين، عبد الحليم\"",
    "year": "2006",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-161",
    "archiveId": "AAlexandrina-025596",
    "title": "025596 ام الحضارات ملامح عامة لاول حضارة صنعها الانسان",
    "author": "\"جاب الله، جاب الله على.\"",
    "year": "1999",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-163",
    "archiveId": "AAlexandrina-046406",
    "title": "046406 المنيا فى ظلال الفراعنة دليل سياحى لاهم الاثار الفرع المنيا",
    "author": "[مطبعة احمد على مخيمر]",
    "year": "2025",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-165",
    "archiveId": "AAlexandrina-010796",
    "title": "010796 الطب والتحنيط فى عهد الفراعنة",
    "author": "\"جيار، يوليوس.\"",
    "year": "1996",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-166",
    "archiveId": "AAlexandrina-007862",
    "title": "007862 كتاب مالية مصر من عهد الفراعنة الى الان",
    "author": "\"طوسون، عمر\"",
    "year": "2000",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-167",
    "archiveId": "AAlexandrina-097847",
    "title": "097847 الموسوعة الشاملة للحضارة الفرعونية",
    "author": "\"راشيه، جي\"",
    "year": "2006",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-168",
    "archiveId": "AAlexandrina-062854",
    "title": "062854 - الطب عند قدماء المصريين",
    "author": "\"غليونجي، بول.\"",
    "year": "1980",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-169",
    "archiveId": "AAlexandrina-121501",
    "title": "121501 متون هرمس حكمة الفراعنة المفقودة",
    "author": "\"فريك، تيموثى\"",
    "year": "2002",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-170",
    "archiveId": "mahmodia-toson",
    "title": "تاريخ خليج الإسكندرية القديم وترعة المحمودية",
    "author": "عمر طوسون",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-172",
    "archiveId": "mind-library-laenat-alfaraeinat-wahum-am-haqiqa",
    "title": "لعنة الفراعنة وهم ام حقيقة؟ Mind Library",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-173",
    "archiveId": "BBib-Alex-04960",
    "title": "كتاب مالية مصر من عهد الفراعنة الى الان 04960 طوسون، عمر،",
    "author": "طوسون، عمر،",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-174",
    "archiveId": "AAlexandrina-000215",
    "title": "000215 تاريخ توت عنخ امون محرر مصر العظيم ؛ تاريخ عالم الفراعنة",
    "author": "ق. ى.",
    "year": "1999",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-175",
    "archiveId": "20201027_20201027_2254",
    "title": "لعنة الفراعنة",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-177",
    "archiveId": "AAlexandrina-201805",
    "title": "201805 الموتى وعالمهم فى مصر القديمة",
    "author": "\"صليحة، احمد.\"",
    "year": "1987",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-178",
    "archiveId": "AAskZad-1255834",
    "title": "Book علي ضفاف النيل في عصر الفراعنة [1255834] --- محمد مبروك نافع (مؤلف)",
    "author": "محمد مبروك نافع (مؤلف)",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-179",
    "archiveId": "skrdieh_lau_20181019",
    "title": "الفراعنة في مملكة مصر زمن الملوك الآلهة كلير لالويت، ترجمة وتعليق ماهر جويجاتي",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-180",
    "archiveId": "abuarialkurdy_gmail_20151008_0351",
    "title": "النيل في عهد الفراعنة و العرب",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-182",
    "archiveId": "elshandawily12747",
    "title": "لعنة الفراعنة و شئ وراء العقل أنيس منصور",
    "author": "انيس منصور",
    "year": "2003",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-186",
    "archiveId": "aly_eladawy22_hotmail_3",
    "title": "الفراعنة ملوك الذهب 3. Pharaohs kings of gold",
    "author": "",
    "year": "2017",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-189",
    "archiveId": "AAlexandrina-140451",
    "title": "140451 مفتاح كتاب الحياة، المعروف، بكتاب الاموات",
    "author": "\"هيكل، صالح سالم.\"",
    "year": "1930",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-190",
    "archiveId": "AAlexandrina-004483",
    "title": "004483 لعنة الفراعنة وشئ وراء العقل",
    "author": "\"منصور، انيس.\"",
    "year": "2003",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-191",
    "archiveId": "AAskZad-1258768",
    "title": "Book النيل في عهد الفراعنة والعرب [1258768] --- أنطوان زكري (مؤلف)",
    "author": "أنطوان زكري (مؤلف)",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-192",
    "archiveId": "AAlexandrina-015594",
    "title": "015594 ام الحضارات ملامح عامة لاول حضارة صنعها الانسان",
    "author": "\"جاب الله، جاب الله على.\"",
    "year": "1999",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-193",
    "archiveId": "AAlexandrina-398075",
    "title": "398075 الطب والتحنيط فى عهد الفراعنة",
    "author": "\"جيار، يوليوس.\"",
    "year": "2025",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-194",
    "archiveId": "01_20210526_20210526_2221",
    "title": "01 اجاثا كريستي ابنة الفراعنة",
    "author": "روايات جميله",
    "year": "1998",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-196",
    "archiveId": "20230810_20230810_1251",
    "title": "♦السحر والسحرة عند الفراعنة ايفان كونج$",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-197",
    "archiveId": "20210109_20210109_2215",
    "title": "متون هرمس - حكمة الفراعنة المفقودة",
    "author": "تيموثي فريك و بيتر غاندي",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-199",
    "archiveId": "stkhmf27",
    "title": "كتب عن الفراعنة ومصر القديمة",
    "author": "مؤلفون متعددون",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-200",
    "archiveId": "maskeli_20161126_2233",
    "title": "غرائت وعجائب الفراعنة",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-201",
    "archiveId": "mwsoat_tarekh_alfaraena_01",
    "title": "موسوعة تاريخ الفراعنة - بكر محمد إبراهيم",
    "author": "books4all",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-203",
    "archiveId": "20201120_20201120_2100",
    "title": "الطب و التحنيط في عهد الفراعنة",
    "author": "يوليوس جيار & لويس ريتر",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-204",
    "archiveId": "20221103_20221103_1817",
    "title": "العلاقات العاطفية عند الفراعنة",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-205",
    "archiveId": "maktabah2000_gmail_882",
    "title": "لعنة الفراعنة وراء العقل",
    "author": "باراسيكولوجي",
    "year": "2000",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-208",
    "archiveId": "AAlexandrina-004442",
    "title": "004442 - لعنة الفراعنة وهم ام حقيقة؟",
    "author": "\"عنايت، راجي.\"",
    "year": "1995",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-209",
    "archiveId": "62-1919-1952",
    "title": "سلسلة صفحات من تاريخ مصر",
    "author": "Maktbty",
    "year": "2020",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-210",
    "archiveId": "AAlexandrina-061459",
    "title": "061459 الطب والاطباء فى مصر الفرعونية",
    "author": "\"بدار، وفاء احمد السيد.\"",
    "year": "2003",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-211",
    "archiveId": "AAlexandrina-152422",
    "title": "152422 الطب والتحنيط فى عهد الفراعنة",
    "author": "\"جيار، يوليوس.\"",
    "year": "1926",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-212",
    "archiveId": "AAlexandrina-196978",
    "title": "196978 - جنون اسمه الفراعنة",
    "author": "\"حواس، زاهي.\"",
    "year": "2010",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-213",
    "archiveId": "AAlexandrina-010649",
    "title": "010649 بغية الطالبين فى علوم وعوائد وصنائع واحوال قدماء المصريين",
    "author": "\"كمال، أحمد\"",
    "year": "1990",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-214",
    "archiveId": "AAlexandrina-099535",
    "title": "099535 لعنة الفراعنة وشئ وراء العقل",
    "author": "\"منصور، انيس.\"",
    "year": "1995",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-258",
    "archiveId": "hermes_fi_al-masader_al-arabia",
    "title": "هرمس في المصادر العربية - ماجد مصطفى الصعيدي",
    "author": "books4all",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-260",
    "archiveId": "civ-2968",
    "title": "العمارة الإسلامية في مصر",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-267",
    "archiveId": "AAlexandrina-143878",
    "title": "143878 - مساجد القاهرة ومدارسها",
    "author": "\"فكرى، احمد\"",
    "year": "1965",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-270",
    "archiveId": "AAlexandrina-006065",
    "title": "Tārīkh Miṣr wa-āthāruhā al-Islāmīyah : mundhu al-fatḥ al-ʻArabī ḥattá nihāyat al-ʻAṣr al-Fāṭimī",
    "author": "Aḥmad, Aḥmad ʻAbd al-Rāziq",
    "year": "1993",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-271",
    "archiveId": "AAlexandrina-069910",
    "title": "069910 تاريخ المساجد الأثرية فى القاهرة",
    "author": "\"عبد الوهاب، حسن\"",
    "year": "1993",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-280",
    "archiveId": "AAlexandrina-300470",
    "title": "300470 أبحاث الندوة الدولية لتاريخ القاهرة مارس ابريل 1969",
    "author": "وزارة الثقافة",
    "year": "1970",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-297",
    "archiveId": "AAlexandrina-071363",
    "title": "al-Sikkah al-Islāmīyah fī Miṣr ʻaṣr dawlat al-Mamālīk al-Jarākisah",
    "author": "Nabarawy, Raafat",
    "year": "1993",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-299",
    "archiveId": "emad_373",
    "title": "تطور الحيازة الزراعية في مصر",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-300",
    "archiveId": "20210204_20210204_0648..misarh",
    "title": "الصراع على السلطة في مصر (عصر دولة المماليك البحرية)",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-308",
    "archiveId": "20250523_20250523_1354",
    "title": "مظاهر الحضارة في مصر العليا في عصر سلاطين الدولتين الأيوبية والمملوكية",
    "author": "محمد أحمد محمد",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-309",
    "archiveId": "AAlexandrina-012018",
    "title": "al-Ḥurūb al-Ṣalībīyah al-mutaʼakhkhirah : ḥamlat Buṭrus al-Awwal Lūsanyān al-Ṣalībīyah ʻalá al-Iskandarīyah, 1365 M/767 H",
    "author": "Nuʻayniʻ, Suhayr Muḥammad Ibrāhīm",
    "year": "2002",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-311",
    "archiveId": "20230119_20230119_2027",
    "title": "الأمراض وأثرها على الحياة السياسية في مصر في عصر سلاطين المماليك البحرية والجراكسة",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-312",
    "archiveId": "20211102_20211102_1941",
    "title": "قاسم عبده قاسم اسواق مصر في عهد المماليك",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-313",
    "archiveId": "2014_20220527",
    "title": "المماليك البحرية في مصر ؛ دراسة مجتمعية تاريخية د. خالد علي عبد القادر ، دار الفكر العربي ، القاهرة 2014م",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-322",
    "archiveId": "20210122_20210122_0734..misarh",
    "title": "الحياة العلمية في مصر في عهد المماليك البحرية",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-328",
    "archiveId": "elshandawily3178",
    "title": "كتاب عجائب الآثار في التراجم والأخبار المعروف بـ تاريخ الجبرتي الجزء الخامس عبدالرحمن الجبرتي",
    "author": "عبدالرحمن الجبرتي",
    "year": "2003",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-332",
    "archiveId": "twman-bae-akhr-slaten-alm-hsn-ar_PTIFF",
    "title": "twman-bae-akhr-slaten-alm-hsn-ar PTIFF",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-336",
    "archiveId": "20250110_20250110_1558",
    "title": "الفقر و الاحسان في مصر عصر سلاطين المماليك ♦",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-338",
    "archiveId": "20220124_20220124_1557",
    "title": "أسواق القاهرة منذ العصر الفاطمي حتى نهاية عصر المماليك",
    "author": "الشيخ الأمين محمد عوض الله",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-339",
    "archiveId": "20200822_20200822_2114",
    "title": "أيام المماليك - محمد أمير",
    "author": "Maktbty",
    "year": "2020",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-340",
    "archiveId": "20220119_20220119_2226",
    "title": "تاريخ دولة المماليك في مصر",
    "author": "السير وليم موير",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-341",
    "archiveId": "noqod_mesr_al-othmanya",
    "title": "النقود المتداولة في مصر العثمانية - د. أحمد السيد الصاوي",
    "author": "books4all.net",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-342",
    "archiveId": "604-1995",
    "title": "604 - قاهريات مملوكية - جمال الغيطاني - سلسلة اقرأ - سنة 1995م",
    "author": "سرمد حاتم شكر",
    "year": "2024",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-343",
    "archiveId": "AAlexandrina-002988",
    "title": "002988 - النيل في عصر المماليك",
    "author": "\"سليم، محمود رزق.\"",
    "year": "1965",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-344",
    "archiveId": "20260103_20260103_1514",
    "title": "السكة الاسلامية في مصر عصر دولة المماليك الجراكسة",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-345",
    "archiveId": "20220121_20220121_2156",
    "title": "تاريخ المماليك فى مصر و بلاد الشام",
    "author": "سهيل طقوش",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-346",
    "archiveId": "AAlexandrina-135576",
    "title": "135576 - نصوص من اخبار مصر",
    "author": "\"ابن المأمون، موسى\"",
    "year": "1983",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-347",
    "archiveId": "library-elhamma-23482022",
    "title": "علاقات مصر ببلاد المغرب من الفتح العربي حتى قيام الدولة الفاطمية",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-348",
    "archiveId": "AAlexandrina-398018",
    "title": "398018 - المنتقى من اخبار مصر",
    "author": "\"المقريزي، أحمد بن علي\"",
    "year": "1981",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-349",
    "archiveId": "AAlexandrina-021694",
    "title": "021694 تاريخ مصر الاسلامية حتى نهاية العصر الفاطمى",
    "author": "\"سالم، السيد عبد العزيز.\"",
    "year": "2002",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-350",
    "archiveId": "elshandawily9018",
    "title": "الدولة الفاطمية في مصر تفسير جديد لأيمن فؤاد سيد",
    "author": "ايمن فؤاد سيد",
    "year": "1992",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-351",
    "archiveId": "AAlexandrina-150844",
    "title": "al-Ḥayāh al-iqtiṣādīyah wa-al-maẓāhir al-ijtimāʻīyah lil-Maghāribah fī al-Qāhirah fī al-ʻaṣr al-Fāṭimī, 358-567 H/969-1171 M",
    "author": "Shaykh, Fātin Muḥammad al-Bindārī",
    "year": "2008",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-352",
    "archiveId": "0886....p.d.f816",
    "title": "0886 الدولة الفاطمية.. قيامها ببلاد المغرب و انتقالها الى مصر الى نهاية..القرن الرابع الهجرى مع عناية خاصة بالجيش P.d.f كتاب 816",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-353",
    "archiveId": "tarikh_al-fatemyin",
    "title": "تاريخ الفاطميين والزنكيين والأيوبيين والمماليك وحضاراتهم - عرب دعكور",
    "author": "books4all",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-354",
    "archiveId": "Www.5pdf.site_20181001_2053",
    "title": "الدولة الفاطمية فى مصر جيهان ممدوح مأمون Www. 5pdf.site",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-355",
    "archiveId": "AAlexandrina-187994",
    "title": "187994 الفاطميون فى مصر واعمالهم السياسية والدينية بوجة خاص",
    "author": "\"حسن، حسن إبراهيم.\"",
    "year": "1932",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-356",
    "archiveId": "AAlexandrina-128203",
    "title": "128203 - الجزء الثانى من اخبار مصر",
    "author": "\"ماسيه، هنرى.\"",
    "year": "1919",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-357",
    "archiveId": "20220630_20220630_0633",
    "title": "الدولة الفاطمية فى المغرب ومصر وسورية وبلاد العرب",
    "author": "",
    "year": "1958",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-359",
    "archiveId": "AAlexandrina-215573",
    "title": "215573 الفاطميون فى مصر و اعمالهم السياسية و الدينية بوجة خاص",
    "author": "\"حسن، حسن إبراهيم.\"",
    "year": "1932",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-360",
    "archiveId": "AAlexandrina-303244",
    "title": "303244 - نصوص من اخبار مصر",
    "author": "\"ابن المأمون، موسى\"",
    "year": "1983",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-361",
    "archiveId": "AAlexandrina-009492",
    "title": "009492 - نصوص من اخبار مصر",
    "author": "\"ابن المأمون، موسى\"",
    "year": "1983",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-364",
    "archiveId": "AAlexandrina-012023",
    "title": "012023 الدولة الفاطمية قيامها ببلاد المغرب وانتقالها الى مصر الى",
    "author": "\"جمال الدين، عبد الله محمد.\"",
    "year": "1991",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-365",
    "archiveId": "20260117_20260117_1024",
    "title": "‏‏الدولة الفاطمية في مصر تفسير جديد لفؤاد سيد نسخة",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-367",
    "archiveId": "AAlexandrina-029168",
    "title": "029168 علاقات الفاطمين فى مصر بدول المغرب 362 567ه 973 1171م",
    "author": "\"احمد، حسن خضيرى.\"",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-370",
    "archiveId": "AAlexandrina-007785",
    "title": "al-Dawlah al-Fāṭimīyah fī Miṣr : tafsīr jadīd",
    "author": "Sayyid, Ayman Fuʼād",
    "year": "1992",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-371",
    "archiveId": "20230103_20230103_2143",
    "title": "تطور العلاقات الفاطمية البيزنطية منذ قيام الخلافة الفاطمية في بلاد المغرب حتى منتصف القرن الخامس الهجري",
    "author": "الدكتور : بدرعبد الرحمان محمد",
    "year": "2023",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-372",
    "archiveId": "AAlexandrina-109684",
    "title": "109684 الدولة الفاطمية فى مصر سياستها الداخلية ومظاهر الحض عهدها",
    "author": "\"سرور، محمد جمال الدين.\"",
    "year": "1965",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-373",
    "archiveId": "p.d.f3633",
    "title": "الدولة الفاطمية.. قيامها ببلاد المغرب و انتقالها الى مصر الى نهاية..القرن الرابع الهجرى مع عناية خاصة بالجيش P.d.f كتاب 3633",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-374",
    "archiveId": "AAlexandrina-083846",
    "title": "083846 الفاطمية دولة التفاريح والتباريح",
    "author": "\"بدوى، جمال.\"",
    "year": "2004",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-376",
    "archiveId": "SalahAlDeenAlAyoubi_201905",
    "title": "صلاح الدين الأيوبي",
    "author": "جرجي زيدان",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-377",
    "archiveId": "AAlexandrina-087870",
    "title": "al-Nuqūsh al-kitābīyah al-Fāṭimīyah ʻalá al-ʻamāʼir fī Miṣr",
    "author": "Ḥusaynī, Faraj Ḥusayn Faraj",
    "year": "2007",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-378",
    "archiveId": "AAlexandrina-073365",
    "title": "073365 - فى تاريخ مصر الاسلامية",
    "author": "\"محمد، نبيلة حسن.\"",
    "year": "2002",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-379",
    "archiveId": "20220223_20220223",
    "title": "موجز التاريخ الحضاري بين مصر والغرب الإسلامي د.خالد عبدالكريم أبوشنب",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-382",
    "archiveId": "kaoikaprophe_20181121",
    "title": "تاريخ الدولة الفاطمية",
    "author": "الدكتور :محمد جمال الدين سرور",
    "year": "2018",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-383",
    "archiveId": "20240925_20240925_1024",
    "title": "دور الارمن في مصر ابان عصري الدولة الفاطمية والايوبية",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-384",
    "archiveId": "20240912..misarh",
    "title": "الدولة الفاطمية والمذهب الشيعي وزواله عن مصر",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-385",
    "archiveId": "567-358..misarh",
    "title": "الحياة الاجتماعية في مصر في عصر الدولة الفاطمية ( 567 358م)",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-386",
    "archiveId": "elshandawily9546",
    "title": "علاقات الفاطميين في مصر بدول المغرب لحسن خضري أحمد",
    "author": "حسن خضري أحمد",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-387",
    "archiveId": "20240124..misarh_202401",
    "title": "أرمن مصر في عصري الدولة الفاطمية والأيوبية",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-389",
    "archiveId": "AAlexandrina-154275",
    "title": "154275 الخليفة المعز لدين الله بانى القاهرة ومنشىء الجامع ال يا",
    "author": "ح.",
    "year": "2025",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-391",
    "archiveId": "AAlexandrina-075269",
    "title": "075269 اخبار ملوك بنى عبيد وسيرتهم تحليل لتاريخ الدولة الفاطمي تراثى",
    "author": "\"نقرة، التهامي\"",
    "year": "1981",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-392",
    "archiveId": "aqidah-04392-u-c-u-c-u-c-c-ueurc-eur",
    "title": "الدولة الفاطمية قيامها ببلاد المغرب وانتقالها إلى مصر إلى نهاية القرن الرابع الهجري مع عناية خاصة بالجيش",
    "author": "",
    "year": "2023",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-393",
    "archiveId": "elshandawily8958",
    "title": "أخبار الدول و آثار الأول في التاريخ المجلد الثاني احمد بن يوسف القرماني",
    "author": "احمد بن يوسف القرماني",
    "year": "1992",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-394",
    "archiveId": "AAlexandrina-165021",
    "title": "Mawsūʻat al-ʻimārah al-Fāṭimīyah",
    "author": "ʻUthmān, Muḥammad ʻAbd al-Sattār",
    "year": "2006",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-395",
    "archiveId": "kaoikaprophe_20180630",
    "title": "الخلافة الفاطمية بالمغرب 296-365هـ / 909-975م",
    "author": "المؤلف :فرحات الدشراوي ترجمة:حمادي الساحلي",
    "year": "2018",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-396",
    "archiveId": "AAlexandrina-027700",
    "title": "027700 الخليفة المعز لدين الله بانى القاهرة ومنشىء الجامع الازهر",
    "author": "ح.",
    "year": "2025",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-397",
    "archiveId": "elshandawily9877",
    "title": "الخلافة الفاطمية في المغرب / حمادة الساحلي",
    "author": "حمادة الساحلي",
    "year": "1994",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-398",
    "archiveId": "20220528_20220528_1433",
    "title": "أيمن فؤاد سيد الدولة الفاطمية في مصر تفسير جديد",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-399",
    "archiveId": "Heliopolis1957_gmail_20180430_1057",
    "title": "علاقات الفاطمية في مصر بدول المغرب حسين خصيري احمد",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-400",
    "archiveId": "20200216_20200216_1422",
    "title": "الإصلاحات العثمانية بين تجربتي السلطان محمود الثاني و والي مصر محمد علي باشا دليلة عماري و سميرة دحام",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-401",
    "archiveId": "20221219_20221219_0202",
    "title": "يسرا محمد سلامة القمح والأفيون والقطن, العلاقات التجارية بين مصر وبريطانيا في عهد محمد علي باشا",
    "author": "أبوعبدو البغل",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-402",
    "archiveId": "AAlexandrina-004520",
    "title": "004520 على مبارك مؤرخ ومهندس العمران",
    "author": "\"عمارة، محمد.\"",
    "year": "1988",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-403",
    "archiveId": "AAlexandrina-137038",
    "title": "137038 - حدوتة مصرية",
    "author": "\"محمد، حامد.\"",
    "year": "2007",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-404",
    "archiveId": "AAlexandrina-073551",
    "title": "073551 رحلة سمو الامير محمد على باشا فى جنوب افريقيا",
    "author": "\"مختار، احمد.\"",
    "year": "1924",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-405",
    "archiveId": "AAlexandrina-263263",
    "title": "263263 - افندينا الباشا - (محمد على)",
    "author": "\"صبحي، أحمس حسن.\"",
    "year": "2010",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-406",
    "archiveId": "BaadWathaeqTariekheiya",
    "title": "بعض وثائق تاريخية من عهدي ساكني الجنان اسماعيل باشا و توفيق باشا خديوي مصر",
    "author": "محمد زاهر الكوثري",
    "year": "1948",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-407",
    "archiveId": "AlZekraAlMoaweya",
    "title": "الذكرى المئوية لتثبيت محمد علي باشا الكبير و أسرته على عرش مصر",
    "author": "جميل خانكي",
    "year": "1941",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-408",
    "archiveId": "AAlexandrina-027755",
    "title": "027755 محمد على سيرته واعماله واثاره",
    "author": "\"الايوبى، الياس.\"",
    "year": "1923",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-410",
    "archiveId": "EgyptianParliamentPart04",
    "title": "تاريخ الحياة النيابية في مصر من عهد ساكن الجنان محمد علي باشا - الجزء الرابع",
    "author": "محمد خليل صبحي",
    "year": "1947",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-411",
    "archiveId": "AAlexandrina-230598",
    "title": "230598 - محمد على الكبير",
    "author": "\"غربال، محمد شفيق\"",
    "year": "2010",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-412",
    "archiveId": "AAlexandrina-008052",
    "title": "008052 على مبارك مؤرخ ومهندس العمران",
    "author": "\"عمارة، محمد.\"",
    "year": "1988",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-422",
    "archiveId": "20240824_20240824_2312",
    "title": "مؤمن المحمدي الباشا محمد علي الكبير باني مصر الحديثة",
    "author": "أبوعبدو البغل",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-423",
    "archiveId": "1937_20260819",
    "title": "ابراهيم باشا - بيير كربتيس - ترجمة محمد بدران - تقديم محمد فريد أبو حديد - القاهرة - 1937م",
    "author": "المهندس سرمد حاتم شكر السامرائي",
    "year": "2026",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-424",
    "archiveId": "AAlexandrina-015924",
    "title": "015924 - قصة الضمير المصرى الحديث",
    "author": "\"عبد الصبور، صلاح\"",
    "year": "1972",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-425",
    "archiveId": "20190916_20190916_1212",
    "title": "محمد علي رائد التجديد في العالم العربي محمود زايد",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-427",
    "archiveId": "1509111999_202001",
    "title": "إصلاح أم تحديث؟ مصر في عصر محمد علي ندوة الجمعية المصرية للدراسات التاريخية بمناسبة مرور 150 عاما على رحيل محمد على باشا الكبير 9 11مارس 1999",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-428",
    "archiveId": "20240731_20240731_0922",
    "title": "الاوراق العربية لتاريخ سورية في عهد محمد علي باشا",
    "author": "أسد رستم",
    "year": "1928",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-429",
    "archiveId": "AAlexandrina-111229",
    "title": "111229 - اسرة محمد على",
    "author": "\"حلمي، سهير.\"",
    "year": "2003",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-430",
    "archiveId": "AAlexandrina-119834",
    "title": "al-Usṭūrah wa-al-ḥaqīqah fī al-tārīkh al-ʻArabī al-ḥadīth : Muḥammad ʻAlī wa-Jamāl ʻAbd al-Nāṣir",
    "author": "Qarqūṭ, Dhūqān",
    "year": "2005",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-431",
    "archiveId": "AAlexandrina-129297",
    "title": "129297 الاصول الاجتماعية للسياسة التوسعية لمصر فى عهد محمد على",
    "author": "\"لوسون، فرد\"",
    "year": "2005",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-441",
    "archiveId": "AAlexandrina-006302",
    "title": "006302 فى اعقاب الثورة المصرية ثورة سنة 1919",
    "author": "\"الرافعي، عبد الرحمن\"",
    "year": "1988",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-442",
    "archiveId": "AAlexandrina-075415",
    "title": "075415 الادب القصصى والمسرحى فى مصر من اعقاب ثورة 1919 ا لثانية",
    "author": "\"هيكل، احمد.\"",
    "year": "1979",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-443",
    "archiveId": "AAlexandrina-159082",
    "title": "159082 - صفية زغلول ام المصريين",
    "author": "\"متولى، محمود.\"",
    "year": "2008",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-444",
    "archiveId": "AAlexandrina-000347",
    "title": "000347 سعد زغلول والكفاح السرى 1919 1952",
    "author": "\"السبكي، آمال.\"",
    "year": "1982",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-445",
    "archiveId": "AAlexandrina-083727",
    "title": "083727 التناقض الطبقى فى ثورة سنة 1919",
    "author": "\"النجار، حسين فوزي.\"",
    "year": "1964",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-447",
    "archiveId": "AAlexandrina-025690",
    "title": "025690 - مذكرات سعد زغلول",
    "author": "\"رمضان، عبد العظيم محمد.\"",
    "year": "1987",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-448",
    "archiveId": "AAlexandrina-172074",
    "title": "172074 اتجاهات سياسية فى المسرح قبل ثورة 1919",
    "author": "\"عوض، رمسيس.\"",
    "year": "1979",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-449",
    "archiveId": "AAlexandrina-251762",
    "title": "251762 الطبقة العليا المصرية بين ثورتين، 1919 1952",
    "author": "\"بركة، ماجدة.\"",
    "year": "2009",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-450",
    "archiveId": "AAlexandrina-201935",
    "title": "201935 - ذكريات اجتماعية وسياسية",
    "author": "\"علوبة، محمد على\"",
    "year": "1982",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-451",
    "archiveId": "AAlexandrina-119823",
    "title": "119823 سعد زغلول ودوره فى السياسة المصرية",
    "author": "\"مصطفى، احمد عبد الرحيم\"",
    "year": "1975",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-452",
    "archiveId": "AAlexandrina-009617",
    "title": "Saʻd Zaghlūl : al-zaʻāmah wa-al-zaʻīm",
    "author": "Najjār, Ḥusayn Fawzī, 1918-",
    "year": "1987",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-453",
    "archiveId": "hum_369",
    "title": "(عباس محمود العقاد ونشاطه السياسي في مصر للمدة (1919-1920",
    "author": "أ. مشتاق طالب حسين الخفاجي , خيرالله حسين عبيس الحجامي",
    "year": "2018",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-454",
    "archiveId": "BBib-Alex-15454",
    "title": "ثورة 1919 تاريخ مصر القومى من سنة 1914 الى سنة 1921 15454 الرافعى،",
    "author": "الرافعى، عبد الرحمن",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-455",
    "archiveId": "AAlexandrina-009085",
    "title": "009085 ثورة 1919 تاريخ مصر القومى من سنة 1914 الى سنة 1921",
    "author": "\"الرافعى، عبد الرحمن\"",
    "year": "1968",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-456",
    "archiveId": "2850..191919141921p.d.f2591",
    "title": "2850 عبد الرحمن الرافعي..ثورة 1919 تاريخ مصر القومى من 1914 إلى 1921 P.d.f كتاب 2591",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-459",
    "archiveId": "AAlexandrina-025831",
    "title": "025831 - مذكرات سعد زغلول",
    "author": "\"رمضان، عبد العظيم محمد.\"",
    "year": "1987",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-460",
    "archiveId": "AAlexandrina-259185",
    "title": "259185 مذكرات عبد الرحمن فهمى يوميات مصر السياسيه",
    "author": "\"رزق، يونان لبيب\"",
    "year": "2011",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-461",
    "archiveId": "AAlexandrina-300272",
    "title": "300272 - مذكرات سعد زغلول",
    "author": "\"رمضان، عبد العظيم محمد.\"",
    "year": "1987",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-462",
    "archiveId": "AAlexandrina-054283",
    "title": "ʻAlá mashārif al-thawrah : mudhakkirāt wuzarāʼ nihāyat al-malakīyah, 1949-1952",
    "author": "Jawādī, Muḥammad Muḥammad",
    "year": "2001",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-466",
    "archiveId": "191919141921p.d.f4956",
    "title": "عبد الرحمن الرافعي..ثورة 1919 تاريخ مصر القومى من 1914 إلى 1921 P.d.f كتاب 4956",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-467",
    "archiveId": "AAlexandrina-013222",
    "title": "Fārūq al-Awwal : al-malik alladhī ghadara bi-hi al-jamīʻ",
    "author": "Thābit, ʻĀdil, 1919-",
    "year": "1989",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-468",
    "archiveId": "AAlexandrina-200270",
    "title": "200270 - سعد زغلول - سيرة وتحية",
    "author": "\"العقاد، عباس محمود\"",
    "year": "1936",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-469",
    "archiveId": "AAlexandrina-266414",
    "title": "266414 مذكرات عبد الرحمن فهمى يوميات مصر السياسيه",
    "author": "\"رزق، يونان لبيب\"",
    "year": "2011",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-471",
    "archiveId": "AAlexandrina-119937",
    "title": "119937 سعد زغلول ودوره فى السياسة المصرية",
    "author": "\"مصطفى، احمد عبد الرحيم.\"",
    "year": "1975",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-472",
    "archiveId": "AAlexandrina-143955",
    "title": "143955 - سجين ثورة 1919",
    "author": "\"سعيد، محمد مظهر.\"",
    "year": "1969",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-473",
    "archiveId": "AAlexandrina-119619",
    "title": "119619 تاريخ مصر الحديث والمعاصر 1517 1922",
    "author": "\"عمر، عمر عبد العزيز\"",
    "year": "1999",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-474",
    "archiveId": "20220407_20220407_2202",
    "title": "الصحافة المصرية والحركة الوطنية من الاحتلال إلى الاستقلال",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-475",
    "archiveId": "AAlexandrina-010273",
    "title": "Ḥawādith Māyū 1921 : faṣl majhūlah min Thawrat 1919",
    "author": "Ismāʻīl, Ḥamādah Maḥmūd Aḥmad",
    "year": "1994",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-x-476",
    "archiveId": "1919-1914-1921",
    "title": "ثورة 1919 تاريخ مصر القومى من 1914 إلى 1921",
    "author": "",
    "language": "ar",
    "kind": "book"
  }
];

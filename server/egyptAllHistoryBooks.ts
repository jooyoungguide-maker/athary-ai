import type { PublicationKind } from "./egyptPublications.ts";

export interface AllHistoryPublication {
  id: string;
  archiveId: string;
  title: string;
  author: string;
  year?: string;
  language: "ar" | "en" | "fr";
  kind: PublicationKind;
}

/**
 * Verified open-access books & journals spanning ALL eras of Egyptian history
 * (Prehistoric, Greco-Roman, Coptic, Islamic Egypt history, Ottoman, Modern Egypt).
 */
export const EGYPT_ALL_HISTORY_BOOKS: AllHistoryPublication[] = [
  {
    "id": "bk-h-2",
    "archiveId": "elshandawily0684",
    "title": "حجاجي ابراهيم محمد دار ضرب القاهرة الفاطمية ونقودها في ضوء مجموعة متحف الفن الاسلامي بالقاهرة ج 2 رسالة جامعية",
    "author": "عبدالرحمن الشندويلي",
    "year": "2006",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-3",
    "archiveId": "Heliopolis1957_gmail_1988",
    "title": "التاريخ السياسي لدولة سلاطين المماليك في مصر د.عبد المنعم ماجد ، مكتبة الانجلو المصرية 1988م",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-4",
    "archiveId": "BBib-Alex-04243",
    "title": "المواعظ و الاعتبار بذكر الخطط والاثار, او, الخطط المقريزية 04243",
    "author": "المقريزى، تقى الدين ابو العباس احمد بن على بن عبد",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-5",
    "archiveId": "khaled_20190602",
    "title": "من حسن المحاضرة فى اخبار مصر والقاهرة",
    "author": "elgamelyan",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-10",
    "archiveId": "hamlaenglish_gmail_20180324_1656",
    "title": "عجائب الآثار في التراجم والأخبار (الجزء الرابع)",
    "author": "عبد الرحمن بن حسن الجبرتى",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-13",
    "archiveId": "elhilalymohamad_gmail_5",
    "title": "عجائب الآثار في التراجم و الأخبار الجبرتي ج 5",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-17",
    "archiveId": "elshandawily3176",
    "title": "كتاب عجائب الآثار في التراجم والأخبار المعروف بـ تاريخ الجبرتي الجزء الثامن عبدالرحمن الجبرتي",
    "author": "عبدالرحمن الجبرتي",
    "year": "2003",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-19",
    "archiveId": "AAskZad-1119755",
    "title": "Book تاريخ مصر الإسلامية من الفتح العربي حتى الفتح الفاطمي [1119755] --- محمد أحمد أحمد إبراهيم (مؤلف)",
    "author": "محمد أحمد أحمد إبراهيم (مؤلف)",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-20",
    "archiveId": "AAlexandrina-118611",
    "title": "بدائع الزهور فى وقائع الدهور",
    "author": "\"ابن إياس، محمد بن أحمد\"",
    "year": "1982",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-22",
    "archiveId": "Heliopolis1957_gmail_1949",
    "title": "الثورة العرابية والاحنلال الانجليزي عبد الرحمن الرافعي ط 1949",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-38",
    "archiveId": "thawra-urabia-sura",
    "title": "الثورة العرابية.. صورة من كفاح الشعب المصرى - الهيئة العامة للاستعلامات",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-39",
    "archiveId": "tabaka-aamela",
    "title": "تاريخ الطبقة العاملة المصرية منذ نشأتها حتى ثورة 1919 - أمين عز الدين",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-40",
    "archiveId": "tarekh_al-tebaa_wa_al-sahafa_fi_mesr",
    "title": "تاريخ الطباعة والصحافة في مصر خلال الحملة الفرنسية 1798 - 1801 - إبراهيم عبده",
    "author": "books4all",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-43",
    "archiveId": "hamlah-faransia-misr",
    "title": "الحملة الفرنسية فى مصر.. بونابرت والإسلام - هنرى لويس وشارل جيليسبى وجان كلود جولفان وكلود ترونيكر - ترجمة. بشير السباعى",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-44",
    "archiveId": "kalisaojite_20171022_1929",
    "title": "الاتجاه السياسى الصاعد لمصر فى عهد محمد على مؤسس مصر الحديثة",
    "author": "المؤلف: هنرى دودويل المترجم: أحمد عبد الخالق، و على أحمد شكرى",
    "year": "2017",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-45",
    "archiveId": "AAskZad-1292455",
    "title": "Book أحمد عرابي زعيم الثورة العرابية [1292455] --- أسامة عبدالرحمن (مؤلف)",
    "author": "أسامة عبدالرحمن (مؤلف)",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-46",
    "archiveId": "AAlexandrina-003114",
    "title": "Awrāq fī tārīkh Miṣr",
    "author": "Ramaḍān, ʻAbd al-ʻAẓīm Muḥammad Ibrāhīm",
    "year": "1995",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-47",
    "archiveId": "AAlexandrina-007736",
    "title": "احمد عرابى المصرى هذا تقريرى عن الحوادث التى حصلت فى مصر",
    "author": "\"عرابى، احمد\"",
    "year": "1982",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-49",
    "archiveId": "AAlexandrina-010455",
    "title": "مذكرات ضابط فى الحملة الفرنسية على مصر",
    "author": "\"مواريه، جوزيف مارى.\"",
    "year": "2000",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-51",
    "archiveId": "AAlexandrina-043940",
    "title": "Marākiz al-ṣināʻah fī Miṣr al-Islāmīyah : min al-fatḥ al-ʻArabī ḥattá majīʼ al-ḥamlah al-Faransīyah",
    "author": "ʻAbd al-Raḥmān, ʻĀṣim Muḥammad Rizq",
    "year": "1989",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-56",
    "archiveId": "AAlexandrina-309993",
    "title": "ناصر سنوات التحدى والكبرياء، 1952 1970",
    "author": "\"ضاهر، تركي.\"",
    "year": "2003",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-61",
    "archiveId": "AAlexandrina-115021",
    "title": "- الثورة المضادة فى مصر",
    "author": "\"شكري، غالي\"",
    "year": "1983",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-73",
    "archiveId": "AAlexandrina-159533",
    "title": "الزراعة فى عهد عبد الناصر 23 يوليو 1952 28 سبتمبر 1970",
    "author": "\"مرعى، سيد.\"",
    "year": "1970",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-75",
    "archiveId": "AAlexandrina-130571",
    "title": "Asrār al-infiṣāl : Miṣr .. wa-Sūriyā",
    "author": "ʻAṣāṣah, Sāmī, 1933-",
    "year": "1989",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-84",
    "archiveId": "5676551161125556755.11112552011._201601",
    "title": "الأمن في مصر في العصر الأيوبي، 567 655 هجرية 1161 1255م مهدي قادر خضر. أربيل، موكرياني للبحوث والنشر، 2011.",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-85",
    "archiveId": "02_20210130_20210130_0815..misarh",
    "title": "الكنائس القبطية القديمة فى مصر جزء 02 ألفريد بتلر",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-86",
    "archiveId": "elshandawily9476",
    "title": "المتلاعبون بالعقول سقطات الإعلام في مصر ياسر ثابت",
    "author": "ياسر ثابت",
    "year": "2015",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-87",
    "archiveId": "elshandawily0752",
    "title": "خالد عزب ومحمد حسن ديوان الخط العربي في مصر ط مكتبة الاسكندرية",
    "author": "عبدالرحمن الشندويلي",
    "year": "2010",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-88",
    "archiveId": "elshandawily0783",
    "title": "الفنون الزخرفية الاسلامية في مصر منذ الفتح الاسلامي حتي نهاية العصر الفاطمي ج",
    "author": "عبدالرحمن الشندويلي",
    "year": "2002",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-90",
    "archiveId": "elshandawily11348",
    "title": "مجلة القاهرة الفكر والفن المعاصر العدد 4",
    "author": "Abdelrahman ELshandawily",
    "year": "1985",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-95",
    "archiveId": "AAskZad-1262479",
    "title": "Book مصر وسدود أثيوبيا [1262479] --- أسامة عبدالرحمن (مؤلف)",
    "author": "أسامة عبدالرحمن (مؤلف)",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-97",
    "archiveId": "8_20260802",
    "title": "مجلة الجيل الجديد مصر 8",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-98",
    "archiveId": "84701807",
    "title": "انتصار مصر فى رشيد 1807 رفاعى عبد العزيز",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-100",
    "archiveId": "648_20260119",
    "title": "الملک توران شاه الایوبی وموقفه من الغزو الصلیبی على مصر 648ه",
    "author": "",
    "language": "ar",
    "kind": "book"
  },
  {
    "id": "bk-h-113",
    "archiveId": "egypt-weeka-reports",
    "title": "Weekly reports of the American Embassy in Cairo 1961",
    "author": "National Archives (United States)",
    "year": "1961",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-114",
    "archiveId": "englishwomanine01poolgoog",
    "title": "The Englishwoman in Egypt: Letters from Cairo, Written During a Residence There in 1842, 3, & 4 ...",
    "author": "Sophia Lane Poole",
    "year": "1845",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-118",
    "archiveId": "disturbances-in-cairo",
    "title": "Proceedings of Court of Inquiry - Disturbances in Cairo 1915",
    "author": "National Archives of Australia",
    "year": "1915",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-120",
    "archiveId": "duhr_album-containing-photographs-of-human-and-animal-figurines-in-the-egyptian-museu",
    "title": "Album Containing Photographs Of Human And Animal Figurines In The Egyptian Museum Cairo By Unknown Egyptian Art Cairo Le",
    "author": "Lehnert And Landrock",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-127",
    "archiveId": "egyptianeconomy10000ikra",
    "title": "The Egyptian economy, 1952-2000 : performance, policies, and issues",
    "author": "Ikram, Khalid, 1938-",
    "year": "2006",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-131",
    "archiveId": "AAlexandrina-108410",
    "title": "al-Bunyān al-wizārī fī Miṣr : fahāris tārīkhīyah wa-kammīyah wa-tafṣīlīyah li-inshāʼ wa-ilghāʼ wa-idmāj",
    "author": "Jawādī, Muḥammad Muḥammad",
    "year": "1996",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-132",
    "archiveId": "AAlexandrina-170865",
    "title": "Baʻda arbaʻīn ʻāman-- : Barāʼat Khamīs wa-al-Baqarī : Aḥdāth Kafr al-Dawwār al-dāmiyah, 12-13 Aghusṭus 1952",
    "author": "Ghazālī, ʻAbd al-Munʻim",
    "year": "1993",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-133",
    "archiveId": "roadtotahrirsqua0000gard_c1z2",
    "title": "The road to Tahrir Square : Egypt and the United States from the rise of Nasser to the fall of Mubarak",
    "author": "Gardner, Lloyd C., 1934-",
    "year": "2011",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-134",
    "archiveId": "realsuezcrisisen0000geor",
    "title": "The real Suez crisis : the end of a great nineteenth century work",
    "author": "Georges-Picot, Jacques",
    "year": "1978",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-139",
    "archiveId": "AAlexandrina-036713",
    "title": "Kibār al-mullāk wa-al-fallāḥīn fī Miṣr, 1837-1952",
    "author": "Ḥāmid, Raʼūf ʻAbbās",
    "year": "1998",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-141",
    "archiveId": "bwb_P8-ASV-739",
    "title": "Suez 1956",
    "author": "Bowie, Robert R. (Robert Richardson), 1909-",
    "year": "1974",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-142",
    "archiveId": "AAlexandrina-114829",
    "title": "al-Tanẓīmāt al-siyāsīyah li-thawrat Yūliyū 1952 : 1953-1961",
    "author": "Muḥammad, Ḥamādah Ḥusnī Aḥmad",
    "year": "2002",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-143",
    "archiveId": "AAlexandrina-055292",
    "title": "al-Būlīs al-Miṣrī 1922-1952",
    "author": "Bakr, ʻAbd al-Wahhāb",
    "year": "1988",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-146",
    "archiveId": "india.history.resource.90347",
    "title": "Notes of Travel in Egypt and Nubia; with an account of the Suez Canal",
    "author": "Stephens, J. L.",
    "year": "1876",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-151",
    "archiveId": "artofdeathingrae0000corb",
    "title": "The art of death in Graeco-Roman Egypt",
    "author": "Corbelli, Judith A",
    "year": "2006",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-152",
    "archiveId": "saoc-56.-portrait-mummies-from-roman-egypt-i-iv-centuries-a.-d.-with-a-catalog-o",
    "title": "SAOC 56. Portrait Mummies from Roman Egypt (I-IV Centuries A.D.) with a Catalog of Portrait Mummies in Egyptian Museums",
    "author": "Lorelei H. Corcoran",
    "year": "1995",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-153",
    "archiveId": "copticegyptpaper0000unse",
    "title": "Coptic Egypt; papers read at a symposium held under the joint auspices of New York university and the Brooklyn museum, F",
    "author": "",
    "year": "1941",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-154",
    "archiveId": "culturesofprehis0000baum_k9n5",
    "title": "The cultures of prehistoric Egypt",
    "author": "Baumgartel, Elise J., 1892-1975",
    "year": "1981",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-155",
    "archiveId": "religioninromane0000fran",
    "title": "Religion in Roman Egypt : assimilation and resistance",
    "author": "Frankfurter, David, 1961-",
    "year": "1998",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-156",
    "archiveId": "soldiersocietyin0000alst",
    "title": "Soldier and society in Roman Egypt : a social history",
    "author": "Alston, Richard, 1965-",
    "year": "1995",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-157",
    "archiveId": "greeksinptolemai0000lewi",
    "title": "Greeks in Ptolemaic Egypt : case studies in the social history of the Hellenistic world",
    "author": "Lewis, Naphtali",
    "year": "1986",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-158",
    "archiveId": "jstor-261854",
    "title": "The Cost of Living in Roman Egypt",
    "author": "West, Louis C.",
    "year": "1916",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-160",
    "archiveId": "jstor-261714",
    "title": "Apprentice Contracts and the Apprentice System in Roman Egypt",
    "author": "Westermann, W. L.",
    "year": "1914",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-161",
    "archiveId": "the-taxes-in-grain-in-ptolemaic-egypt",
    "title": "The Taxes In Grain In Ptolemaic Egypt",
    "author": "Packman, Zola M.",
    "year": "1968",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-162",
    "archiveId": "status-declarations-in-roman-egypt",
    "title": "Status Declarations In Roman Egypt",
    "author": "Nelson, C. A.",
    "year": "1979",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-163",
    "archiveId": "uponslaveryinpto0000unse",
    "title": "Upon slavery in Ptolemaic Egypt",
    "author": "",
    "year": "1929",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-164",
    "archiveId": "copticegyptchris00cann_0",
    "title": "Coptic Egypt",
    "author": "Christian Cannuyer",
    "year": "2001",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-165",
    "archiveId": "malloy-xiv-aiello-roman-egypt-1979",
    "title": "Malloy XIV Aiello Roman Egypt 1979",
    "author": "Alex G. Malloy, Inc.",
    "year": "1979",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-166",
    "archiveId": "liesurepleasurei0000jack",
    "title": "Liesure and Pleasure in Roman Egypt",
    "author": "JACK LINDSAY",
    "year": "1966",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-167",
    "archiveId": "IA41540718_0062",
    "title": "Census and Poll-Tax in Ptolemaic Egypt and Roman Egypt",
    "author": "Wallace, Sherman Leroy",
    "year": "1933",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-168",
    "archiveId": "artinancienttime0000jose_y1b9",
    "title": "art in ancient times: prehistoric--egypt--near east greece and rome",
    "author": "joseph pijoan",
    "year": "1958",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-169",
    "archiveId": "copticegypthisto00kami",
    "title": "Coptic Egypt : history and guide",
    "author": "Kamil, Jill",
    "year": "1987",
    "language": "en",
    "kind": "book"
  },
  {
    "id": "bk-h-170",
    "archiveId": "baumgartel_2_1947",
    "title": "Baumgartel, Elise J. - The cultures of prehistoric Egypt 2 (1947)",
    "author": "Baumgartel, Elise Jenny (1892-1975)",
    "year": "1947",
    "language": "fr",
    "kind": "book"
  }
];

export const EGYPT_ALL_HISTORY_MAGAZINES: AllHistoryPublication[] = [
  {
    "id": "mg-h-1",
    "archiveId": "ASAE-45-1947",
    "title": "Vol 45: Annales du Service des Antiquités de l'Égypte (1947)",
    "author": "Service des Antiquités de l'Égypte",
    "year": "1947",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-h-2",
    "archiveId": "dli.ministry.15398",
    "title": "The journal of Egyptian archaeology",
    "author": "",
    "year": "1916",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-h-3",
    "archiveId": "AAlexandrina-168513",
    "title": "- المجلة التاريخية المصرية",
    "author": "الجمعية المصرية للدراسات التاريخية",
    "year": "1948",
    "language": "ar",
    "kind": "magazine"
  },
  {
    "id": "mg-h-4",
    "archiveId": "in.gov.ignca.26518",
    "title": "Journal of Egyptian Archaeology vol.9",
    "author": "",
    "year": "1923",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-h-5",
    "archiveId": "in.gov.ignca.26521",
    "title": "Journal of Egyptian Archaeology vol.12",
    "author": "",
    "year": "1926",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-h-6",
    "archiveId": "in.gov.ignca.26523",
    "title": "Journal of Egyptian Archaeology vol.14",
    "author": "",
    "year": "1928",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-h-7",
    "archiveId": "in.ernet.dli.2015.70991",
    "title": "Journal Of Egyptian Archaeology Vol.18",
    "author": "The Egypt Exploration Fund",
    "year": "1932",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-h-9",
    "archiveId": "cahiers-d-alexandrie-octobre-1963",
    "title": "Cahiers D' Alexandrie Octobre 1963",
    "author": "Radamis El-Lakany",
    "year": "1963",
    "language": "fr",
    "kind": "magazine"
  }
];

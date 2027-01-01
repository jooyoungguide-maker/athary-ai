export type PublicationKind = "book" | "magazine" | "newspaper" | "comic";

export interface EgyptPublication {
  id: string;
  archiveId: string;
  title: string;
  author: string;
  year?: string;
  language: "ar" | "en" | "fr";
  kind: "magazine" | "newspaper" | "comic";
}

/**
 * Curated open-access archaeology magazines, historical discovery newspapers,
 * and illustrated Egyptology comics/stories served strictly through Athary AI.
 */
export const EGYPT_MAGAZINES: EgyptPublication[] = [
  {
    "id": "mg-1",
    "archiveId": "the-journal-of-egyptian-archaeology-volume-39",
    "title": "The Journal of Egyptian Archaeology",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-2",
    "archiveId": "in.gov.ignca.26512",
    "title": "Journal of Egyptian Archaeology vol.3",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-3",
    "archiveId": "in.gov.ignca.26511",
    "title": "Journal of Egyptian Archaeology vol.2",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-4",
    "archiveId": "in.ernet.dli.2015.70987",
    "title": "Journal Of Egyptian Archaeology Vol.14",
    "author": "The Egypt Exploration Fund",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-5",
    "archiveId": "in.ernet.dli.2015.533336",
    "title": "Journal Of Egyptian Archaeology Vol.35",
    "author": "The Egypt Exploration Fund",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-6",
    "archiveId": "in.ernet.dli.2015.533327",
    "title": "Journal Of Egyptian Archaeology Vol.25",
    "author": "The Egypt Exploration Fund",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-7",
    "archiveId": "in.gov.ignca.26513",
    "title": "Journal of Egyptian Archaeology vol.4",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-8",
    "archiveId": "in.ernet.dli.2015.70995",
    "title": "Journal Of Egyptian Archaeology Vol.21",
    "author": "The Egypt Exploration Fund",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-9",
    "archiveId": "in.ernet.dli.2015.70978",
    "title": "Journal Of Egyptian Archaeology Vol.6",
    "author": "The Egypt Exploration Fund",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-10",
    "archiveId": "in.ernet.dli.2015.70997",
    "title": "Journal Of Egyptian Archaeology Vol.23",
    "author": "The Egypt Exploration Fund",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-11",
    "archiveId": "in.ernet.dli.2015.70984",
    "title": "Journal Of Egyptian Archaeology Vol.11",
    "author": "The Egypt Exploration Fund",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-12",
    "archiveId": "in.ernet.dli.2015.70996",
    "title": "Journal Of Egyptian Archaeology Vol.22",
    "author": "The Egypt Exploration Fund",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-13",
    "archiveId": "in.gov.ignca.26525",
    "title": "Journal of Egyptian Archaeology vol.16",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-14",
    "archiveId": "in.ernet.dli.2015.70980",
    "title": "Journal Of Egyptian Archaeology Vol.8",
    "author": "The Egypt Exploration Fund",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-15",
    "archiveId": "in.gov.ignca.26527",
    "title": "Journal of Egyptian Archaeology vol.18",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-16",
    "archiveId": "in.ernet.dli.2015.70998",
    "title": "Journal Of Egyptian Archaeology Vol.24",
    "author": "The Egypt Exploration Fund",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-17",
    "archiveId": "in.ernet.dli.2015.70993",
    "title": "Journal Of Egyptian Archaeology Vol.19",
    "author": "The Egypt Exploration Fund",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-18",
    "archiveId": "in.gov.ignca.26529",
    "title": "Journal of Egyptian Archaeology vol.20",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-19",
    "archiveId": "in.ernet.dli.2015.533329",
    "title": "Journal Of Egyptian Archaeology Vol.27",
    "author": "The Egypt Exploration Fund",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-20",
    "archiveId": "in.ernet.dli.2015.70988",
    "title": "Journal Of Egyptian Archaeology Vol.15",
    "author": "The Egypt Exploration Fund",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-21",
    "archiveId": "in.ernet.dli.2015.70990",
    "title": "Journal Of Egyptian Archaeology Vol.17",
    "author": "The Egypt Exploration Fund",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-22",
    "archiveId": "in.ernet.dli.2015.70986",
    "title": "Journal Of Egyptian Archaeology Vol.13",
    "author": "The Egypt Exploration Fund",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-23",
    "archiveId": "in.ernet.dli.2015.70983",
    "title": "Journal Of Egyptian Archaeology Vol.10",
    "author": "The Egypt Exploration Fund",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-24",
    "archiveId": "in.ernet.dli.2015.70977",
    "title": "Journal Of Egyptian Archaeology Vol.5",
    "author": "The Egypt Exploration Fund",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-25",
    "archiveId": "in.ernet.dli.2015.70979",
    "title": "Journal Of Egyptian Archaeology Vol.7",
    "author": "The Egypt Exploration Fund",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-26",
    "archiveId": "in.ernet.dli.2015.533335",
    "title": "Journal Of Egyptian Archaeology Vol.34",
    "author": "The Egypt Exploration Fund",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-27",
    "archiveId": "in.ernet.dli.2015.70982",
    "title": "Journal Of Egyptian Archaeology Vol.9",
    "author": "The Egypt Exploration Fund",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-28",
    "archiveId": "in.gov.ignca.40597",
    "title": "Journal of Egyptian archaeology vol.42",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-29",
    "archiveId": "in.gov.ignca.40588",
    "title": "Journal of Egyptian archaeology vol.33",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-30",
    "archiveId": "in.ernet.dli.2015.70985",
    "title": "Journal Of Egyptian Archaeology Vol.12",
    "author": "The Egypt Exploration Fund",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-31",
    "archiveId": "in.gov.ignca.40594",
    "title": "Journal of Egyptian archaeology vol.39",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-32",
    "archiveId": "in.ernet.dli.2015.533328",
    "title": "Journal Of Egyptian Archaeology Vol.26",
    "author": "The Egypt Exploration Fund",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-33",
    "archiveId": "in.gov.ignca.40591",
    "title": "Journal of Egyptian archaeology vol.36",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-34",
    "archiveId": "in.ernet.dli.2015.533330",
    "title": "Journal Of Egyptian Archaeology Vol.30",
    "author": "The Egypt Exploration Fund",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-35",
    "archiveId": "in.gov.ignca.40595",
    "title": "Journal of Egyptian archaeology vol.40",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-36",
    "archiveId": "in.gov.ignca.40586",
    "title": "Journal of Egyptian archaeology vol.31",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-37",
    "archiveId": "in.gov.ignca.40599",
    "title": "Journal of Egyptian archaeology vol.44",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-38",
    "archiveId": "in.gov.ignca.40600",
    "title": "Journal of Egyptian archaeology vol.45",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-39",
    "archiveId": "in.gov.ignca.40601",
    "title": "Journal of Egyptian archaeology vol.46",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-40",
    "archiveId": "in.gov.ignca.40587",
    "title": "Journal of Egyptian archaeology vol.32",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-41",
    "archiveId": "in.gov.ignca.40584",
    "title": "Journal of Egyptian archaeology vol.29",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-42",
    "archiveId": "in.gov.ignca.40592",
    "title": "The Journal of Egyptian Archaeology Vol_37",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-43",
    "archiveId": "in.gov.ignca.40583",
    "title": "Journal of Egyptian archaeology vol.28",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-44",
    "archiveId": "the-myth-of-horus-at-edfu-ii.-c.-the-triumph-of-horus-over-his-enemies-a-sacred-",
    "title": "The Myth Of Horus At Edfu II : The Triumph Of Horus Over His Enemies, A Sacred Drama (all Volumes) by A. M. Blackman And H. W. Fairman - The Journal Of Egyptian Archaeology ( 1942 ",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-45",
    "archiveId": "TheJournalOfEgyptianArchaeologyHatshepsutAndHerFatherMentuhotpeII",
    "title": "The Journal Of Egyptian Archaeology= Hatshepsut And Her Father Mentuhotpe II",
    "author": "khaled_gamelyan_2",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-46",
    "archiveId": "the-cult-of-the-sun-and-the-cult-of-the-dead-in-egypt-w.-j.-perry-the-journal-of",
    "title": "The Cult Of The Sun And The Cult Of The Dead In Egypt - W. J. Perry (The Journal Of Egyptian Archaeology 1925 Oct Vol. 11 Iss. 3 4)",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-47",
    "archiveId": "dli.ministry.15441",
    "title": "The journal of Egyptian Archaeology, volume 50 December 1964",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-48",
    "archiveId": "annalesduservice08egypuoft",
    "title": "Annales du Service des antiquités de l'Egypte",
    "author": "Egypt. Maslahat al-Athar",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-49",
    "archiveId": "AnnalesDuServiceDesAntiquitsDeLegyptevolume1",
    "title": "Annales du Service des antiquités de l'Egypte (Volume 1)",
    "author": "Egypt. Maslahat al-Athar; Institut français d'archéologie orientale du Caire",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-50",
    "archiveId": "bulletindelinst04inst",
    "title": "Bulletin de l'Institut français d'archéologie orientale",
    "author": "Institut français d'archéologie orientale du Caire",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-51",
    "archiveId": "ASAE-70-1984-85",
    "title": "Vol 70: Annales du Service des Antiquités de l'Egypte (1984-1985)",
    "author": "Organisation des Antiquités égyptiennes",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-52",
    "archiveId": "ASAE-44-1944",
    "title": "Vol 44: Annales du Service des Antiquités de l'Égypte (1944)",
    "author": "Service des Antiquités de l'Égypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-53",
    "archiveId": "ASAE-71-1987",
    "title": "Vol 71: Annales du Service des Antiquités de l'Egypte (1987)",
    "author": "Organisation des Antiquités égyptiennes",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-54",
    "archiveId": "ASAE-69-1983",
    "title": "Vol 69: Annales du Service des Antiquités de l'Egypte (1983)",
    "author": "Annales du Service des Antiquités de l'Égypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-55",
    "archiveId": "ASAE-55.2-1958",
    "title": "Vol 55, Fasc 2: Annales du Service des Antiquités de l'Égypte (1958)",
    "author": "Service des Antiquités de l'Égypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-56",
    "archiveId": "ASAE-33-1933",
    "title": "Vol 33: Annales du Service des Antiquités de l'Égypte (1933)",
    "author": "Service des Antiquités de l'Égypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-57",
    "archiveId": "ASAE-46-1947",
    "title": "Vol 46: Annales du Service des Antiquités de l'Égypte (1947)",
    "author": "Service des Antiquités de l'Égypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-58",
    "archiveId": "ASAE-51-1951",
    "title": "Vol 51: Annales du Service des Antiquités de l'Égypte (1951)",
    "author": "Service des Antiquités de l'Égypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-59",
    "archiveId": "ASAE-56-1959",
    "title": "Vol 56: Annales du Service des Antiquités de l'Égypte (1959)",
    "author": "Service des Antiquités de l'Égypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-60",
    "archiveId": "ASAE-40-1-1940",
    "title": "Vol 40, fasc. 1: Annales du Service des Antiquités de l'Égypte (1940)",
    "author": "Service des Antiquités de l'Égypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-61",
    "archiveId": "ASAE-63-1979",
    "title": "Vol 63: Annales du Service des Antiquités de l'Egypte (1979)",
    "author": "Service des Antiquités de l'Egypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-62",
    "archiveId": "ASAE-60-1968",
    "title": "Vol 60: Annales du Service des Antiquités de l'Egypte (1968)",
    "author": "Service des Antiquités de l'Egypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-63",
    "archiveId": "TradCatalogueGnnralASAE",
    "title": "Trad, May - Varia Musée du Caire Journal d'Entrée et Catalogue Général ASAE 70 p.351-357 (1985)",
    "author": "SCA",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-64",
    "archiveId": "ASAE-62-1977",
    "title": "Vol 62: Annales du Service des Antiquités de l'Egypte (1977)",
    "author": "Service des Antiquités de l'Egypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-65",
    "archiveId": "ASAE-67-1988",
    "title": "Vol 67: Annales du Service des Antiquités de l'Egypte (1988)",
    "author": "Service des Antiquités de l'Egypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-66",
    "archiveId": "ASAE-61-1973",
    "title": "Vol 61: Annales du Service des Antiquités de l'Egypte (1973)",
    "author": "Service des Antiquités de l'Egypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-67",
    "archiveId": "ASAE-37-1937",
    "title": "Vol 37: Annales du Service des Antiquités de l'Égypte (1937)",
    "author": "Service des Antiquités de l'Égypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-68",
    "archiveId": "ASAE-58-1964",
    "title": "Vol 58: Annales du Service des Antiquités de l'Égypte (1964)",
    "author": "Service des Antiquités de l'Égypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-69",
    "archiveId": "ASAE-27-1927",
    "title": "Vol 27: Annales du Service des Antiquités de l'Égypte (1927)",
    "author": "Service des Antiquités de l'Égypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-70",
    "archiveId": "ASAE-52.1-1952",
    "title": "Vol 52, Fasc 1: Annales du Service des Antiquités de l'Egypte (1952)",
    "author": "Service des Antiquités de l'Egypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-71",
    "archiveId": "ASAE-59-1966",
    "title": "Vol 59: Annales du Service des Antiquités de l'Égypte (1966)",
    "author": "Service des Antiquités de l'Égypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-72",
    "archiveId": "ASAE-53.1-1955",
    "title": "Vol 53, Fasc 1: Annales du Service des Antiquités de l'Egypte (1955)",
    "author": "Service des Antiquités de l'Egypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-73",
    "archiveId": "ASAE-48-1948",
    "title": "Vol 48: Annales du Service des Antiquités de l'Égypte (1948)",
    "author": "Service des Antiquités de l'Égypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-74",
    "archiveId": "ASAE-47-1947",
    "title": "Vol 47: Annales du Service des Antiquités de l'Égypte (1947)",
    "author": "Service des Antiquités de l'Égypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-75",
    "archiveId": "ASAE-53.2-1955",
    "title": "Vol 53, Fasc 2: Annales du Service des Antiquités de l'Egypte (1955)",
    "author": "Service des Antiquités de l'Egypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-76",
    "archiveId": "annalesduservice18egyp",
    "title": "Vol 18: Annales du Service des Antiquités de l'Égypte (1919)",
    "author": "Service des Antiquités de l'Égypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-77",
    "archiveId": "ASAE-40-2-1940",
    "title": "Vol 40, fasc. 2: Annales du Service des Antiquités de l'Égypte (1940)",
    "author": "Service des Antiquités de l'Égypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-78",
    "archiveId": "ASAE-54.1-1956",
    "title": "Vol 54, Fasc 1: Annales du Service des Antiquités de l'Égypte (1956)",
    "author": "Service des Antiquités de l'Égypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-79",
    "archiveId": "ASAE-64-1981",
    "title": "Vol 64: Annales du Service des Antiquités de l'Egypte (1981)",
    "author": "Service des Antiquités de l'Egypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-80",
    "archiveId": "ASAE-23-1923",
    "title": "Vol 23: Annales du Service des Antiquités de l'Égypte (1923)",
    "author": "Service des Antiquités de l'Égypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-81",
    "archiveId": "ASAE-55.1-1958",
    "title": "Vol 55, Fasc 1: Annales du Service des Antiquités de l'Égypte (1958)",
    "author": "Service des Antiquités de l'Égypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-82",
    "archiveId": "ASAE-54.2-1957",
    "title": "Vol 54, Fasc 2: Annales du Service des Antiquités de l'Égypte (1957)",
    "author": "Service des Antiquités de l'Égypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-83",
    "archiveId": "ASAE-50-1950",
    "title": "Vol 50: Annales du Service des Antiquités de l'Égypte (1950)",
    "author": "Service des Antiquités de l'Égypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-84",
    "archiveId": "ASAE-30-1930",
    "title": "Vol 30: Annales du Service des Antiquités de l'Égypte (1930)",
    "author": "Service des Antiquités de l'Égypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-85",
    "archiveId": "ASAE-31-1931",
    "title": "Vol 31: Annales du Service des Antiquités de l'Égypte (1931)",
    "author": "Service des Antiquités de l'Égypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-86",
    "archiveId": "ASAE-57-1962",
    "title": "Vol 57: Annales du Service des Antiquités de l'Égypte (1962)",
    "author": "Service des Antiquités de l'Égypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-87",
    "archiveId": "ASAE-42-1943",
    "title": "Vol 42: Annales du Service des Antiquités de l'Égypte (1943)",
    "author": "Service des Antiquités de l'Égypte",
    "language": "fr",
    "kind": "magazine"
  },
  {
    "id": "mg-88",
    "archiveId": "All_About_History_Book_of_Ancient_Egypt",
    "title": "All About History Book of Ancient Egypt",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-89",
    "archiveId": "all-about-history-book-of-ancient-egypt-2nd-edition-2016",
    "title": "All About History - Book of Ancient Egypt - 2nd Edition 2016",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-90",
    "archiveId": "all-about-history-book-of-ancient-egypt-2015-images",
    "title": "All About History - Ancient Egypt - 2015",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-91",
    "archiveId": "raqib-ala-ahdath-misr",
    "title": "رقيب على أحداث مصر.. حوليات مصر السياسية 1878 - 1882 - بطرس بطرس غالى",
    "author": "",
    "language": "ar",
    "kind": "magazine"
  },
  {
    "id": "mg-92",
    "archiveId": "20240819_20240819_0922",
    "title": "حوليات مصر السياسية",
    "author": "",
    "language": "ar",
    "kind": "magazine"
  },
  {
    "id": "mg-93",
    "archiveId": "AAlexandrina-132724",
    "title": "132724_رقيب_على_احداث_مصر_حوليات_مصر_السياسية_1878_1882",
    "author": "\"شاروبيم، ميخائيل\"",
    "language": "ar",
    "kind": "magazine"
  },
  {
    "id": "mg-94",
    "archiveId": "AAlexandrina-038821",
    "title": "038821_رقيب_على_احداث_مصر_حوليات_مصر_السياسية_1878_1882",
    "author": "\"شاروبيم، ميخائيل\"",
    "language": "ar",
    "kind": "magazine"
  },
  {
    "id": "mg-95",
    "archiveId": "proceedingssoci04archgoog",
    "title": "Proceedings of the Society of Biblical Archaeology",
    "author": "Society of Biblical Archæology (London, England)",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-96",
    "archiveId": "ProceedingsOfTheSocietyOfBiblicalArchaeologyVol101888",
    "title": "Proceedings Of The Society Of Biblical Archaeology Vol 10 1888",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-97",
    "archiveId": "ProceedingsOfTheSocietyOfBiblicalArchaeologyVol241902",
    "title": "Proceedings Of The Society Of Biblical Archaeology Vol 24 1902",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-98",
    "archiveId": "ProceedingsOfTheSocietyOfBiblicalArchaeologyVol231901",
    "title": "Proceedings Of The Society Of Biblical Archaeology Vol 23 1901",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-99",
    "archiveId": "ProceedingsOfTheSocietyOfBiblicalArchaeologyVol291907",
    "title": "Proceedings Of The Society Of Biblical Archaeology Vol 29 1907",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-100",
    "archiveId": "ProceedingsOfTheSocietyOfBiblicalArchaeologyVol221900",
    "title": "Proceedings Of The Society Of Biblical Archaeology Vol 22 1900",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-101",
    "archiveId": "ProceedingsOfTheSocietyOfBiblicalArchaeologyVol251903",
    "title": "Proceedings Of The Society Of Biblical Archaeology Vol 25 1903",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-102",
    "archiveId": "ProceedingsOfTheSocietyOfBiblicalArchaeologyVol191897",
    "title": "Proceedings Of The Society Of Biblical Archaeology Vol 19 1897",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-103",
    "archiveId": "ProceedingsOfTheSocietyOfBiblicalArchaeologyVol181896",
    "title": "Proceedings Of The Society Of Biblical Archaeology Vol 18 1896",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-104",
    "archiveId": "ProceedingsOfTheSocietyOfBiblicalArchaeologyVol031874",
    "title": "Proceedings Of The Society Of Biblical Archaeology Vol 03 1874",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-105",
    "archiveId": "ProceedingsOfTheSocietyOfBiblicalArchaeologyVol051877",
    "title": "Proceedings Of The Society Of Biblical Archaeology Vol 05 1877",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-106",
    "archiveId": "ProceedingsOfTheSocietyOfBiblicalArchaeologyVol011872",
    "title": "Proceedings Of The Society Of Biblical Archaeology Vol 01 1872",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-107",
    "archiveId": "ProceedingsOfTheSocietyOfBiblicalArchaeologyVol301908",
    "title": "Proceedings Of The Society Of Biblical Archaeology Vol 30 1908",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-108",
    "archiveId": "ProceedingsOfTheSocietyOfBiblicalArchaeologyVol171895",
    "title": "Proceedings Of The Society Of Biblical Archaeology Vol 17 1895",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-109",
    "archiveId": "ProceedingsOfTheSocietyOfBiblicalArchaeologyVol201898",
    "title": "Proceedings Of The Society Of Biblical Archaeology Vol 20 1898",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-110",
    "archiveId": "ProceedingsOfTheSocietyOfBiblicalArchaeologyVol271905",
    "title": "Proceedings Of The Society Of Biblical Archaeology Vol 27 1905",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-111",
    "archiveId": "ProceedingsOfTheSocietyOfBiblicalArchaeologyVol081886",
    "title": "Proceedings Of The Society Of Biblical Archaeology Vol 08 1886",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-112",
    "archiveId": "ProceedingsOfTheSocietyOfBiblicalArchaeologyVol041876",
    "title": "Proceedings Of The Society Of Biblical Archaeology Vol 04 1876",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-113",
    "archiveId": "ProceedingsOfTheSocietyOfBiblicalArchaeologyVol091887",
    "title": "Proceedings Of The Society Of Biblical Archaeology Vol 09 1887",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-114",
    "archiveId": "ProceedingsOfTheSocietyOfBiblicalArchaeologyVol281906",
    "title": "Proceedings Of The Society Of Biblical Archaeology Vol 28 1906",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-115",
    "archiveId": "ProceedingsOfTheSocietyOfBiblicalArchaeologyVol211899",
    "title": "Proceedings Of The Society Of Biblical Archaeology Vol 21 1899",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-116",
    "archiveId": "ProceedingsOfTheSocietyOfBiblicalArchaeologyVol261904",
    "title": "Proceedings Of The Society Of Biblical Archaeology Vol 26 1904",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-117",
    "archiveId": "ProceedingsOfTheSocietyOfBiblicalArchaeologyVol071885",
    "title": "Proceedings Of The Society Of Biblical Archaeology Vol 07 1885",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-118",
    "archiveId": "ProceedingsOfTheSocietyOfBiblicalArchaeologyVol021873",
    "title": "Proceedings Of The Society Of Biblical Archaeology Vol 02 1873",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-119",
    "archiveId": "ProceedingsOfTheSocietyOfBiblicalArchaeologyVol061884",
    "title": "Proceedings Of The Society Of Biblical Archaeology Vol 06 1884",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-120",
    "archiveId": "proceedings-of-the-society-of-biblical-archaeology-32-pages-21-to-40-by-alice-grenfell-1902",
    "title": "Proceedings Of The Society Of Biblical Archaeology volume 32 (Pages 21 To 40 By Alice Grenfell) 1902",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-121",
    "archiveId": "jstor-527433",
    "title": "Proceedings of the Society of Biblical Archæology",
    "author": "Harper, Robert Francis",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-122",
    "archiveId": "thoththehermes00boyluoft",
    "title": "Thoth, the Hermes of Egypt : a study of some aspects of theological thought in ancient Egypt",
    "author": "Boylan, Patrick",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-123",
    "archiveId": "ancientegy1920to23brituoft",
    "title": "Ancient Egypt",
    "author": "British School of Archaeology in Egypt",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-124",
    "archiveId": "cu31924091207393",
    "title": "Popular stories of ancient Egypt",
    "author": "Maspero, G. (Gaston), 1846-1916",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-125",
    "archiveId": "rsarchitectureof00belluoft",
    "title": "The architecture of ancient Egypt; a historical outline",
    "author": "Bell, Edward, 1844-1926",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-126",
    "archiveId": "artinancientegyp01perr",
    "title": "A history of art in ancient Egypt",
    "author": "Perrot, Georges, 1832-1914",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-127",
    "archiveId": "the-complete-gods-and-goddesses-of-ancient-egypt_202502",
    "title": "The Complete Gods And Goddesses of Ancient Egypt",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-128",
    "archiveId": "in.gov.ignca.1922",
    "title": "Her-Bak Chick Pea (the living face of Ancient Egypt)",
    "author": "Lubicz, Isha Schwaller de",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-129",
    "archiveId": "exploring-religion-in-ancient-egypt_202012",
    "title": "Exploring Religion In Ancient Egypt (1st Edition)",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-130",
    "archiveId": "architechture-and-mathematics-in-ancient-egypt-corianna-rossi-2003",
    "title": "Architechture And Mathematics In Ancient Egypt Corianna Rossi ( 2003)",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-131",
    "archiveId": "Ancient_Egypt_March_2015_UK",
    "title": "Ancient Egypt March 2015 UK",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-132",
    "archiveId": "newlightonancien00maspuoft",
    "title": "New light on ancient Egypt",
    "author": "Maspero, G. (Gaston), 1846-1916",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-133",
    "archiveId": "in.gov.ignca.34006",
    "title": "Ancient Egypt vol.1",
    "author": "Petrie, Flinders",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-134",
    "archiveId": "in.gov.ignca.34008",
    "title": "Ancient Egypt vol.3",
    "author": "Petrie, Flinders",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-135",
    "archiveId": "in.gov.ignca.34007",
    "title": "Ancient Egypt vol.2",
    "author": "Petrie, Flinders",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-136",
    "archiveId": "in.ernet.dli.2015.24527",
    "title": "Myths And Legends Of Ancient Egypt",
    "author": "Spence, Lewis",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-137",
    "archiveId": "notesforniletoge00rawniala",
    "title": "Notes for the Nile : together with a metrical rendering of the hymns of ancient Egypt and of the precepts of Ptah-hotep (the oldest book in the world)",
    "author": "Rawnsley, H. D. (Hardwicke Drummond), 1851-1920",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-138",
    "archiveId": "Lucas1930IncenseEgypt",
    "title": "Cosmetics, Perfumes and Incense in Ancient Egypt",
    "author": "A. Lucas",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-139",
    "archiveId": "lifeinancientegy00masp",
    "title": "Life in ancient Egypt and Assyria",
    "author": "Maspero, G. (Gaston), 1846-1916",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-140",
    "archiveId": "in.ernet.dli.2015.107212",
    "title": "Ancient Egypt Vol.7",
    "author": "Petrie, Flinders",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-141",
    "archiveId": "tourstoryofancie00couprich",
    "title": "The tour : a story of ancient Egypt",
    "author": "Couperus, Louis, 1863-1923",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-142",
    "archiveId": "ancientegyptits00britgoog",
    "title": "Ancient Egypt; its culture and history",
    "author": "White, Jon Ewbank Manchip, 1924-",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-143",
    "archiveId": "in.gov.ignca.34010",
    "title": "Ancient Egypt vol.5",
    "author": "Petrie, Flinders",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-144",
    "archiveId": "robins-g.-women-in-ancient-egypt-london-british-museum-press-1998",
    "title": "Robins, G., “ Women In Ancient Egypt”, London, British Museum Press, ( 1998)",
    "author": "",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-145",
    "archiveId": "in.gov.ignca.34013",
    "title": "Ancient Egypt vol.8",
    "author": "Petrie, Flinders",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-146",
    "archiveId": "in.gov.ignca.34011",
    "title": "Ancient Egypt vol.6",
    "author": "Petrie, Flinders",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-147",
    "archiveId": "in.ernet.dli.2015.282773",
    "title": "School Life In Ancient Egypt",
    "author": "W M Flinders",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-148",
    "archiveId": "in.gov.ignca.34014",
    "title": "Ancient Egypt vol.9",
    "author": "Petrie, Flinders",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-149",
    "archiveId": "jstor-1133281",
    "title": "Sex Morals and the Law in Ancient Egypt and Babylon",
    "author": "Reynolds, James Bronson",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-150",
    "archiveId": "in.ernet.dli.2015.171965",
    "title": "Religious Life In Ancient Egypt",
    "author": "Flinders Petrie",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-151",
    "archiveId": "in.ernet.dli.2015.277176",
    "title": "Social life in ancient Egypt",
    "author": "Petrie, W.M. Flinders",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-152",
    "archiveId": "the-essence-and-use-of-perfume-in-ancient-egypt",
    "title": "The Essence And Use Of Perfume In Ancient Egypt",
    "author": "Sheila Ann Byl",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-153",
    "archiveId": "jstor-197158",
    "title": "The Condition of Woman in Ancient Egypt",
    "author": "Dickerman, Lysander",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-154",
    "archiveId": "jstor-528540",
    "title": "Environmental Influences in the Agriculture of Ancient Egypt",
    "author": "Rolfe, Deette",
    "language": "en",
    "kind": "magazine"
  },
  {
    "id": "mg-155",
    "archiveId": "in.ernet.dli.2015.282977",
    "title": "The Architecture Of Ancient Egypt",
    "author": "Charles Whittingham And Co. London",
    "language": "en",
    "kind": "magazine"
  }
];

export const EGYPT_NEWSPAPERS: EgyptPublication[] = [
  {
    "id": "nw-1",
    "archiveId": "archaeological-institute-rochester-illustratedlondov-43lond",
    "title": "Archaeological Institute Rochester Meeting 1863 Illustrated London News",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-2",
    "archiveId": "AlAhram1998EgyptArabic",
    "title": "Al-Ahram , 1998, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-3",
    "archiveId": "AlAhram1996EgyptArabic",
    "title": "Al-Ahram , 1996, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-4",
    "archiveId": "AlAhram1999EgyptArabic",
    "title": "Al-Ahram , 1999, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-5",
    "archiveId": "AlAhram1995EgyptArabic",
    "title": "Al-Ahram , 1995, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-6",
    "archiveId": "AlAhram1984EgyptArabic",
    "title": "Al-Ahram , 1984, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-7",
    "archiveId": "AlAhram1994EgyptArabic",
    "title": "Al-Ahram , 1994, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-8",
    "archiveId": "AlAhram1997EgyptArabic",
    "title": "Al-Ahram , 1997, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-9",
    "archiveId": "AlAhram1964EgyptArabic",
    "title": "Al-Ahram , 1964, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-10",
    "archiveId": "AlAhram1966EgyptArabic",
    "title": "Al-Ahram , 1966, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-11",
    "archiveId": "AlAhram1986EgyptArabic",
    "title": "Al-Ahram , 1986, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-12",
    "archiveId": "AlAhram1988EgyptArabic",
    "title": "Al-Ahram , 1988, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-13",
    "archiveId": "AlAhram1989EgyptArabic",
    "title": "Al-Ahram , 1989, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-14",
    "archiveId": "AlAhram1993EgyptArabic",
    "title": "Al-Ahram , 1993, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-15",
    "archiveId": "AlAhram1992EgyptArabic",
    "title": "Al-Ahram , 1992, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-16",
    "archiveId": "AlAhram1991EgyptArabic",
    "title": "Al-Ahram , 1991, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-17",
    "archiveId": "AlAhram1990EgyptArabic",
    "title": "Al-Ahram , 1990, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-18",
    "archiveId": "AlAhram1965EgyptArabic",
    "title": "Al-Ahram , 1965, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-19",
    "archiveId": "AlAhram1978EgyptArabic",
    "title": "Al-Ahram , 1978, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-20",
    "archiveId": "AlAhram1969EgyptArabic",
    "title": "Al-Ahram , 1969, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-21",
    "archiveId": "AlAhram1983EgyptArabic",
    "title": "Al-Ahram , 1983, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-22",
    "archiveId": "AlAhram1987EgyptArabic",
    "title": "Al-Ahram , 1987, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-23",
    "archiveId": "AlAhram1972EgyptArabic",
    "title": "Al-Ahram , 1972, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-24",
    "archiveId": "AlAhram1976EgyptArabic",
    "title": "Al-Ahram , 1976, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-25",
    "archiveId": "AlAhram1973EgyptArabic",
    "title": "Al-Ahram , 1973, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-26",
    "archiveId": "AlAhram1968EgyptArabic",
    "title": "Al-Ahram , 1968, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-27",
    "archiveId": "AlAhram1979EgyptArabic",
    "title": "Al-Ahram , 1979, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-28",
    "archiveId": "AlAhram1975EgyptArabic",
    "title": "Al-Ahram , 1975, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-29",
    "archiveId": "AlAhram1977EgyptArabic",
    "title": "Al-Ahram , 1977, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-30",
    "archiveId": "AlAhram1971EgyptArabic",
    "title": "Al-Ahram , 1971, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-31",
    "archiveId": "AlAhram1967EgyptArabic",
    "title": "Al-Ahram , 1967, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-32",
    "archiveId": "AlAhram1985EgyptArabic",
    "title": "Al-Ahram , 1985, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-33",
    "archiveId": "AlAhram1970EgyptArabic",
    "title": "Al-Ahram , 1970, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-34",
    "archiveId": "1226_20201218",
    "title": "الأهرام الرياضى",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-35",
    "archiveId": "AlAhram1996EgyptEnglish",
    "title": "Al-Ahram Weekly , 1996, Egypt, English",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-36",
    "archiveId": "AlAhram1974EgyptArabic",
    "title": "Al-Ahram , 1974, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-37",
    "archiveId": "Al-Ahram-1892-Egypt-Arabic",
    "title": "Al-Ahram, 1892, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-38",
    "archiveId": "Al-Ahram-1890-Egypt-Arabic",
    "title": "Al-Ahram, 1890, Egypt, Arabic",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-39",
    "archiveId": "2-1969_202204",
    "title": "الأهرام",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-40",
    "archiveId": "muhakamat-althawra-ahram",
    "title": "محكمة الثورة 1953 - صحيفة الأهرام",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-41",
    "archiveId": "Al-Ahram-1876-Egypt-Arabic",
    "title": "Al Ahram, 1, Aug, 05, 1876, Egypt(ar)",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-42",
    "archiveId": "20210102_20210102_2030",
    "title": "متون الأهرام المصرية القديمة",
    "author": "ر. و. فولكنر و سيث كيرت",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-43",
    "archiveId": "1979-april-15",
    "title": "جريدة الأهرام",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-44",
    "archiveId": "174811",
    "title": "مجلة- الأهرام العربى",
    "author": "جروب مجلات قديمة -تلجرام",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-45",
    "archiveId": "20240616_20240616_1615",
    "title": "‏‏‏‏أنوار علوي الأجرام في الكشف عن أسرار الأهرام",
    "author": "محمد بن عبدالعزيز الحسيني الإدريسي",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-46",
    "archiveId": "pyramids-builders",
    "title": "بناة الأهرام - زاهى حواس",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-47",
    "archiveId": "1_20210520_20210520_1531",
    "title": "الأهرام ديوان الحياة المعاصرة يونان لبيب رزق ج 1♦",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-48",
    "archiveId": "alahram-Diwan-Alhayah",
    "title": "الأهرام ديوان الحياة المعاصرة - يونان لبيب رزق",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-49",
    "archiveId": "30_20230926",
    "title": "Al-Ahram, 1961, Egypt.",
    "author": "Al-Ahram newspapers_miscellaneous; newspapers",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-50",
    "archiveId": "mahkamat-alghadar-ahram",
    "title": "محكمة الغدر - صحيفة الأهرام",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-51",
    "archiveId": "alahram12123",
    "title": "Al Ahram 12 12 3",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-52",
    "archiveId": "mahkamet-alshaeb-Ahram",
    "title": "محكمة الشعب - صحيفة الأهرام",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-53",
    "archiveId": "egyptian-gazette-1902-04-03",
    "title": "Egyptian Gazette (1902-04-03)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-54",
    "archiveId": "egyptian-gazette-1906-11-01",
    "title": "Egyptian Gazette (1906-11-01)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-55",
    "archiveId": "ezzeldin-shawkat-al-ahram-archive-1971-1977-copy",
    "title": "Ezzeldin Shawkat - Al-Ahram Articles Archive 1971-1977",
    "author": "Ezzeldin Shawkat",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-56",
    "archiveId": "3_20200802_20200802_2146",
    "title": "الأهرام ديوان الحياة المعاصرة يونان لبيب رزق ج 3",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-57",
    "archiveId": "0424p.d.f399",
    "title": "0424 الانسحاب الإسرائيلي من سينا من إصدار مركز الدراسات السياسية والاستراتيجية الأهرام P.d.f كتاب 399",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-58",
    "archiveId": "20210527",
    "title": "رسائل بريد الأهرام والصحف والمجلات الأخرى",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-59",
    "archiveId": "20210306_20210306_2110",
    "title": "إخراج الأهرام الدولي",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-60",
    "archiveId": "1989-1998",
    "title": "السودان في صحيفة الأهرام القاهرية دراسة حالة العلاقات السودانية المصرية 1989 1998م",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-61",
    "archiveId": "2_20200802_20200802_2149",
    "title": "الأهرام ديوان الحياة المعاصرة يونان لبيب رزق ج 2☺♣",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-62",
    "archiveId": "2002-motonAlahram-alghetani",
    "title": "متون الأهرام",
    "author": "جمال الغيطاني",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-63",
    "archiveId": "20220816_20220816_1733",
    "title": "الأهرام في كتب التراث",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-64",
    "archiveId": "elhilalymohamad_gmail_20180207_0525",
    "title": "الجيزة في الألفية الاولى قبل الميلاد حول معبد إيزيس سيدة الأهرام",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-65",
    "archiveId": "egyptian-gazette-1907-04-10",
    "title": "Egyptian Gazette (1907-04-10)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-66",
    "archiveId": "76057foulabook.com",
    "title": "متون الأهرام 76057 Foulabook.com",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-67",
    "archiveId": "egyptian-gazette-1938-05-19",
    "title": "Egyptian Gazette (1938-05-19)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-68",
    "archiveId": "egyptian-gazette-1906-01-15",
    "title": "Egyptian Gazette (1906-01-15)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-69",
    "archiveId": "egyptian-gazette-1907-12-16",
    "title": "Egyptian Gazette (1907-12-16)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-70",
    "archiveId": "egyptian-gazette-1907-09-30",
    "title": "Egyptian Gazette (1907-09-30)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-71",
    "archiveId": "egyptian-gazette-1907-02-19",
    "title": "Egyptian Gazette (1907-02-19)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-72",
    "archiveId": "egyptian-gazette-1906-10-03",
    "title": "Egyptian Gazette (1906-10-03)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-73",
    "archiveId": "egyptian-gazette-1904-11-25",
    "title": "Egyptian Gazette (1904-11-25)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-74",
    "archiveId": "egyptian-gazette-1904-11-05",
    "title": "Egyptian Gazette (1904-11-05)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-75",
    "archiveId": "egyptian-gazette-1905-11-27",
    "title": "Egyptian Gazette (1905-11-27)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-76",
    "archiveId": "egyptian-gazette-1905-06-20",
    "title": "Egyptian Gazette (1905-06-20)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-78",
    "archiveId": "egyptian-gazette-1906-11-09",
    "title": "Egyptian Gazette (1906-11-09)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-79",
    "archiveId": "egyptian-gazette-1907-03-05",
    "title": "Egyptian Gazette (1907-03-05)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-80",
    "archiveId": "themillionaireandthemummiestheodoredavissgildedageinthevalleyofthekingsst.martin",
    "title": "The Millionaire And The Mummies Theodore Davis's Gilded Age In The Valley Of The Kings St. Martin's Press John M. Adams ( 2013)",
    "author": "elgamelyan",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-82",
    "archiveId": "the-republic-of-plato-oxford-university-press",
    "title": "The Republic of Plato Oxford University Press)",
    "author": "Brother Elias",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-83",
    "archiveId": "ancient-greek-literature-1945",
    "title": "Ancient Greek Literature (1945) Oxford University Press",
    "author": "Brother Elias",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-84",
    "archiveId": "1976-11-museum-news",
    "title": "Museum News, November/December 1976",
    "author": "American Association of Museums",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-85",
    "archiveId": "NPDP19280308",
    "title": "Hong Kong Daily Press 1928-03-08",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-86",
    "archiveId": "NPDP19261230",
    "title": "Hong Kong Daily Press 1926-12-30",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-87",
    "archiveId": "NPDP19240202",
    "title": "Hong Kong Daily Press 1924-02-02",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-88",
    "archiveId": "IMT_1928020301",
    "title": "Irma times (1928-02-03)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-89",
    "archiveId": "CHC_1931040201",
    "title": "The Champion chronicle (1931-04-02)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-90",
    "archiveId": "NPDP19270711",
    "title": "Hong Kong Daily Press 1927-07-11",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-91",
    "archiveId": "NPDP18860814",
    "title": "Hong Kong Daily Press 1886-08-14",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-92",
    "archiveId": "CHC_1925091001",
    "title": "The Champion chronicle (1925-09-10)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-93",
    "archiveId": "IMT_1923070601",
    "title": "Irma times (1923-07-06)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-94",
    "archiveId": "IMT_1923120701",
    "title": "Irma times (1923-12-07)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-95",
    "archiveId": "NPDP19261214",
    "title": "Hong Kong Daily Press 1926-12-14",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-96",
    "archiveId": "CBC_1936042301",
    "title": "The Carbon chronicle (1936-04-23)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-97",
    "archiveId": "CHC_1928011201",
    "title": "The Champion chronicle (1928-01-12)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-98",
    "archiveId": "NPDP19250106",
    "title": "Hong Kong Daily Press 1925-01-06",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-99",
    "archiveId": "NPDP19270305",
    "title": "Hong Kong Daily Press 1927-03-05",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-100",
    "archiveId": "CHC_1925111901",
    "title": "The Champion chronicle (1925-11-19)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-101",
    "archiveId": "CFC_1947013101",
    "title": "Crossfield chronicle (1947-01-31)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-102",
    "archiveId": "WKT_1931040201",
    "title": "The Wetaskiwin times (1931-04-02)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-103",
    "archiveId": "CFB_1934011101",
    "title": "The Crossfield chronicle (1934-01-11)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-104",
    "archiveId": "NPDP19351228",
    "title": "Hong Kong Daily Press 1935-12-28",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-105",
    "archiveId": "CBC_1950060801",
    "title": "The Carbon chronicle (1950-06-08)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-106",
    "archiveId": "CFA_1925092401",
    "title": "The chronicle (1925-09-24)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-107",
    "archiveId": "NPDP19230404",
    "title": "Hong Kong Daily Press 1923-04-04",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-108",
    "archiveId": "CBC_1934011801",
    "title": "The Carbon chronicle (1934-01-18)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-109",
    "archiveId": "1925-october-30-nile-letter-from-elsie-lincoln-benedict-montrose-daily-press",
    "title": "1925, October 30 – Nile Letter From Elsie Lincoln Benedict – Montrose Daily Press",
    "author": "Montrose Daily Press",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-110",
    "archiveId": "MCU_1923010401",
    "title": "The Macleod times and Macleod weekly news (1923-01-04)",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-111",
    "archiveId": "cu31924098810959",
    "title": "Coptic ostraca : from the collections of the Egypt Exploration Fund, the Cairo Museum and others",
    "author": "Crum, W. E. (Walter Ewing), 1865-1944, ed",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-112",
    "archiveId": "tomboftutankhame02cart",
    "title": "The tomb of Tut-ankh-Amen : discovered by the late Earl of Carnarvon and Howard Carter.",
    "author": "Carter, Howard, 1874-1939.",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-113",
    "archiveId": "cu31924028671299",
    "title": "Excavations at Saqqara, 1911-12: the tomb of Hesy",
    "author": "Quibell, James Edward, 1867-1935",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-114",
    "archiveId": "cu31924028654691",
    "title": "The tomb of Queen Tîyi. The discovery of the tomb",
    "author": "Davis, Theodore M., d. 1915",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-115",
    "archiveId": "excavationsatsaq06quibuoft",
    "title": "Excavations at Saqqara (1905-1914)",
    "author": "Quibell, James Edward, 1867-1935",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-116",
    "archiveId": "cu31924028671265",
    "title": "Excavations at Saqqara, 1907-1908",
    "author": "Quibell, James Edward, 1867-1935",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-117",
    "archiveId": "EXCMEM46",
    "title": "Walter B. Emery - Excavations at Saqqara Great Tombs of the First Dynasty II (1954)",
    "author": "Emery, Walter Bryan (1903-1971)",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-118",
    "archiveId": "archologicalre00egypuoft",
    "title": "Archæological report",
    "author": "Egypt Exploration Fund",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-119",
    "archiveId": "archaeologicals21egyp",
    "title": "Archaeological survey of Egypt memoir",
    "author": "Egypt Exploration Society",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-120",
    "archiveId": "cu31924028671240",
    "title": "Excavations at Saqqara, 1905-1906",
    "author": "Quibell, James Edward, 1867-1935",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-121",
    "archiveId": "Quibell1927",
    "title": "Quibell, JE; Hayter, GK - Excavations at Saqqara Teti Pyramid, North Side (1927)",
    "author": "Quibell, James Edward (1867-1935); Hayter, A.G.K.",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-122",
    "archiveId": "cu31924028672925",
    "title": "Egypt, its monuments, and work of the Egypt Exploration Fund",
    "author": "Darling, Charles W. (Charles William), 1830-1905",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-123",
    "archiveId": "cASAE-3-1947",
    "title": "cASAE 3 Saad, Zaki Youssef - Royal Excavations at Saqqara and Helwan 1941-1945 (1947)",
    "author": "Saad, Zaki Youssef",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-124",
    "archiveId": "cu31924028671257",
    "title": "Excavations at Saqqara, 1906-1907. With a section on the religious texts",
    "author": "Quibell, James Edward, 1867-1935",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-125",
    "archiveId": "excavationsattel00borc_0",
    "title": "Excavations at Tell el-Amarna, Egypt, in 1913-1914.",
    "author": "Borchardt, Ludwig, 1863-1938",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-126",
    "archiveId": "jstor-3253881",
    "title": "The Egyptian Expedition 1918-1920: II. Excavations at Thebes 1919-20",
    "author": "Winlock, H. E.",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-127",
    "archiveId": "jstor-3254486",
    "title": "The Egyptian Expedition 1920-1921: III. Excavations at Thebes",
    "author": "Winlock, H. E.",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-128",
    "archiveId": "harvard-excavations-at-samaria-1908-1910.-vol.-i.-text",
    "title": "Harvard Excavations At Samaria, 1908-1910. Vol. I. Text",
    "author": "Reisner, George Andrew, Clarence Stanley Fisher, and David Gordon Lyon",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-129",
    "archiveId": "jstor-3254277",
    "title": "Excavations at Thebes",
    "author": "Winlock, H. E.",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-130",
    "archiveId": "archaeologicalre0809egyp",
    "title": "Archaeological report",
    "author": "Egypt Exploration Society",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-131",
    "archiveId": "jstor-3253884",
    "title": "The Late Theodore M. Davis's Excavation at Thebes in 1912-13. II. Excavations at Medinet Habu",
    "author": "Burton, Henry",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-132",
    "archiveId": "hassan_giza_10",
    "title": "Excavations at Gîza.-v. 10. 1938-1939, The great pyramid of Khufu and its mortuary chapel, with names and titles of vols. 1-10 of the Excavations at Gîza.",
    "author": "Selim Hassan; Egypt.",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-133",
    "archiveId": "in.ernet.dli.2015.105884",
    "title": "Egypt Exploration Fund-report Of 7th Annual General Meeting And Balnace Sheet",
    "author": "Trubner",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-134",
    "archiveId": "jstor-3254041",
    "title": "Excavations at the Palace of Amenhotep III at Thebes",
    "author": "Lansing, Ambrose",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-135",
    "archiveId": "harvard-excavations-at-samaria-1908-1910.-vol.-ii.-plans-and-plates",
    "title": "Harvard Excavations At Samaria, 1908-1910. Vol. II. Plans And Plates",
    "author": "Reisner, George Andrew, Clarence Stanley Fisher, and David Gordon Lyon",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-136",
    "archiveId": "proposedexcavati00egyp",
    "title": "Proposed excavations at Tell el-Amarna.",
    "author": "Egypt Exploration Society",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-137",
    "archiveId": "jstor-3253880",
    "title": "The Egyptian Expedition 1918-1920: I. Excavations at Thebes 1918-19",
    "author": "Lansing, A.",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-138",
    "archiveId": "TheTombOfAmenemhtNo82AlanH.GardinerNinaDeGarrisDaviesLondonEgyptExplorationFund1915",
    "title": "The Tomb Of Amenemhēt ( No 82), Alan H. Gardiner, Nina De Garris Davies London, Egypt Exploration Fund, 1915",
    "author": "elgamelyan",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-139",
    "archiveId": "egyptian-archaeology-50.-egypt-exploration-society.",
    "title": "Egyptian Archaeology 50. Egypt Exploration Society.",
    "author": "Egypt Exploration Society.",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-140",
    "archiveId": "jstor-3253397",
    "title": "Excavations at Thebes in 1912-13, by the Museum's Egyptian Expedition",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-141",
    "archiveId": "jstor-3254101",
    "title": "The Egyptian Expedition 1914-15. II. Excavations at Thebes",
    "author": "Evelyn-White, H. G.",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-142",
    "archiveId": "in.gov.ignca.37165",
    "title": "Egypt exploration fund-special extra report 1896-97",
    "author": "Griffith, F.L.",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-143",
    "archiveId": "a-collection-of-hieroglyphs-ocr",
    "title": "A Collection of Hieroglyphs : A Contribution to the History of Egyptian Writing, by Griffith, F. Ll. (Francis Llewellyn), 1862-1934; Egypt Exploration Fund",
    "author": "",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-144",
    "archiveId": "archaeologicalre0000egyp",
    "title": "Archaeological report 1890 / comprising the work of the Egypt Exploration Fund and the progress of egyptology during the year",
    "author": "Egypt Exploration Fund",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-145",
    "archiveId": "in.ernet.dli.2015.105882",
    "title": "Egypt Exploration Fund-report Of 6th Annual General Meeting And Balnace Sheet",
    "author": "Trubner",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-146",
    "archiveId": "in.ernet.dli.2015.105880",
    "title": "Egypt Exploration Fund-report Of 4th Annual General Meeting And Balnace Sheet",
    "author": "Trubner",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-147",
    "archiveId": "in.ernet.dli.2015.105887",
    "title": "Egypt Exploration Fund-report Of 13th Annual General Meeting And Balnace Sheet",
    "author": "Trubner",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-148",
    "archiveId": "truthaboutegypte00wins",
    "title": "Truth about the Egypt exploration fund : the singular reorganization of the American branch : the work accomplished : monumental objects for Boston :",
    "author": "Winslow, William Copley, 1840-1925",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-149",
    "archiveId": "in.gov.ignca.37164",
    "title": "Egypt exploration fund-special extra report 1900-1901",
    "author": "Griffith, F.L.",
    "language": "en",
    "kind": "newspaper"
  },
  {
    "id": "nw-150",
    "archiveId": "al-mokattam-newspaper",
    "title": "جريدة المقطم Al Mokattam Newspaper",
    "author": "Old magazines group",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-151",
    "archiveId": "almasry-newspaper",
    "title": "Almasry Newspaper جريدة المصري",
    "author": "Old Magazines Telegram group",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-152",
    "archiveId": "20210922_20210922_1906",
    "title": "أوراق شمعون المصري",
    "author": "Muhammad Elkhalafy",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-153",
    "archiveId": "1951-01",
    "title": "Almoqatam-جريدة المقطم",
    "author": "جروب مجلات قديمة -تلجرام",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-154",
    "archiveId": "alqowwa_al-rabea",
    "title": "القوة الرابعة: تاريخ الدفاع الجوى المصري - الفريق محمد على فهمى",
    "author": "books4all.net",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-155",
    "archiveId": "1928193803",
    "title": "أوراق من تاريخ الاخوان المسلمين الاخوان والمجتمع المصري والدولي 1928 1938 جمعة أمين عبدالعزيز 03",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-156",
    "archiveId": "jaridat-al-fonoon",
    "title": "Jaridat Al Fonoon - جريدة الفنون",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-157",
    "archiveId": "11954311955",
    "title": "ثورة أول نوفمبر في صحافة حزب الإتحاد الديمقراطي للبيان الجزائري جريدة الجمهورية الجزائرية نمودجا 1 نوفمبر 1954 31 ديسمبر 1955",
    "author": "فتحي التلمساني",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-158",
    "archiveId": "QamusGoghraphyLelQotrAlMasry",
    "title": "قاموس جغرافي للقطر المصري",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-159",
    "archiveId": "al-madrasa_al-naqdia_fi_ilm_al-ijtemaa_al-mesri",
    "title": "المدرسة النقدية في علم الاجتماع المصري: دراسات مهداة للدكتور سمير نعيم أحمد - فرغلي هارون",
    "author": "books4all",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-160",
    "archiveId": "20190802_20190802_1118",
    "title": "إلياس الهراوي، عودة الجمهورية من الدويلات إلى الدولة كميل منسى",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-161",
    "archiveId": "01-52287",
    "title": "تاريخ ابن يونس المصري",
    "author": "Parraklitos - الفارقليط",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-162",
    "archiveId": "AlAtyanWaAlDaraebFeyAlQotrAlMisry",
    "title": "الأطيان و الضرائب في القطر المصري",
    "author": "جرجس حنين",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-163",
    "archiveId": "skrdieh_lau_11_201608",
    "title": "العراق، الكتاب 1، الطبقات الإجتماعية والحركات الثورية من العهد العثماني حتى قيام الجمهورية",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-164",
    "archiveId": "1940-12-24",
    "title": "اعداد جريدة المقطم 1940",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-165",
    "archiveId": "8908_20251101",
    "title": "جريدة السعادة أعداد سنة 1953",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-166",
    "archiveId": "Elkateb_Elmasry",
    "title": "Elkateb_Elmasry.الكاتب المصري",
    "author": "جروب مجلات قديمة -تلجرام",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-167",
    "archiveId": "18201885182",
    "title": "الحكم المصري في السودان، 1820 1885 محمد فؤاد شكري",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-168",
    "archiveId": "10-2-1920-1943-1926-1943",
    "title": "موسوعة تاريخ لبنان، التاريخ السياسي والعسكري 10 ، لبنان الإنتداب ( 2)، 1920 1943، الجمهورية اللبنانية الأولى، 1926 1943 ياسين سويد",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-169",
    "archiveId": "skrdieh_lau_20170228_0835",
    "title": "النكبات أو خلاصة تاريخ سورية منذ العهد الأول بعد الطوفان إلى عهد الجمهورية بلبنان أمين الريحاني",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-170",
    "archiveId": "20220617_20220617_1534",
    "title": "تاريخ الفن المصري القديم محرم كمال",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-171",
    "archiveId": "fi_al-adab_al-mesri_201506",
    "title": "في الأدب المصري - حسين نصار",
    "author": "books4all",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-172",
    "archiveId": "145339",
    "title": "جريدة أبي نظارة",
    "author": "جروب مجلات قديمة -تلجرام",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-173",
    "archiveId": "19481955",
    "title": "البعد المغاربي للحركة الوطنية التونسية من خلال جريدة الإرادة 1948 1955 لمحمد الطيب رزوق إشراف لزهر بديده",
    "author": "فتحي التلمساني",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-174",
    "archiveId": "20211105_20211105_2204",
    "title": "جريدة النجاح حقيقتها ودورها",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-175",
    "archiveId": "1805-1922-3",
    "title": "البوليس المصري : مدخل لتاريخ الإدارة المصرية 1805-1922 أ. د. عبد الوهاب بكر",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-176",
    "archiveId": "arabic-allataeif-newspaper",
    "title": "جريدة اللطائف",
    "author": "شاهين مكاريوس",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-177",
    "archiveId": "4348_20251026",
    "title": "جريدة السعادة أعداد سنة 1936",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-178",
    "archiveId": "saeedalshammari_mohmal_20170211",
    "title": "تطور فن الفسيفساء في العصر البيزنطي نرمين فتحي المصري",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-179",
    "archiveId": "tanawol_ialami_jaraem_nokhba",
    "title": "التناول الإعلامي لجرائم النخبة: دراسة للنموذج المصري في الثمان - عبد الفتاح عبد النبي",
    "author": "books4all.net",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-180",
    "archiveId": "20201120_20201120_2152",
    "title": "تاريخ الفن المصري القديم",
    "author": "محرم كمال",
    "language": "ar",
    "kind": "newspaper"
  },
  {
    "id": "nw-181",
    "archiveId": "20240808_20240808_1415",
    "title": "‎⁨تاريخ ملوك سنار و الحكم التركي المصري في السودان⁩",
    "author": "",
    "language": "ar",
    "kind": "newspaper"
  }
];

export const EGYPT_COMICS: EgyptPublication[] = [
  {
    "id": "cm-1",
    "archiveId": "papyrus-04-the-evil-mummies-drag",
    "title": "Papyrus [Comic Book] Volume 1-6",
    "author": "Lucien de Gieter",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-2",
    "archiveId": "Heliopolis1957_gmail_20180403_1637",
    "title": "عبد العاطي حامد مغامرات صحفي في قاع مصر",
    "author": "",
    "language": "ar",
    "kind": "comic"
  },
  {
    "id": "cm-3",
    "archiveId": "catofbubastestal00hentiala",
    "title": "The cat of Bubastes : a tale of ancient Egypt",
    "author": "Henty, G. A. (George Alfred), 1832-1902",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-4",
    "archiveId": "cu31924026909618",
    "title": "The tale of the two brothers, a fairy tale of ancient Egypt; the d'Orbiney papyrus in hieratic characters in the British Museum; the hieratic text, the hieroglyphic transcription",
    "author": "Moldenke, Charles Edward, 1860-1935, ed",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-5",
    "archiveId": "egyptiantalestra00petruoft",
    "title": "Egyptian tales; translated from the Papyri",
    "author": "Petrie, W. M. Flinders (William Matthew Flinders), Sir, 1853-1942",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-6",
    "archiveId": "catofbubastestal00hentuoft",
    "title": "The cat of Bubastes: a tale of ancient Egypt. By G.A. Henty, full-page illustrations by J.R. Weguelin",
    "author": "Henty, G. A. (George Alfred), 1832-1902",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-7",
    "archiveId": "Travelsbetweeny00Bruc",
    "title": "Travels between the years 1765 and 1773 through part of Africa, Syria, Egypt, and Arabia into Abyssinia, to discover the source of the Nile : comprehending an interesting narrative",
    "author": "Bruce, James, 1730-1794",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-8",
    "archiveId": "pictorialrecords00londiala",
    "title": "Pictorial records of the English in Egypt : with a full and descriptive life of General Gordon, the hero of Khartoum. Together with graphic narratives of the lives and adventures o",
    "author": "",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-9",
    "archiveId": "egyptianliteratu00lond",
    "title": "Egyptian literature : comprising Egyptian tales, hymns, litanies, invocations, the Book of the dead and cuneiform writings",
    "author": "",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-10",
    "archiveId": "queenofdawnlovet00hagguoft",
    "title": "Queen of the dawn : a love tale of old Egypt",
    "author": "Haggard, H. Rider (Henry Rider), 1856-1925",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-11",
    "archiveId": "mummyataletwent02jangoog",
    "title": "The mummy! : a tale of the twenty-second century",
    "author": "Loudon, Mrs. (Jane), 1807-1858",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-12",
    "archiveId": "fromcyprustozanz00vizerich",
    "title": "From Cyprus to Zanzibar, by the Egyptian delta; the adventures of a journalist in the isle of love, the home of miracles, and the land of cloves",
    "author": "Vizetelly, Edward",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-13",
    "archiveId": "translationoffra00good",
    "title": "Translation of a fragment of a fabulous tale : from an Egyptian papyrus in the British Museum",
    "author": "Goodwin, Charles Wycliffe, 1817-1878",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-14",
    "archiveId": "cihm_29041",
    "title": "The world's desire [microform] : a tale of old Egypt full of marvels and adventures",
    "author": "Haggard, H. Rider (Henry Rider), 1856-1925",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-15",
    "archiveId": "talesofsecretegy00rohm",
    "title": "Tales of secret Egypt",
    "author": "Rohmer, Sax, 1883-1959",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-16",
    "archiveId": "lifeinsoudanadve00willrich",
    "title": "Life in the Soudan : adventures amongst the tribes, and travels in Egypt in 1881 and 1882",
    "author": "Williams, Josiah",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-17",
    "archiveId": "ramesesegyptiant01upha",
    "title": "Rameses : an Egyptian tale ; with historical notes of the era of the pharaohs",
    "author": "Upham, Edward, 1776-1834",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-18",
    "archiveId": "theweavers00parkuoft",
    "title": "The weavers : a tale of England and Egypt of fifty years ago",
    "author": "Parker, Gilbert, 1862-1932",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-19",
    "archiveId": "cihm_29248",
    "title": "The cat of Bubastes [microform] : a tale of ancient Egypt",
    "author": "Henty, G. A., 1832-1902",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-20",
    "archiveId": "adventuresduring01skin",
    "title": "Adventures during a journey overland to India, by way of Egypt, Syria and the Holy Land",
    "author": "Skinner, Thomas, 1800?-1843",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-21",
    "archiveId": "jstor-534225",
    "title": "Traits of an Ancient Egyptian Folk-Tale, Compared with Those of Aboriginal American Tales",
    "author": "Wake, C. Staniland",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-22",
    "archiveId": "aseriesadventur01irwigoog",
    "title": "A series of adventures in the course of a voyage up the Red-Sea, on the coasts of Arabia and Egypt;",
    "author": "Irwin, Eyles, 1751?-1817",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-23",
    "archiveId": "cihm_76058",
    "title": "The weavers [microform] : a tale of England and Egypt of fifty years ago",
    "author": "Parker, Gilbert, 1862-1932",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-24",
    "archiveId": "edgar-cayces-tales-of-ancient-egypt-280pp-john-van-auken",
    "title": "Edgar Cayce's Tales Of Ancient Egypt-John Van Auken",
    "author": "John Van Auken",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-25",
    "archiveId": "egyptianliteratu00new",
    "title": "Egyptian literature; comprising Egyptian tales",
    "author": "",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-26",
    "archiveId": "hassanorchildofp01murr",
    "title": "Hassan : or, The child of the pyramid. An Egyptian tale",
    "author": "Murray, Charles Augustus, Sir, 1806-1895",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-27",
    "archiveId": "historyofbattles02mood",
    "title": "The history of the battles and adventures of the British, the Boers, and the Zulus, etc. in Southern Africa, from the time of Pharaoh Necho, to 1888",
    "author": "Moodie, D. C. F.",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-28",
    "archiveId": "sandcanvasnarrat00bevarich",
    "title": "Sand and canvas [microform] : a narrative of adventures in Egypt, with a sojourn among the artists in Rome",
    "author": "Bevan, Samuel",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-29",
    "archiveId": "sandcanvasnarrat00bevauoft",
    "title": "Sand and canvas; a narrative of adventures in Egypt, with a sojourn among the artists in Rome",
    "author": "Bevan, Samuel",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-30",
    "archiveId": "orientalworld00unkngoog",
    "title": "The oriental world. A record of travel, adventure and exploration in Russia, Turkey, Egypt, Asia Minor, and the Holy Land; with descriptions of the manners, customs, habits, charac",
    "author": "Knox, Thomas Wallace, 1835-1896",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-31",
    "archiveId": "surprisingtravel00baro",
    "title": "The surprising travels and adventures of Baron Munchausen : in Russia, the Caspian Sea, Iceland, Turkey, Egypt, Gibralter, up the Mediterranean, on the Atlantic Ocean, and through ",
    "author": "Baron Munchausen's narrative of his marvellous travels.",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-32",
    "archiveId": "GastonMasperoPopularStoriesOfAncientEgyptClassicFolkAndFairyTales",
    "title": "Gaston Maspero Popular Stories Of Ancient Egypt ( Classic Folk And Fairy Tales)",
    "author": "elgamelyan",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-33",
    "archiveId": "manga_Pharaoh_no_Haka",
    "title": "MANGA: Pharaoh no Haka",
    "author": "TAKEMIYA Keiko",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-34",
    "archiveId": "zorah.-a-love-tale-of-modern-egypt",
    "title": "Zorah. A Love Tale Of Modern Egypt",
    "author": "Elisabeth Balch",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-35",
    "archiveId": "gulliverrevivedo00unkn",
    "title": "Gulliver revived:, or The vice of lying properly exposed. : Containing singular travels, campaigns, voyages and adventures in Russia, the Caspian Sea, Iceland, Turkey, Egypt, Gibra",
    "author": "unknow",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-36",
    "archiveId": "gulliverrevivedc00unkn",
    "title": "Gulliver revived; : containing singular travels, campaigns, voyages and adventures in Russia, Iceland, Turkey, Egypt, Gibraltar, up the Mediterranean, and on the Atlantic Ocean: al",
    "author": "unknown",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-37",
    "archiveId": "highlights-top-secret-adventures-guide-to-egypt-1995",
    "title": "Highlights Top Secret Adventures Guide To Egypt 1995",
    "author": "",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-38",
    "archiveId": "lostmameluketale00bedd",
    "title": "The lost Mameluke; a tale of Egypt",
    "author": "Beddoe, David M",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-39",
    "archiveId": "nefertegyptianta00batt",
    "title": "Nefert, the Egyptian : a tale of the time of Moses",
    "author": "Batty, J. A. Staunton (Jane Agnes Staunton)",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-40",
    "archiveId": "manga_Cleopatra_DC",
    "title": "MANGA: Cleopatra DC",
    "author": "",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-41",
    "archiveId": "dli.ministry.12251",
    "title": "Egyptian tales and romances : pagan, christian and muslim",
    "author": "Budge, Ernest A. Wallis",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-42",
    "archiveId": "egyptiantalestranslatedfromthepapyrifirstseriesivthtoxlathdynastyeditedbyw.m.fli",
    "title": "EGYPTIAN TALES TRANSLATED FROM THE PAPYRI FIRST SERIES IVth TO Xlath DYNASTY EDITED BY W. M. FLINDERS PETRIE SECOND EDITION LONDON 1899",
    "author": "elgamelyan",
    "language": "en",
    "kind": "comic"
  },
  {
    "id": "cm-43",
    "archiveId": "egypt_ancient_hyksos_legends_the_tale_of_apophis_and_seqenenre_the_hippopotamus_riddle_seth",
    "title": "The War between the Theban Egyptians and the ‘Hyksos’ (the Amu or ‘Proto-Israelites’): Reminiscences from the 13th century B.C.: The Tale of Apophis and Seqenenre, with a New Inter",
    "author": "Edmund Schilvold",
    "language": "en",
    "kind": "comic"
  }
];

export const ALL_EGYPT_PUBLICATIONS: EgyptPublication[] = [
  ...EGYPT_MAGAZINES,
  ...EGYPT_NEWSPAPERS,
  ...EGYPT_COMICS,
];

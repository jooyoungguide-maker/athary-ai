export interface SavedLibraryBookRecord {
  id: string;
  title: string;
  author?: string;
  year?: string;
  language: "ar" | "en" | "fr";
  kind?: "book" | "magazine" | "newspaper" | "comic";
  coverUrl: string;
  pdfUrl: string;
  downloadUrl: string;
  savedAt: number;
}

export interface ReadingProgressRecord {
  bookId: string;
  title: string;
  author?: string;
  year?: string;
  language: "ar" | "en" | "fr";
  kind?: "book" | "magazine" | "newspaper" | "comic";
  coverUrl: string;
  pdfUrl: string;
  downloadUrl: string;
  pageNum: number;
  numPages?: number;
  updatedAt: number;
}

export interface LibraryUserState {
  savedBooks: SavedLibraryBookRecord[];
  readingProgress: Record<string, ReadingProgressRecord>;
}

const EMPTY_STATE: LibraryUserState = {
  savedBooks: [],
  readingProgress: {},
};

function storageKey(email?: string): string {
  const clean = (email || "guest").trim().toLowerCase();
  return `athary_library_state_v1_${clean}`;
}

export function loadLibraryState(email?: string): LibraryUserState {
  try {
    const raw = localStorage.getItem(storageKey(email));
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<LibraryUserState>;
    return {
      savedBooks: Array.isArray(parsed.savedBooks) ? parsed.savedBooks : [],
      readingProgress:
        parsed.readingProgress && typeof parsed.readingProgress === "object"
          ? parsed.readingProgress
          : {},
    };
  } catch {
    return EMPTY_STATE;
  }
}

export function saveLibraryState(
  email: string | undefined,
  state: LibraryUserState
): void {
  try {
    localStorage.setItem(storageKey(email), JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function toggleSavedBook(
  email: string | undefined,
  book: Omit<SavedLibraryBookRecord, "savedAt">
): LibraryUserState {
  const current = loadLibraryState(email);
  const exists = current.savedBooks.some((b) => b.id === book.id);
  const nextSaved = exists
    ? current.savedBooks.filter((b) => b.id !== book.id)
    : [{ ...book, savedAt: Date.now() }, ...current.savedBooks].slice(0, 200);
  const next: LibraryUserState = { ...current, savedBooks: nextSaved };
  saveLibraryState(email, next);
  return next;
}

export function updateReadingProgress(
  email: string | undefined,
  record: Omit<ReadingProgressRecord, "updatedAt">
): LibraryUserState {
  const current = loadLibraryState(email);
  const safePage = Math.max(1, Math.floor(record.pageNum || 1));
  const nextProgress: Record<string, ReadingProgressRecord> = {
    ...current.readingProgress,
    [record.bookId]: {
      ...record,
      pageNum: safePage,
      updatedAt: Date.now(),
    },
  };
  // Keep latest 60 books to keep storage lean
  const entries = Object.entries(nextProgress).sort(
    (a, b) => b[1].updatedAt - a[1].updatedAt
  );
  const trimmed = Object.fromEntries(entries.slice(0, 60));
  const next: LibraryUserState = { ...current, readingProgress: trimmed };
  saveLibraryState(email, next);
  return next;
}

export function getLatestReadingProgress(
  state: LibraryUserState
): ReadingProgressRecord | null {
  const values = Object.values(state.readingProgress);
  if (values.length === 0) return null;
  values.sort((a, b) => b.updatedAt - a.updatedAt);
  return values[0] ?? null;
}

export function getSavedBookPage(
  state: LibraryUserState,
  bookId: string
): number {
  const rec = state.readingProgress[bookId];
  return rec && rec.pageNum >= 1 ? rec.pageNum : 1;
}

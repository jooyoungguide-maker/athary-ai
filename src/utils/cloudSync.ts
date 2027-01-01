import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from "../lib/firebase";
import type {
  AtharyUserRole,
  ChatMessage,
  ChatSession,
  UserMemoryProfile,
} from "../types/chat";
import type {
  ReadingProgressRecord,
  SavedLibraryBookRecord,
} from "./libraryState";

const MAX_SYNC_MESSAGES = 40;
const MAX_MSG_TEXT_LEN = 6000;

export function sanitizeDocId(raw: string): string {
  const cleaned = (raw || "")
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 128);
  return cleaned || "item";
}

function trunc(val: string | undefined, maxLen: number): string {
  return (val || "").trim().slice(0, maxLen);
}

function safeLang(lang: string | undefined): "ar" | "en" | "fr" {
  return lang === "en" || lang === "fr" ? lang : "ar";
}

function safeKind(
  kind: string | undefined
): "book" | "magazine" | "newspaper" | "comic" {
  return kind === "magazine" || kind === "newspaper" || kind === "comic"
    ? kind
    : "book";
}

function canSyncUid(uid: string | null | undefined): uid is string {
  return Boolean(
    uid &&
      auth.currentUser &&
      auth.currentUser.uid === uid &&
      auth.currentUser.emailVerified === true
  );
}

function compactMessage(msg: ChatMessage) {
  return {
    id: sanitizeDocId(msg.id),
    role: msg.role === "user" ? "user" : "model",
    text: trunc(msg.text, MAX_MSG_TEXT_LEN),
    timestamp: Number.isFinite(msg.timestamp) ? msg.timestamp : Date.now(),
    ...(msg.skillId ? { skillId: msg.skillId } : {}),
  };
}

export interface CloudSyncPullResult {
  chats: ChatSession[];
  savedBooks: SavedLibraryBookRecord[];
  readingProgress: Record<string, ReadingProgressRecord>;
  preferences: Partial<Pick<UserMemoryProfile, "depth" | "userRole" | "preferredLang">> | null;
}

export async function syncPullAllUserData(
  uid: string
): Promise<CloudSyncPullResult | null> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) return null;

  const chatsPath = `users/${uid}/chats`;
  const savedPath = `users/${uid}/savedBooks`;
  const progressPath = `users/${uid}/readingProgress`;
  const prefPath = `users/${uid}/preferences/main`;

  const result: CloudSyncPullResult = {
    chats: [],
    savedBooks: [],
    readingProgress: {},
    preferences: null,
  };

  try {
    const [chatsSnap, savedSnap, progressSnap, prefSnap] = await Promise.all([
      getDocs(
        query(collection(db, chatsPath), where("ownerId", "==", uid), limit(50))
      ).catch((err) => {
        handleFirestoreError(err, OperationType.LIST, chatsPath);
      }),
      getDocs(
        query(collection(db, savedPath), where("ownerId", "==", uid), limit(100))
      ).catch((err) => {
        handleFirestoreError(err, OperationType.LIST, savedPath);
      }),
      getDocs(
        query(
          collection(db, progressPath),
          where("ownerId", "==", uid),
          limit(60)
        )
      ).catch((err) => {
        handleFirestoreError(err, OperationType.LIST, progressPath);
      }),
      getDoc(doc(db, prefPath)).catch((err) => {
        // Missing doc is normal; only throw on permission/config errors
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.toLowerCase().includes("permission")) {
          handleFirestoreError(err, OperationType.GET, prefPath);
        }
        return null;
      }),
    ]);

    if (chatsSnap) {
      result.chats = chatsSnap.docs
        .map((d) => {
          const data = d.data();
          const msgs: ChatMessage[] = Array.isArray(data.messages)
            ? data.messages.map((m: Record<string, unknown>) => ({
                id: typeof m.id === "string" ? m.id : d.id,
                role: m.role === "user" ? "user" : "model",
                text: typeof m.text === "string" ? m.text : "",
                timestamp: typeof m.timestamp === "number" ? m.timestamp : Date.now(),
              }))
            : [];
          return {
            id: typeof data.chatId === "string" ? data.chatId : d.id,
            title: typeof data.title === "string" ? data.title : "New conversation",
            pinned: Boolean(data.pinned),
            createdAt: typeof data.createdAtMs === "number" ? data.createdAtMs : Date.now(),
            updatedAt: typeof data.updatedAtMs === "number" ? data.updatedAtMs : Date.now(),
            messages: msgs,
          };
        })
        .sort((a, b) => {
          const pinDiff = Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
          return pinDiff !== 0 ? pinDiff : b.updatedAt - a.updatedAt;
        });
    }

    if (savedSnap) {
      result.savedBooks = savedSnap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: typeof data.bookId === "string" ? data.bookId : d.id,
            title: typeof data.title === "string" ? data.title : "",
            author: typeof data.author === "string" ? data.author : undefined,
            year: typeof data.year === "string" ? data.year : undefined,
            language: safeLang(data.language),
            kind: safeKind(data.kind),
            coverUrl: typeof data.coverUrl === "string" ? data.coverUrl : "",
            pdfUrl: typeof data.pdfUrl === "string" ? data.pdfUrl : "",
            downloadUrl: typeof data.downloadUrl === "string" ? data.downloadUrl : "",
            savedAt: typeof data.savedAtMs === "number" ? data.savedAtMs : Date.now(),
          };
        })
        .sort((a, b) => b.savedAt - a.savedAt);
    }

    if (progressSnap) {
      for (const d of progressSnap.docs) {
        const data = d.data();
        const bookId = typeof data.bookId === "string" ? data.bookId : d.id;
        result.readingProgress[bookId] = {
          bookId,
          title: typeof data.title === "string" ? data.title : "",
          author: typeof data.author === "string" ? data.author : undefined,
          year: typeof data.year === "string" ? data.year : undefined,
          language: safeLang(data.language),
          kind: safeKind(data.kind),
          coverUrl: typeof data.coverUrl === "string" ? data.coverUrl : "",
          pdfUrl: typeof data.pdfUrl === "string" ? data.pdfUrl : "",
          downloadUrl: typeof data.downloadUrl === "string" ? data.downloadUrl : "",
          pageNum: typeof data.pageNum === "number" ? Math.max(1, data.pageNum) : 1,
          numPages: typeof data.numPages === "number" ? data.numPages : undefined,
          updatedAt: typeof data.updatedAtMs === "number" ? data.updatedAtMs : Date.now(),
        };
      }
    }

    if (prefSnap && prefSnap.exists()) {
      const p = prefSnap.data();
      const role =
        p.userRole === "guide" || p.userRole === "student" || p.userRole === "researcher"
          ? (p.userRole as AtharyUserRole)
          : undefined;
      result.preferences = {
        depth:
          p.depth === "simple" || p.depth === "academic"
            ? p.depth
            : "balanced",
        userRole: role,
        preferredLang: safeLang(p.preferredLang),
      };
    }

    return result;
  } catch (err) {
    console.warn("[Athary CloudSync] pull skipped:", err);
    return null;
  }
}

export async function syncUpsertPreferences(
  uid: string,
  memory: UserMemoryProfile
): Promise<void> {
  if (!canSyncUid(uid)) return;
  const path = `users/${uid}/preferences/main`;
  const ref = doc(db, path);
  const depth =
    memory.depth === "simple" || memory.depth === "academic"
      ? memory.depth
      : "balanced";
  const userRole =
    memory.userRole === "guide" ||
    memory.userRole === "student" ||
    memory.userRole === "researcher"
      ? memory.userRole
      : "";
  const preferredLang = safeLang(memory.preferredLang);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        depth,
        userRole,
        preferredLang,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: uid,
        depth,
        userRole,
        preferredLang,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function syncUpsertSavedBook(
  uid: string,
  book: SavedLibraryBookRecord
): Promise<void> {
  if (!canSyncUid(uid)) return;
  const bookId = sanitizeDocId(book.id);
  const path = `users/${uid}/savedBooks/${bookId}`;
  const ref = doc(db, path);

  const payload = {
    title: trunc(book.title, 300) || "Book",
    author: trunc(book.author, 200),
    year: trunc(book.year, 40),
    language: safeLang(book.language),
    kind: safeKind(book.kind),
    coverUrl: trunc(book.coverUrl, 500),
    pdfUrl: trunc(book.pdfUrl, 500) || `/api/book-file?id=${bookId}&mode=pdf`,
    downloadUrl:
      trunc(book.downloadUrl, 500) || `/api/book-file?id=${bookId}&mode=download`,
    savedAtMs: Number.isFinite(book.savedAt) ? book.savedAt : Date.now(),
    updatedAt: serverTimestamp(),
  };

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, {
        ownerId: uid,
        bookId,
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function syncDeleteSavedBook(
  uid: string,
  rawBookId: string
): Promise<void> {
  if (!canSyncUid(uid)) return;
  const bookId = sanitizeDocId(rawBookId);
  const path = `users/${uid}/savedBooks/${bookId}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function syncUpsertReadingProgress(
  uid: string,
  record: ReadingProgressRecord
): Promise<void> {
  if (!canSyncUid(uid)) return;
  const bookId = sanitizeDocId(record.bookId);
  const path = `users/${uid}/readingProgress/${bookId}`;
  const ref = doc(db, path);
  const safePageNum = Math.min(50000, Math.max(1, Math.floor(record.pageNum || 1)));
  const safeNumPages =
    typeof record.numPages === "number" && record.numPages >= 1
      ? Math.min(50000, Math.floor(record.numPages))
      : undefined;

  const payload = {
    title: trunc(record.title, 300) || "Book",
    author: trunc(record.author, 200),
    year: trunc(record.year, 40),
    language: safeLang(record.language),
    kind: safeKind(record.kind),
    coverUrl: trunc(record.coverUrl, 500),
    pdfUrl: trunc(record.pdfUrl, 500) || `/api/book-file?id=${bookId}&mode=pdf`,
    downloadUrl:
      trunc(record.downloadUrl, 500) || `/api/book-file?id=${bookId}&mode=download`,
    pageNum: safePageNum,
    ...(safeNumPages ? { numPages: safeNumPages } : {}),
    updatedAtMs: Number.isFinite(record.updatedAt) ? record.updatedAt : Date.now(),
    updatedAt: serverTimestamp(),
  };

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, {
        ownerId: uid,
        bookId,
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function syncUpsertChat(
  uid: string,
  chat: ChatSession
): Promise<void> {
  if (!canSyncUid(uid)) return;
  const chatId = sanitizeDocId(chat.id);
  const path = `users/${uid}/chats/${chatId}`;
  const ref = doc(db, path);

  const trimmedMessages = chat.messages
    .filter((m) => !m.isError)
    .slice(-MAX_SYNC_MESSAGES)
    .map(compactMessage);

  const updatePayload = {
    title: trunc(chat.title, 120) || "New conversation",
    pinned: Boolean(chat.pinned),
    updatedAtMs: Number.isFinite(chat.updatedAt) ? chat.updatedAt : Date.now(),
    messages: trimmedMessages,
    updatedAt: serverTimestamp(),
  };

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, updatePayload);
    } else {
      await setDoc(ref, {
        ownerId: uid,
        chatId,
        createdAtMs: Number.isFinite(chat.createdAt) ? chat.createdAt : Date.now(),
        ...updatePayload,
        createdAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function syncDeleteChat(
  uid: string,
  rawChatId: string
): Promise<void> {
  if (!canSyncUid(uid)) return;
  const chatId = sanitizeDocId(rawChatId);
  const path = `users/${uid}/chats/${chatId}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

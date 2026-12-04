import { ChatSession, StoredAccount, UserProfile } from "../types/chat";

const ACCOUNTS_KEY = "athary_accounts_v1";
const CURRENT_USER_KEY = "athary_current_user_v1";
const CHATS_PREFIX = "athary_chats_v1_";
const ACTIVE_CHAT_PREFIX = "athary_active_chat_v1_";

export function loadAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAccounts(accounts: StoredAccount[]): void {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadCurrentUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(CURRENT_USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

export function saveCurrentUser(user: UserProfile | null): void {
  try {
    if (!user) {
      localStorage.removeItem(CURRENT_USER_KEY);
      return;
    }
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage quota errors
  }
}

export function updateStoredAccountAvatar(email: string, avatarUrl: string): void {
  const accounts = loadAccounts();
  const idx = accounts.findIndex(
    (a) => a.email.toLowerCase() === email.toLowerCase()
  );
  if (idx !== -1) {
    accounts[idx] = { ...accounts[idx], avatarUrl };
    saveAccounts(accounts);
  }
}

function getChatKey(email: string): string {
  return `${CHATS_PREFIX}${email.trim().toLowerCase()}`;
}

function getActiveChatKey(email: string): string {
  return `${ACTIVE_CHAT_PREFIX}${email.trim().toLowerCase()}`;
}

export function loadUserChats(email: string): ChatSession[] {
  try {
    const raw = localStorage.getItem(getChatKey(email));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveUserChats(email: string, chats: ChatSession[]): void {
  try {
    // Strip heavy base64 payloads from very old messages only if storage overflows
    localStorage.setItem(getChatKey(email), JSON.stringify(chats));
  } catch {
    try {
      const trimmed = chats.map((chat) => ({
        ...chat,
        messages: chat.messages.map((msg) => ({
          ...msg,
          attachments: msg.attachments?.map((att) => ({
            ...att,
            base64Data: "",
            dataUrl: att.kind === "image" ? att.dataUrl : "",
          })),
        })),
      }));
      localStorage.setItem(getChatKey(email), JSON.stringify(trimmed));
    } catch {
      // Ignore if still over quota
    }
  }
}

export function loadActiveChatId(email: string): string | null {
  try {
    return localStorage.getItem(getActiveChatKey(email));
  } catch {
    return null;
  }
}

export function saveActiveChatId(email: string, chatId: string | null): void {
  try {
    if (!chatId) {
      localStorage.removeItem(getActiveChatKey(email));
    } else {
      localStorage.setItem(getActiveChatKey(email), chatId);
    }
  } catch {
    // Ignore
  }
}

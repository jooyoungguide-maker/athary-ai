import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Download,
  Sparkles,
  X,
} from "lucide-react";
import { AtharyPdfReader } from "./components/AtharyPdfReader";
import { AtlasModal } from "./components/AtlasModal";
import { AuthScreen } from "./components/AuthScreen";
import { AtharyEmblem, UserAvatar } from "./components/BrandAssets";
import { ChatArea } from "./components/ChatArea";
import { ChatInputBar } from "./components/ChatInputBar";
import { OfflineIndicator } from "./components/OfflineIndicator";
import { SideDrawer } from "./components/SideDrawer";
import { SkillsModal } from "./components/SkillsShowcase";
import type {
  ActiveSplitBook,
  AiImagePayload,
  ChatAttachment,
  ChatMessage,
  ChatSession,
  GroundedSource,
  MatchedLibraryBook,
  SkillId,
  UserMemoryProfile,
  UserProfile,
  VisualMediaMode,
  VisualStudioPayload,
} from "./types/chat";
import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { auth, googleProvider } from "./lib/firebase";
import {
  syncDeleteChat,
  syncDeleteSavedBook,
  syncPullAllUserData,
  syncUpsertChat,
  syncUpsertPreferences,
  syncUpsertReadingProgress,
  syncUpsertSavedBook,
} from "./utils/cloudSync";
import {
  getSavedBookPage,
  loadLibraryState,
  saveLibraryState,
  toggleSavedBook,
  updateReadingProgress,
  type LibraryUserState,
  type ReadingProgressRecord,
  type SavedLibraryBookRecord,
} from "./utils/libraryState";
import {
  loadUserMemory,
  saveUserMemory,
  updateMemoryFromMessage,
} from "./utils/userMemory";
import {
  extractImagesFromMarkdown,
  registerAppendAiImageListener,
} from "./utils/chatImages";
import {
  appendLocalActivityLog,
  generateStandaloneReply,
  getApiBase,
  getApiFallbacks,
  isStandaloneFileMode,
  safeId,
} from "./utils/standaloneOffline";
import {
  loadActiveChatId,
  loadCurrentUser,
  loadUserChats,
  saveActiveChatId,
  saveCurrentUser,
  saveUserChats,
  updateStoredAccountAvatar,
} from "./utils/storage";

function buildChatTitle(text: string, attachments: ChatAttachment[]): string {
  const clean = text.trim().replace(/\s+/g, " ");
  if (clean.length > 0) {
    return clean.length > 42 ? `${clean.slice(0, 42)}…` : clean;
  }
  if (attachments.length > 0) {
    return attachments[0].name;
  }
  return "New conversation";
}

function sortChats(list: ChatSession[]): ChatSession[] {
  return [...list].sort((a, b) => {
    const ap = a.pinned ? 1 : 0;
    const bp = b.pinned ? 1 : 0;
    if (ap !== bp) return bp - ap;
    return b.updatedAt - a.updatedAt;
  });
}

function buildGeminiTurnParts(msg: ChatMessage) {
  const parts: Array<
    { text: string } | { inlineData: { mimeType: string; data: string } }
  > = [];

  if (msg.attachments && msg.attachments.length > 0) {
    for (const att of msg.attachments) {
      if (att.textContent) {
        parts.push({
          text: `[Attached file: ${att.name}]\n${att.textContent}`,
        });
      } else if (att.base64Data && att.mimeType) {
        parts.push({
          inlineData: {
            mimeType: att.mimeType,
            data: att.base64Data,
          },
        });
      }
    }
  }

  if (msg.text.trim().length > 0) {
    parts.push({ text: msg.text });
  } else if (parts.length > 0 && msg.role === "user") {
    parts.push({
      text: "Please analyze the attached image or document thoroughly and helpfully.",
    });
  }

  return parts;
}

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = loadCurrentUser();
    if (!saved || !saved.email || !saved.name) {
      return null;
    }
    return saved;
  });
  const [cloudUid, setCloudUid] = useState<string | null>(null);
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [atlasOpen, setAtlasOpen] = useState(false);
  const [skillsModalOpen, setSkillsModalOpen] = useState(false);
  const [splitBook, setSplitBook] = useState<ActiveSplitBook | null>(null);
  const [splitBookPage, setSplitBookPage] = useState<number>(1);
  const [splitBookPageText, setSplitBookPageText] = useState<string>("");
  const [userMemory, setUserMemory] = useState<UserMemoryProfile>(() =>
    loadUserMemory()
  );
  const [libraryState, setLibraryState] = useState<LibraryUserState>(() =>
    loadLibraryState(user?.email)
  );
  const [activeSkillId, setActiveSkillId] = useState<SkillId | null>(null);
  const [visualMediaMode, setVisualMediaMode] =
    useState<VisualMediaMode>("video");
  const [isLoading, setIsLoading] = useState(false);
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(
    null
  );

  const abortControllerRef = useRef<AbortController | null>(null);
  const streamTimerRef = useRef<number | null>(null);
  const chatSyncTimersRef = useRef<Map<string, number>>(new Map());
  const progressSyncTimersRef = useRef<Map<string, number>>(new Map());
  const prefSyncTimerRef = useRef<number | null>(null);
  const syncedUidRef = useRef<string | null>(null);
  const latestChatsRef = useRef<ChatSession[]>(chats);
  const latestLibStateRef = useRef<LibraryUserState>(libraryState);
  latestChatsRef.current = chats;
  latestLibStateRef.current = libraryState;

  const clearStreamTimer = useCallback(() => {
    if (streamTimerRef.current !== null) {
      window.clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
  }, []);

  const stopGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    clearStreamTimer();
    setStreamingMessageId(null);
    setIsLoading(false);
  }, [clearStreamTimer]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      clearStreamTimer();
    };
  }, [clearStreamTimer]);

  // Log initial site visit centrally once per browser tab session
  useEffect(() => {
    try {
      if (sessionStorage.getItem("athary_visit_logged")) return;
      sessionStorage.setItem("athary_visit_logged", "1");
    } catch {
      // Ignore storage access errors
    }
    const visitPayload = {
      eventType: "visit" as const,
      name: user?.name || "زائر",
      email: user?.email || "-",
    };
    appendLocalActivityLog(visitPayload);
    const apiBase = getApiBase();
    if (!isStandaloneFileMode() || apiBase) {
      void fetch(`${apiBase}/api/activity/log`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(visitPayload),
      }).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Hydrate saved chats & library state when user signs in
  useEffect(() => {
    if (!user) {
      setChats([]);
      setActiveChatId(null);
      setLibraryState({ savedBooks: [], readingProgress: {} });
      return;
    }
    const storedChats = loadUserChats(user.email);
    const storedActiveId = loadActiveChatId(user.email);
    setChats(sortChats(storedChats));
    setLibraryState(loadLibraryState(user.email));
    if (
      storedActiveId &&
      storedChats.some((chat) => chat.id === storedActiveId)
    ) {
      setActiveChatId(storedActiveId);
    } else {
      setActiveChatId(null);
    }
  }, [user]);

  // Persist chats to localStorage whenever they change
  useEffect(() => {
    if (!user) return;
    saveUserChats(user.email, chats);
  }, [user, chats]);

  // Persist active chat ID
  useEffect(() => {
    if (!user) return;
    saveActiveChatId(user.email, activeChatId);
  }, [user, activeChatId]);

  // Listen to Firebase Auth for cross-device Cloud Sync
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser && fbUser.emailVerified) {
        setCloudUid(fbUser.uid);
      } else {
        setCloudUid(null);
        syncedUidRef.current = null;
      }
    });
    return unsubscribe;
  }, []);

  // One-time cloud pull & smart merge when Firebase user is authenticated
  useEffect(() => {
    if (!cloudUid || !user || syncedUidRef.current === cloudUid) return;
    syncedUidRef.current = cloudUid;
    let cancelled = false;

    void syncPullAllUserData(cloudUid).then((cloud) => {
      if (cancelled || !cloud) return;

      // Merge chats by newest updatedAt
      const chatMap = new Map<string, ChatSession>();
      for (const c of latestChatsRef.current) chatMap.set(c.id, c);
      for (const c of cloud.chats) {
        const local = chatMap.get(c.id);
        if (!local || c.updatedAt > local.updatedAt) {
          chatMap.set(c.id, c);
        }
      }
      const mergedChats = sortChats(Array.from(chatMap.values()));
      setChats(mergedChats);
      saveUserChats(user.email, mergedChats);

      // Merge savedBooks by newest savedAt
      const savedMap = new Map<string, SavedLibraryBookRecord>();
      for (const b of latestLibStateRef.current.savedBooks) savedMap.set(b.id, b);
      for (const b of cloud.savedBooks) {
        const local = savedMap.get(b.id);
        if (!local || b.savedAt >= local.savedAt) {
          savedMap.set(b.id, b);
        }
      }
      const mergedSaved = Array.from(savedMap.values()).sort(
        (a, b) => b.savedAt - a.savedAt
      );

      // Merge readingProgress by newest updatedAt
      const progMap: Record<string, ReadingProgressRecord> = {
        ...latestLibStateRef.current.readingProgress,
      };
      for (const [bid, rec] of Object.entries(cloud.readingProgress)) {
        const local = progMap[bid];
        if (!local || rec.updatedAt >= local.updatedAt) {
          progMap[bid] = rec;
        }
      }
      const mergedLib: LibraryUserState = {
        savedBooks: mergedSaved,
        readingProgress: progMap,
      };
      setLibraryState(mergedLib);
      saveLibraryState(user.email, mergedLib);

      if (cloud.preferences) {
        setUserMemory((prev) => {
          const next: UserMemoryProfile = {
            ...prev,
            depth: cloud.preferences?.depth ?? prev.depth,
            userRole: cloud.preferences?.userRole ?? prev.userRole,
            preferredLang: cloud.preferences?.preferredLang ?? prev.preferredLang,
          };
          saveUserMemory(next);
          return next;
        });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [cloudUid, user]);

  // Helper: debounced chat sync (never writes on every token!)
  const scheduleChatSync = useCallback(
    (chatId: string) => {
      if (!cloudUid) return;
      const existingTimer = chatSyncTimersRef.current.get(chatId);
      if (existingTimer) window.clearTimeout(existingTimer);
      const timer = window.setTimeout(() => {
        chatSyncTimersRef.current.delete(chatId);
        const found = latestChatsRef.current.find((c) => c.id === chatId);
        if (found) {
          void syncUpsertChat(cloudUid, found).catch(() => {});
        }
      }, 1600);
      chatSyncTimersRef.current.set(chatId, timer);
    },
    [cloudUid]
  );

  // Sync completed chats automatically whenever loading/streaming finishes
  const prevBusyRef = useRef(false);
  useEffect(() => {
    const busy = isLoading || Boolean(streamingMessageId);
    if (prevBusyRef.current && !busy && activeChatId && cloudUid) {
      scheduleChatSync(activeChatId);
    }
    prevBusyRef.current = busy;
  }, [isLoading, streamingMessageId, activeChatId, cloudUid, scheduleChatSync]);

  // Clean up debounce timers on unmount
  useEffect(() => {
    const chatTimers = chatSyncTimersRef.current;
    const progTimers = progressSyncTimersRef.current;
    return () => {
      chatTimers.forEach((t) => window.clearTimeout(t));
      chatTimers.clear();
      progTimers.forEach((t) => window.clearTimeout(t));
      progTimers.clear();
      if (prefSyncTimerRef.current) window.clearTimeout(prefSyncTimerRef.current);
    };
  }, []);

  const activeChat = useMemo(
    () => chats.find((c) => c.id === activeChatId) ?? null,
    [chats, activeChatId]
  );

  const messages = activeChat?.messages ?? [];

  // Smooth word-by-word reveal animation for AI responses (stoppable at any time)
  const revealAssistantMessage = useCallback(
    (
      chatId: string,
      finalMessage: ChatMessage,
      onComplete?: () => void
    ) => {
      clearStreamTimer();
      const fullText = finalMessage.text || "";
      const tokens = fullText.match(/\S+\s*/g) || (fullText ? [fullText] : []);

      // If reply is very short or empty, append immediately
      if (tokens.length <= 4) {
        setChats((prev) =>
          prev.map((chat) =>
            chat.id === chatId
              ? {
                  ...chat,
                  updatedAt: Date.now(),
                  messages: [...chat.messages, finalMessage],
                }
              : chat
          )
        );
        setStreamingMessageId(null);
        setIsLoading(false);
        onComplete?.();
        return;
      }

      const msgId = finalMessage.id;
      // Genuine word-by-word streaming reveal (1 word at a time, gentle 2 for very long replies)
      const chunkSize = tokens.length > 280 ? 2 : 1;
      const intervalMs = tokens.length > 200 ? 28 : 38;
      let idx = chunkSize;

      const initialMessage: ChatMessage = {
        ...finalMessage,
        text: tokens.slice(0, idx).join(""),
        images: undefined,
        sources: undefined,
        matchedBooks: undefined,
        visualStudio: undefined,
      };

      setStreamingMessageId(msgId);
      setIsLoading(false);

      setChats((prev) =>
        prev.map((chat) =>
          chat.id === chatId
            ? {
                ...chat,
                updatedAt: Date.now(),
                messages: [...chat.messages, initialMessage],
              }
            : chat
        )
      );

      streamTimerRef.current = window.setInterval(() => {
        idx += chunkSize;
        if (idx >= tokens.length) {
          clearStreamTimer();
          setChats((prev) =>
            prev.map((chat) =>
              chat.id === chatId
                ? {
                    ...chat,
                    updatedAt: Date.now(),
                    messages: chat.messages.map((m) =>
                      m.id === msgId ? finalMessage : m
                    ),
                  }
                : chat
            )
          );
          setStreamingMessageId(null);
          onComplete?.();
          return;
        }

        const sliceText = tokens.slice(0, idx).join("");
        setChats((prev) =>
          prev.map((chat) =>
            chat.id === chatId
              ? {
                  ...chat,
                  messages: chat.messages.map((m) =>
                    m.id === msgId ? { ...m, text: sliceText } : m
                  ),
                }
              : chat
          )
        );
      }, intervalMs);
    },
    [clearStreamTimer]
  );

  // Register appendAiImage(imageUrl, caption) listener for dynamic AI visual replies
  const handleAppendAiImage = useCallback(
    (payload: AiImagePayload) => {
      if (!user) return;
      const now = Date.now();
      const imageMessage: ChatMessage = {
        id: safeId(),
        role: "model",
        text: "",
        images: [payload],
        timestamp: now,
      };

      setChats((prevChats) => {
        if (activeChatId && prevChats.some((c) => c.id === activeChatId)) {
          return prevChats.map((chat) =>
            chat.id === activeChatId
              ? {
                  ...chat,
                  updatedAt: now,
                  messages: [...chat.messages, imageMessage],
                }
              : chat
          );
        }
        const newId = safeId();
        setActiveChatId(newId);
        const newSession: ChatSession = {
          id: newId,
          title: payload.caption || "Visual reference",
          createdAt: now,
          updatedAt: now,
          messages: [imageMessage],
        };
        return sortChats([newSession, ...prevChats]);
      });
    },
    [user, activeChatId]
  );

  useEffect(() => {
    registerAppendAiImageListener(handleAppendAiImage);
    return () => registerAppendAiImageListener(null);
  }, [handleAppendAiImage]);

  const handleAuthenticated = (
    authenticatedUser: UserProfile,
    authMode: "register" | "login"
  ) => {
    saveCurrentUser(authenticatedUser);
    setUser(authenticatedUser);
    const authPayload = {
      eventType: authMode,
      name: authenticatedUser.name,
      email: authenticatedUser.email,
    };
    appendLocalActivityLog(authPayload);
    const apiBase = getApiBase();
    if (!isStandaloneFileMode() || apiBase) {
      void fetch(`${apiBase}/api/activity/log`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(authPayload),
      }).catch(() => {});
    }
  };

  const handleSignOut = () => {
    stopGeneration();
    void signOut(auth).catch(() => {});
    saveCurrentUser(null);
    setUser(null);
    setCloudUid(null);
    syncedUidRef.current = null;
    setDrawerOpen(false);
    setSplitBook(null);
  };

  const handleConnectCloudSync = () => {
    void signInWithPopup(auth, googleProvider)
      .then((cred) => {
        const fbUser = cred.user;
        if (fbUser && fbUser.email && user) {
          const updated: UserProfile = {
            ...user,
            avatarUrl: user.avatarUrl || fbUser.photoURL || undefined,
            provider: "google",
          };
          setUser(updated);
          saveCurrentUser(updated);
        }
      })
      .catch(() => {
        // Ignore cancelled popup
      });
  };

  const handleUpdateAvatar = (avatarDataUrl: string) => {
    if (!user) return;
    const updatedUser: UserProfile = { ...user, avatarUrl: avatarDataUrl };
    setUser(updatedUser);
    saveCurrentUser(updatedUser);
    updateStoredAccountAvatar(user.email, avatarDataUrl);
  };

  const handleNewChat = () => {
    stopGeneration();
    setActiveChatId(null);
  };

  const handleDeleteChat = (chatId: string) => {
    if (activeChatId === chatId) {
      stopGeneration();
      setActiveChatId(null);
    }
    setChats((prev) => prev.filter((c) => c.id !== chatId));
    if (cloudUid) void syncDeleteChat(cloudUid, chatId).catch(() => {});
  };

  const handleTogglePinChat = (chatId: string) => {
    setChats((prev) =>
      sortChats(
        prev.map((c) => (c.id === chatId ? { ...c, pinned: !c.pinned } : c))
      )
    );
    scheduleChatSync(chatId);
  };

  const handleRenameChat = (chatId: string, newTitle: string) => {
    const clean = newTitle.trim();
    if (!clean) return;
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, title: clean } : c))
    );
    scheduleChatSync(chatId);
  };

  const executeChatRequest = async (
    targetChatId: string,
    historyForRequest: ChatMessage[],
    latestUserText: string,
    latestAttachments: ChatAttachment[],
    effectiveSkillId: SkillId | null
  ) => {
    if (!user) return;
    const uploadedImgDataUrl = latestAttachments.find(
      (a) => a.kind === "image" && a.dataUrl
    )?.dataUrl;

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsLoading(true);

    try {
      const apiBase = getApiBase();
      if (isStandaloneFileMode() && !apiBase) {
        const offline = await generateStandaloneReply(
          latestUserText,
          latestAttachments
        );
        if (controller.signal.aborted) return;
        const aiMessage: ChatMessage = {
          id: safeId(),
          role: "model",
          text: offline.text,
          images: offline.images.length > 0 ? offline.images : undefined,
          timestamp: Date.now(),
        };
        revealAssistantMessage(targetChatId, aiMessage);
        return;
      }

      const contents = historyForRequest
        .filter((m) => !m.isError)
        .map((m) => ({
          role: m.role,
          parts: buildGeminiTurnParts(m),
        }))
        .filter((turn) => turn.parts.length > 0);

      // Add subtle split-book reading context on the latest user turn if open
      if (splitBook && contents.length > 0) {
        const lastTurn = contents[contents.length - 1];
        if (lastTurn.role === "user") {
          lastTurn.parts = [
            {
              text: `[User is currently reading "${splitBook.title}"${splitBook.author ? ` by ${splitBook.author}` : ""} inside Athary Split View.]`,
            },
            ...lastTurn.parts,
          ];
        }
      }

      const candidateBases = isStandaloneFileMode()
        ? getApiFallbacks()
        : [apiBase];

      let response: Response | null = null;
      let resolvedApiBase = apiBase;
      let lastNetworkErr: unknown = null;

      const shouldStream = effectiveSkillId !== "visual_studio";

      const sendToServer = (base: string) =>
        fetch(`${base}/api/chat`, {
          method: "POST",
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
            "x-user-email": encodeURIComponent(user.email),
            "x-user-name": encodeURIComponent(user.name),
          },
          body: JSON.stringify({
            contents,
            userMemory,
            ...(shouldStream ? { stream: true } : {}),
            ...(splitBook
              ? {
                  activeBook: {
                    id: splitBook.id,
                    title: splitBook.title,
                    author: splitBook.author,
                    language: splitBook.language,
                    pageNum: splitBookPage,
                    pageText: splitBookPageText,
                  },
                }
              : {}),
            ...(effectiveSkillId ? { skillId: effectiveSkillId } : {}),
            ...(effectiveSkillId === "visual_studio"
              ? { mediaMode: visualMediaMode }
              : {}),
          }),
        });

      for (const base of candidateBases) {
        const endpoint = `${base}/api/chat`;
        try {
          const attemptRes = await sendToServer(base);
          const contentType = attemptRes.headers.get("content-type") || "";
          if (
            candidateBases.length > 1 &&
            base &&
            !contentType.includes("application/json") &&
            !contentType.includes("text/event-stream")
          ) {
            const preview = await attemptRes.text().catch(() => "");
            console.warn("[Athary AI fallback triggered]", {
              endpoint,
              status: attemptRes.status,
              contentType,
              bodyPreview: preview.slice(0, 200),
            });
            throw new Error(
              `Non-JSON cross-origin response (HTTP ${attemptRes.status})`
            );
          }
          response = attemptRes;
          resolvedApiBase = base;
          break;
        } catch (err) {
          if (controller.signal.aborted) return;
          lastNetworkErr = err;
        }
      }

      if (controller.signal.aborted) return;

      if (!response) {
        if (isStandaloneFileMode()) {
          const offline = await generateStandaloneReply(
            latestUserText,
            latestAttachments
          );
          if (controller.signal.aborted) return;
          const aiMessage: ChatMessage = {
            id: safeId(),
            role: "model",
            text: offline.text,
            images: offline.images.length > 0 ? offline.images : undefined,
            timestamp: Date.now(),
          };
          revealAssistantMessage(targetChatId, aiMessage);
          return;
        }

        await new Promise((r) => setTimeout(r, 500));
        if (controller.signal.aborted) return;
        try {
          response = await sendToServer(apiBase);
          resolvedApiBase = apiBase;
        } catch (retryErr) {
          if (controller.signal.aborted) return;
          console.error("[Athary AI network error]", {
            endpoint: `${apiBase}/api/chat`,
            error: retryErr,
            initialError: lastNetworkErr,
          });
          throw lastNetworkErr instanceof Error
            ? new Error(
                "Could not reach the Athary AI server. Please check your connection and try again."
              )
            : new Error("Network error while contacting Athary AI.");
        }
      }

      const responseContentType = response.headers.get("content-type") || "";

      const buildFinalAiMessage = (
        msgId: string,
        payload: {
          text?: string;
          images?: AiImagePayload[];
          sources?: GroundedSource[];
          matchedBooks?: MatchedLibraryBook[];
          skillId?: SkillId;
          visualStudio?: VisualStudioPayload;
        }
      ): ChatMessage => {
        const { cleanedText, images: markdownImages } = extractImagesFromMarkdown(
          payload.text || ""
        );
        const serverImages = Array.isArray(payload.images)
          ? payload.images.map((img) => ({
              ...img,
              imageUrl:
                resolvedApiBase && img.imageUrl.startsWith("/")
                  ? `${resolvedApiBase}${img.imageUrl}`
                  : img.imageUrl,
            }))
          : [];
        const mergedImages = [...serverImages, ...markdownImages];

        const resolvedVisualStudio: VisualStudioPayload | undefined =
          payload.visualStudio
            ? {
                ...payload.visualStudio,
                uploadedImageUrl:
                  payload.visualStudio.uploadedImageUrl || uploadedImgDataUrl,
                scenes: Array.isArray(payload.visualStudio.scenes)
                  ? payload.visualStudio.scenes.map((scene) => ({
                      ...scene,
                      imageUrl:
                        resolvedApiBase &&
                        scene.imageUrl &&
                        scene.imageUrl.startsWith("/")
                          ? `${resolvedApiBase}${scene.imageUrl}`
                          : scene.imageUrl,
                    }))
                  : [],
              }
            : undefined;

        const resolvedMatchedBooks = Array.isArray(payload.matchedBooks)
          ? payload.matchedBooks.map((b) => ({
              ...b,
              coverUrl:
                resolvedApiBase && b.coverUrl.startsWith("/")
                  ? `${resolvedApiBase}${b.coverUrl}`
                  : b.coverUrl,
              pdfUrl:
                resolvedApiBase && b.pdfUrl.startsWith("/")
                  ? `${resolvedApiBase}${b.pdfUrl}`
                  : b.pdfUrl,
              downloadUrl:
                resolvedApiBase && b.downloadUrl.startsWith("/")
                  ? `${resolvedApiBase}${b.downloadUrl}`
                  : b.downloadUrl,
            }))
          : [];

        return {
          id: msgId,
          role: "model",
          text: cleanedText,
          images: mergedImages.length > 0 ? mergedImages : undefined,
          sources:
            Array.isArray(payload.sources) && payload.sources.length > 0
              ? payload.sources
              : undefined,
          matchedBooks:
            resolvedMatchedBooks.length > 0 ? resolvedMatchedBooks : undefined,
          skillId: payload.skillId || effectiveSkillId || undefined,
          visualStudio: resolvedVisualStudio,
          timestamp: Date.now(),
        };
      };

      // True real-time SSE token streaming
      if (
        response.ok &&
        responseContentType.includes("text/event-stream") &&
        response.body
      ) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        const msgId = safeId();
        let buffer = "";
        let accumulated = "";
        let createdBubble = false;
        let receivedDone = false;

        try {
          while (true) {
            const { value, done } = await reader.read();
            if (done || controller.signal.aborted) break;
            buffer += decoder.decode(value, { stream: true });
            const frames = buffer.split("\n\n");
            buffer = frames.pop() ?? "";

            for (const frame of frames) {
              const dataLine = frame
                .split("\n")
                .find((l) => l.startsWith("data:"));
              if (!dataLine) continue;
              const jsonStr = dataLine.slice(5).trim();
              if (!jsonStr) continue;
              let event: {
                type?: string;
                text?: string;
                payload?: {
                  text?: string;
                  images?: AiImagePayload[];
                  sources?: GroundedSource[];
                  matchedBooks?: MatchedLibraryBook[];
                  skillId?: SkillId;
                  visualStudio?: VisualStudioPayload;
                };
                error?: string;
              };
              try {
                event = JSON.parse(jsonStr);
              } catch {
                continue;
              }

              if (event.type === "delta" && event.text) {
                accumulated += event.text;
                if (!createdBubble) {
                  createdBubble = true;
                  setIsLoading(false);
                  setStreamingMessageId(msgId);
                  const starterMsg: ChatMessage = {
                    id: msgId,
                    role: "model",
                    text: accumulated,
                    skillId: effectiveSkillId || undefined,
                    timestamp: Date.now(),
                  };
                  setChats((prev) =>
                    prev.map((chat) =>
                      chat.id === targetChatId
                        ? {
                            ...chat,
                            updatedAt: Date.now(),
                            messages: [...chat.messages, starterMsg],
                          }
                        : chat
                    )
                  );
                } else {
                  const snapshot = accumulated;
                  setChats((prev) =>
                    prev.map((chat) =>
                      chat.id === targetChatId
                        ? {
                            ...chat,
                            messages: chat.messages.map((m) =>
                              m.id === msgId ? { ...m, text: snapshot } : m
                            ),
                          }
                        : chat
                    )
                  );
                }
              } else if (event.type === "done" && event.payload) {
                receivedDone = true;
                const finalMsg = buildFinalAiMessage(msgId, event.payload);
                setChats((prev) =>
                  prev.map((chat) => {
                    if (chat.id !== targetChatId) return chat;
                    const exists = chat.messages.some((m) => m.id === msgId);
                    return {
                      ...chat,
                      updatedAt: Date.now(),
                      messages: exists
                        ? chat.messages.map((m) => (m.id === msgId ? finalMsg : m))
                        : [...chat.messages, finalMsg],
                    };
                  })
                );
                setStreamingMessageId(null);
                setIsLoading(false);
              } else if (event.type === "error") {
                throw new Error(
                  event.error || "Athary AI streaming failed. Please try again."
                );
              }
            }
          }
        } finally {
          reader.cancel().catch(() => {});
          if (createdBubble) setStreamingMessageId(null);
        }

        if (!receivedDone && !controller.signal.aborted && !createdBubble) {
          throw new Error("Stream ended unexpectedly. Please try again.");
        }
        return;
      }

      const rawResponseText = await response.text();
      if (controller.signal.aborted) return;

      let data: {
        text?: string;
        images?: AiImagePayload[];
        sources?: GroundedSource[];
        matchedBooks?: MatchedLibraryBook[];
        skillId?: SkillId;
        visualStudio?: VisualStudioPayload;
        error?: string;
      } = {};

      try {
        data = rawResponseText
          ? (JSON.parse(rawResponseText) as typeof data)
          : {};
      } catch (parseErr) {
        console.error("[Athary AI invalid JSON response]", {
          endpoint: `${resolvedApiBase}/api/chat`,
          status: response.status,
          statusText: response.statusText,
          contentType: responseContentType,
          responseText: rawResponseText.slice(0, 1000),
          parseError: parseErr,
        });
        const cleanSnippet = rawResponseText
          .replace(/<[^>]+>/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 180);
        throw new Error(
          `Server returned non-JSON response (HTTP ${response.status}${
            response.statusText ? ` ${response.statusText}` : ""
          }): ${cleanSnippet || "Empty response body"}`
        );
      }

      if (!response.ok || (!data.text && !data.visualStudio)) {
        console.error("[Athary AI API error]", {
          endpoint: `${resolvedApiBase}/api/chat`,
          status: response.status,
          statusText: response.statusText,
          contentType: responseContentType,
          responseText: rawResponseText.slice(0, 1000),
        });
        throw new Error(
          data.error ||
            `Athary AI request failed (HTTP ${response.status}). Please try again.`
        );
      }

      const aiMessage = buildFinalAiMessage(safeId(), data);
      revealAssistantMessage(targetChatId, aiMessage);
    } catch (err: unknown) {
      if (
        controller.signal.aborted ||
        (err instanceof DOMException && err.name === "AbortError")
      ) {
        return;
      }
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong while contacting Athary AI.";
      const errorBubble: ChatMessage = {
        id: safeId(),
        role: "model",
        text: message,
        timestamp: Date.now(),
        isError: true,
      };

      setChats((prev) =>
        prev.map((chat) =>
          chat.id === targetChatId
            ? {
                ...chat,
                updatedAt: Date.now(),
                messages: [...chat.messages, errorBubble],
              }
            : chat
        )
      );
      setIsLoading(false);
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
    }
  };

  const handleSendMessage = async (
    text: string,
    attachments: ChatAttachment[],
    overrideSkillId?: SkillId | null
  ) => {
    if (!user || isLoading || streamingMessageId) return;
    const effectiveSkillId =
      overrideSkillId !== undefined ? overrideSkillId : activeSkillId;

    if (text.trim()) {
      setUserMemory((prev) => updateMemoryFromMessage(prev, text));
    }

    const now = Date.now();
    const userMessage: ChatMessage = {
      id: safeId(),
      role: "user",
      text,
      attachments: attachments.length > 0 ? attachments : undefined,
      timestamp: now,
    };

    let targetChatId = activeChatId;
    let updatedHistory: ChatMessage[] = [];

    if (targetChatId && chats.some((c) => c.id === targetChatId)) {
      const current = chats.find((c) => c.id === targetChatId)!;
      updatedHistory = [...current.messages, userMessage];
      setChats((prev) =>
        sortChats(
          prev.map((chat) =>
            chat.id === targetChatId
              ? {
                  ...chat,
                  title:
                    chat.messages.length === 0
                      ? buildChatTitle(text, attachments)
                      : chat.title,
                  updatedAt: now,
                  messages: updatedHistory,
                }
              : chat
          )
        )
      );
    } else {
      targetChatId = safeId();
      updatedHistory = [userMessage];
      const newChat: ChatSession = {
        id: targetChatId,
        title: buildChatTitle(text, attachments),
        createdAt: now,
        updatedAt: now,
        messages: updatedHistory,
      };
      setActiveChatId(targetChatId);
      setChats((prev) => sortChats([newChat, ...prev]));
    }

    await executeChatRequest(
      targetChatId,
      updatedHistory,
      text,
      attachments,
      effectiveSkillId
    );
  };

  const handleRegenerate = async (assistantMessageId: string) => {
    if (!activeChat || isLoading || streamingMessageId) return;
    const idx = activeChat.messages.findIndex((m) => m.id === assistantMessageId);
    if (idx <= 0) return;

    const trimmedHistory = activeChat.messages.slice(0, idx);
    const prevUserMsg = [...trimmedHistory]
      .reverse()
      .find((m) => m.role === "user");
    if (!prevUserMsg) return;

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === activeChat.id
          ? { ...chat, updatedAt: Date.now(), messages: trimmedHistory }
          : chat
      )
    );

    await executeChatRequest(
      activeChat.id,
      trimmedHistory,
      prevUserMsg.text,
      prevUserMsg.attachments ?? [],
      activeSkillId
    );
  };

  const handleEditUserMessage = async (
    userMessageId: string,
    newText: string
  ) => {
    if (!activeChat || isLoading || streamingMessageId) return;
    const idx = activeChat.messages.findIndex((m) => m.id === userMessageId);
    if (idx < 0) return;

    const targetMsg = activeChat.messages[idx];
    const updatedUserMsg: ChatMessage = {
      ...targetMsg,
      text: newText,
      timestamp: Date.now(),
    };
    const nextHistory = [...activeChat.messages.slice(0, idx), updatedUserMsg];

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === activeChat.id
          ? {
              ...chat,
              title: idx === 0 ? buildChatTitle(newText, targetMsg.attachments ?? []) : chat.title,
              updatedAt: Date.now(),
              messages: nextHistory,
            }
          : chat
      )
    );

    await executeChatRequest(
      activeChat.id,
      nextHistory,
      newText,
      targetMsg.attachments ?? [],
      activeSkillId
    );
  };

  const schedulePrefSync = useCallback(
    (next: UserMemoryProfile) => {
      if (!cloudUid) return;
      if (prefSyncTimerRef.current) window.clearTimeout(prefSyncTimerRef.current);
      prefSyncTimerRef.current = window.setTimeout(() => {
        prefSyncTimerRef.current = null;
        void syncUpsertPreferences(cloudUid, next).catch(() => {});
      }, 1000);
    },
    [cloudUid]
  );

  const handleToggleSaveBook = useCallback(
    (book: Omit<SavedLibraryBookRecord, "savedAt">) => {
      if (!user) return;
      const wasSaved = latestLibStateRef.current.savedBooks.some(
        (b) => b.id === book.id
      );
      const nextState = toggleSavedBook(user.email, book);
      setLibraryState(nextState);
      if (cloudUid) {
        if (wasSaved) {
          void syncDeleteSavedBook(cloudUid, book.id).catch(() => {});
        } else {
          const added = nextState.savedBooks.find((b) => b.id === book.id);
          if (added) void syncUpsertSavedBook(cloudUid, added).catch(() => {});
        }
      }
    },
    [user, cloudUid]
  );

  const handleUpdateReadingProgress = useCallback(
    (record: Omit<ReadingProgressRecord, "updatedAt">) => {
      if (!user) return;
      const nextState = updateReadingProgress(user.email, record);
      setLibraryState(nextState);
      if (cloudUid) {
        const existingTimer = progressSyncTimersRef.current.get(record.bookId);
        if (existingTimer) window.clearTimeout(existingTimer);
        const timer = window.setTimeout(() => {
          progressSyncTimersRef.current.delete(record.bookId);
          const latest = latestLibStateRef.current.readingProgress[record.bookId];
          if (latest) void syncUpsertReadingProgress(cloudUid, latest).catch(() => {});
        }, 1500);
        progressSyncTimersRef.current.set(record.bookId, timer);
      }
    },
    [user, cloudUid]
  );

  const isGenerating = isLoading || Boolean(streamingMessageId);

  if (!user) {
    return <AuthScreen onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="athary-bg h-[100dvh] w-full flex flex-col overflow-hidden relative">
      <OfflineIndicator />

      {/* Top Bar: Left Athary Badge | Right User Avatar Drawer Trigger */}
      <header className="w-full px-3.5 sm:px-7 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 flex items-center justify-between shrink-0 z-20">
        <button
          type="button"
          onClick={handleNewChat}
          title="Athary AI — Start new chat"
          aria-label="Athary AI home"
          className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 active:scale-95 transition-transform cursor-pointer"
        >
          <AtharyEmblem
            variant="badge"
            size={40}
            className="w-10 h-10 sm:w-11 sm:h-11 athary-emblem-shadow"
          />
        </button>

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          title={`${user.name} · ${user.email}`}
          aria-label={`Open profile and chat history for ${user.name}`}
          className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 hover:scale-105 active:scale-95 transition-transform cursor-pointer"
        >
          <UserAvatar
            name={user.name}
            avatarUrl={user.avatarUrl}
            size={40}
            className="w-10 h-10 sm:w-11 sm:h-11 athary-emblem-shadow"
          />
        </button>
      </header>

      {/* Main Workspace: Full Chat OR Responsive 50/50 Split View (Reader + Chat) */}
      <div
        className={`flex-1 min-h-0 flex ${
          splitBook ? "flex-col lg:flex-row" : "flex-col"
        } overflow-hidden`}
      >
          {splitBook && (
            <section
              aria-label="Split View Reader"
              className="h-[46%] lg:h-full lg:w-1/2 min-w-0 min-h-0 flex flex-col border-b lg:border-b-0 lg:border-r border-white/15 bg-[#050505]"
            >
              <div
                dir="ltr"
                className="px-3.5 py-2.5 bg-[#0a0a0a] border-b border-white/12 flex items-center justify-between gap-2 shrink-0"
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <BookOpen className="w-4 h-4 text-blue-400 shrink-0" />
                  <p
                    dir={splitBook.language === "ar" ? "rtl" : "ltr"}
                    className="text-[13px] font-semibold text-white truncate"
                  >
                    {splitBook.title}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      void handleSendMessage(
                        `لخّص لي أهم الأفكار والاكتشافات في "${splitBook.title}"${splitBook.author ? ` (${splitBook.author})` : ""}`,
                        [],
                        null
                      );
                    }}
                    disabled={isGenerating}
                    title="Ask Athary AI to summarize this book"
                    className="h-8 px-2.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/35 border border-blue-500/35 text-blue-200 text-[11.5px] font-medium inline-flex items-center gap-1 disabled:opacity-50 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Summarize</span>
                  </button>

                  <a
                    href={splitBook.downloadUrl}
                    download={`Athary-${splitBook.id}.pdf`}
                    title="Download PDF"
                    className="athary-btn-download h-8 px-2.5 rounded-lg text-[11.5px] font-semibold inline-flex items-center gap-1 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Download</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setSplitBook(null)}
                    aria-label="Close split view"
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 min-h-0 overflow-hidden">
                <AtharyPdfReader
                  pdfUrl={splitBook.pdfUrl}
                  bookTitle={splitBook.title}
                  initialPage={splitBook.initialPage ?? getSavedBookPage(libraryState, splitBook.id)}
                  onPageChange={(p, txt, totalPages) => {
                    setSplitBookPage(p);
                    setSplitBookPageText(txt);
                    handleUpdateReadingProgress({
                      bookId: splitBook.id,
                      title: splitBook.title,
                      author: splitBook.author,
                      year: splitBook.year,
                      language: splitBook.language,
                      coverUrl: `/api/book-file?id=${encodeURIComponent(splitBook.id)}&mode=cover`,
                      pdfUrl: splitBook.pdfUrl,
                      downloadUrl: splitBook.downloadUrl,
                      pageNum: p,
                      numPages: totalPages,
                    });
                  }}
                />
              </div>
            </section>
          )}

          {/* Chat Column */}
          <div
            className={`${
              splitBook ? "flex-1 lg:w-1/2" : "flex-1"
            } min-w-0 min-h-0 flex flex-col overflow-hidden`}
          >
            <ChatArea
              messages={messages}
              isLoading={isLoading}
              streamingMessageId={streamingMessageId}
              activeSkillId={activeSkillId}
              onRegenerate={(id) => void handleRegenerate(id)}
              onEditUserMessage={(id, next) =>
                void handleEditUserMessage(id, next)
              }
              onOpenLibraryBook={(book) => {
                const resumePage = getSavedBookPage(libraryState, book.id);
                setSplitBookPage(resumePage);
                setSplitBookPageText("");
                setSplitBook({
                  id: book.id,
                  title: book.title,
                  author: book.author || "",
                  year: book.year,
                  language: book.language,
                  pdfUrl: book.pdfUrl,
                  downloadUrl: book.downloadUrl,
                  initialPage: resumePage,
                });
              }}
            />

            <ChatInputBar
              onSend={(text, attachments) =>
                void handleSendMessage(text, attachments)
              }
              onStop={stopGeneration}
              isGenerating={isGenerating}
              disabled={isGenerating}
              activeSkillId={activeSkillId}
              visualMediaMode={visualMediaMode}
              onSelectSkill={setActiveSkillId}
              onChangeMediaMode={setVisualMediaMode}
              onOpenSkills={() => setSkillsModalOpen(true)}
              isSplitView={Boolean(splitBook)}
              splitBookTitle={splitBook?.title}
              splitBookPage={splitBook ? splitBookPage : undefined}
            />
          </div>
      </div>

      {/* On-Demand Slide-Out Drawer (opens only when user clicks Avatar) */}
      <SideDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        user={user}
        chats={chats}
        activeChatId={activeChatId}
        activeSkillId={activeSkillId}
        onNewChat={handleNewChat}
        onOpenAtlas={() => setAtlasOpen(true)}
        onOpenSkills={() => setSkillsModalOpen(true)}
        onSelectChat={(chatId) => setActiveChatId(chatId)}
        onDeleteChat={handleDeleteChat}
        onTogglePinChat={handleTogglePinChat}
        onRenameChat={handleRenameChat}
        onUpdateAvatar={handleUpdateAvatar}
        onSignOut={handleSignOut}
        answerDepth={userMemory.depth}
        isCloudSynced={Boolean(cloudUid)}
        onConnectCloudSync={handleConnectCloudSync}
        onChangeAnswerDepth={(depth) => {
          setUserMemory((prev) => {
            const next = { ...prev, depth };
            saveUserMemory(next);
            schedulePrefSync(next);
            return next;
          });
        }}
      />

      {/* 5 Branded Specialized AI Skills Modal */}
      <SkillsModal
        isOpen={skillsModalOpen}
        activeSkillId={activeSkillId}
        onClose={() => setSkillsModalOpen(false)}
        onSelectSkill={(skillId, starterPrompt) => {
          setActiveSkillId(skillId);
          if (skillId && starterPrompt) {
            void handleSendMessage(starterPrompt, [], skillId);
          }
        }}
      />

      {/* Athary Library Modal (Books, Magazines, Newspapers, Comics, Saved, Archive Info) */}
      <AtlasModal
        isOpen={atlasOpen}
        onClose={() => setAtlasOpen(false)}
        libraryState={libraryState}
        onToggleSaveBook={handleToggleSaveBook}
        onUpdateReadingProgress={handleUpdateReadingProgress}
        onSelectTopic={(promptText) => {
          void handleSendMessage(promptText, [], null);
        }}
        onOpenSplitView={(book) => {
          const resumePage = book.initialPage ?? getSavedBookPage(libraryState, book.id);
          setSplitBookPage(resumePage);
          setSplitBookPageText("");
          setSplitBook({ ...book, initialPage: resumePage });
        }}
      />
    </div>
  );
}

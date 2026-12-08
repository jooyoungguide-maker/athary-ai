import { useCallback, useEffect, useMemo, useState } from "react";
import { AtlasModal } from "./components/AtlasModal";
import { AuthScreen } from "./components/AuthScreen";
import { AtharyEmblem, UserAvatar } from "./components/BrandAssets";
import { ChatArea } from "./components/ChatArea";
import { ChatInputBar } from "./components/ChatInputBar";
import { OfflineIndicator } from "./components/OfflineIndicator";
import { SideDrawer } from "./components/SideDrawer";
import {
  AiImagePayload,
  ChatAttachment,
  ChatMessage,
  ChatSession,
  UserProfile,
} from "./types/chat";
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
    if (!saved || !saved.email || !saved.name || saved.provider === "google") {
      return null;
    }
    return saved;
  });
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [atlasOpen, setAtlasOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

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

  // Hydrate saved chats when user signs in
  useEffect(() => {
    if (!user) {
      setChats([]);
      setActiveChatId(null);
      return;
    }
    const storedChats = loadUserChats(user.email);
    const storedActiveId = loadActiveChatId(user.email);
    setChats(storedChats);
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

  const activeChat = useMemo(
    () => chats.find((c) => c.id === activeChatId) ?? null,
    [chats, activeChatId]
  );

  const messages = activeChat?.messages ?? [];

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
        return [newSession, ...prevChats];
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
    saveCurrentUser(null);
    setUser(null);
    setDrawerOpen(false);
  };

  const handleUpdateAvatar = (avatarDataUrl: string) => {
    if (!user) return;
    const updatedUser: UserProfile = { ...user, avatarUrl: avatarDataUrl };
    setUser(updatedUser);
    saveCurrentUser(updatedUser);
    updateStoredAccountAvatar(user.email, avatarDataUrl);
  };

  const handleNewChat = () => {
    setActiveChatId(null);
  };

  const handleDeleteChat = (chatId: string) => {
    setChats((prev) => prev.filter((c) => c.id !== chatId));
    if (activeChatId === chatId) {
      setActiveChatId(null);
    }
  };

  const handleSendMessage = async (
    text: string,
    attachments: ChatAttachment[]
  ) => {
    if (!user || isLoading) return;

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
        prev
          .map((chat) =>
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
          .sort((a, b) => b.updatedAt - a.updatedAt)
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
      setChats((prev) => [newChat, ...prev]);
    }

    setIsLoading(true);

    try {
      const apiBase = getApiBase();
      if (isStandaloneFileMode() && !apiBase) {
        const offline = await generateStandaloneReply(text, attachments);
        const aiMessage: ChatMessage = {
          id: safeId(),
          role: "model",
          text: offline.text,
          images: offline.images.length > 0 ? offline.images : undefined,
          timestamp: Date.now(),
        };
        setChats((prev) =>
          prev.map((chat) =>
            chat.id === targetChatId
              ? {
                  ...chat,
                  updatedAt: Date.now(),
                  messages: [...chat.messages, aiMessage],
                }
              : chat
          )
        );
        return;
      }

      const contents = updatedHistory
        .filter((m) => !m.isError)
        .map((m) => ({
          role: m.role,
          parts: buildGeminiTurnParts(m),
        }))
        .filter((turn) => turn.parts.length > 0);

      const candidateBases = isStandaloneFileMode()
        ? getApiFallbacks()
        : [apiBase];

      let response: Response | null = null;
      let resolvedApiBase = apiBase;
      let lastNetworkErr: unknown = null;

      const sendToServer = (base: string) =>
        fetch(`${base}/api/chat`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-user-email": encodeURIComponent(user.email),
            "x-user-name": encodeURIComponent(user.name),
          },
          body: JSON.stringify({ contents }),
        });

      for (const base of candidateBases) {
        const endpoint = `${base}/api/chat`;
        try {
          const attemptRes = await sendToServer(base);
          const contentType = attemptRes.headers.get("content-type") || "";
          if (
            candidateBases.length > 1 &&
            base &&
            !contentType.includes("application/json")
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
          lastNetworkErr = err;
        }
      }

      if (!response) {
        if (isStandaloneFileMode()) {
          const offline = await generateStandaloneReply(text, attachments);
          const aiMessage: ChatMessage = {
            id: safeId(),
            role: "model",
            text: offline.text,
            images: offline.images.length > 0 ? offline.images : undefined,
            timestamp: Date.now(),
          };
          setChats((prev) =>
            prev.map((chat) =>
              chat.id === targetChatId
                ? {
                    ...chat,
                    updatedAt: Date.now(),
                    messages: [...chat.messages, aiMessage],
                  }
                : chat
            )
          );
          return;
        }

        // Retry once on transient web network glitch
        await new Promise((r) => setTimeout(r, 500));
        try {
          response = await sendToServer(apiBase);
          resolvedApiBase = apiBase;
        } catch (retryErr) {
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

      const rawResponseText = await response.text();
      const responseContentType = response.headers.get("content-type") || "";
      let data: {
        text?: string;
        images?: AiImagePayload[];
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

      if (!response.ok || !data.text) {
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

      const { cleanedText, images: markdownImages } = extractImagesFromMarkdown(
        data.text
      );
      const serverImages = Array.isArray(data.images)
        ? data.images.map((img) => ({
            ...img,
            imageUrl:
              resolvedApiBase && img.imageUrl.startsWith("/")
                ? `${resolvedApiBase}${img.imageUrl}`
                : img.imageUrl,
          }))
        : [];
      const mergedImages = [...serverImages, ...markdownImages];

      const aiMessage: ChatMessage = {
        id: safeId(),
        role: "model",
        text: cleanedText,
        images: mergedImages.length > 0 ? mergedImages : undefined,
        timestamp: Date.now(),
      };

      setChats((prev) =>
        prev.map((chat) =>
          chat.id === targetChatId
            ? {
                ...chat,
                updatedAt: Date.now(),
                messages: [...chat.messages, aiMessage],
              }
            : chat
        )
      );
    } catch (err: unknown) {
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
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return <AuthScreen onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="athary-bg h-screen w-full flex flex-col overflow-hidden relative">
      <OfflineIndicator />

      {/* Top Bar: Left Athary Badge | Right User Avatar Drawer Trigger */}
      <header className="w-full px-5 sm:px-7 py-4 flex items-center justify-between shrink-0 z-20">
        <button
          type="button"
          onClick={handleNewChat}
          title="Athary AI — Start new chat"
          aria-label="Athary AI home"
          className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 active:scale-95 transition-transform cursor-pointer"
        >
          <AtharyEmblem variant="badge" size={44} />
        </button>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            title={`${user.name} · ${user.email}`}
            aria-label={`Open profile and chat history for ${user.name}`}
            className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 hover:scale-105 active:scale-95 transition-transform cursor-pointer"
          >
            <UserAvatar name={user.name} avatarUrl={user.avatarUrl} size={44} />
          </button>
        </div>
      </header>

      {/* Main Chat / Welcome Area */}
      <ChatArea messages={messages} isLoading={isLoading} />

      {/* Bottom Floating Dark Pill Input Bar */}
      <ChatInputBar onSend={handleSendMessage} disabled={isLoading} />

      {/* Slide-out Side Drawer */}
      <SideDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        user={user}
        chats={chats}
        activeChatId={activeChatId}
        onNewChat={handleNewChat}
        onOpenAtlas={() => setAtlasOpen(true)}
        onSelectChat={(chatId) => setActiveChatId(chatId)}
        onDeleteChat={handleDeleteChat}
        onUpdateAvatar={handleUpdateAvatar}
        onSignOut={handleSignOut}
      />

      {/* 400+ Visual Egyptology Atlas Modal */}
      <AtlasModal
        isOpen={atlasOpen}
        onClose={() => setAtlasOpen(false)}
        onSelectTopic={(promptText) => {
          void handleSendMessage(promptText, []);
        }}
      />
    </div>
  );
}

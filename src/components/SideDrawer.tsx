import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Camera,
  Check,
  Download,
  LogOut,
  MessageSquare,
  Pencil,
  Pin,
  Plus,
  Search,
  Share2,
  Trash2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { usePWAInstall } from "../hooks/usePWAInstall";
import type { ChatSession, SkillId, UserProfile } from "../types/chat";
import { UserAvatar } from "./BrandAssets";

interface SideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  chats: ChatSession[];
  activeChatId: string | null;
  activeSkillId?: SkillId | null;
  onNewChat: () => void;
  onOpenAtlas: () => void;
  onOpenSkills: () => void;
  onSelectChat: (chatId: string) => void;
  onDeleteChat: (chatId: string) => void;
  onTogglePinChat: (chatId: string) => void;
  onRenameChat: (chatId: string, newTitle: string) => void;
  onUpdateAvatar: (avatarDataUrl: string) => void;
  onSignOut: () => void;
  answerDepth?: "simple" | "balanced" | "academic";
  onChangeAnswerDepth?: (depth: "simple" | "balanced" | "academic") => void;
  isCloudSynced?: boolean;
  onConnectCloudSync?: () => void;
}

interface SidebarContentProps {
  user: UserProfile;
  chats: ChatSession[];
  activeChatId: string | null;
  activeSkillId?: SkillId | null;
  onNewChat: () => void;
  onOpenAtlas: () => void;
  onOpenSkills: () => void;
  onSelectChat: (chatId: string) => void;
  onDeleteChat: (chatId: string) => void;
  onTogglePinChat: (chatId: string) => void;
  onRenameChat: (chatId: string, newTitle: string) => void;
  onUpdateAvatar: (avatarDataUrl: string) => void;
  onSignOut: () => void;
  answerDepth?: "simple" | "balanced" | "academic";
  onChangeAnswerDepth?: (depth: "simple" | "balanced" | "academic") => void;
  isCloudSynced?: boolean;
  onConnectCloudSync?: () => void;
  closeButton: React.ReactNode;
  afterAction?: () => void;
}

const SidebarContent: React.FC<SidebarContentProps> = ({
  user,
  chats,
  activeChatId,
  onNewChat,
  onOpenAtlas,
  onSelectChat,
  onDeleteChat,
  onTogglePinChat,
  onRenameChat,
  onUpdateAvatar,
  onSignOut,
  answerDepth = "balanced",
  onChangeAnswerDepth,
  isCloudSynced = false,
  onConnectCloudSync,
  closeButton,
  afterAction,
}) => {
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [sharedId, setSharedId] = useState<string | null>(null);
  const [iosHint, setIosHint] = useState(false);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") onUpdateAvatar(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const filteredChats = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = q
      ? chats.filter(
          (c) =>
            (c.title || "").toLowerCase().includes(q) ||
            c.messages.some((m) => m.text.toLowerCase().includes(q))
        )
      : chats;
    return [...list].sort((a, b) => {
      const pinDiff = Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
      if (pinDiff !== 0) return pinDiff;
      return b.updatedAt - a.updatedAt;
    });
  }, [chats, searchQuery]);

  const pinnedChats = filteredChats.filter((c) => c.pinned);
  const regularChats = filteredChats.filter((c) => !c.pinned);

  const commitRename = (chatId: string) => {
    const cleaned = editTitle.trim();
    if (cleaned) onRenameChat(chatId, cleaned);
    setEditingId(null);
  };

  const handleShareChat = async (chat: ChatSession) => {
    const transcript = [
      `Athary AI — ${chat.title || "Conversation"}`,
      "",
      ...chat.messages.map(
        (m) => `${m.role === "user" ? "You" : "Athary AI"}:\n${m.text}`
      ),
    ].join("\n\n---\n\n");

    try {
      if (navigator.share) {
        await navigator.share({ title: chat.title, text: transcript });
      } else {
        await navigator.clipboard.writeText(transcript);
      }
      setSharedId(chat.id);
      setTimeout(() => setSharedId((id) => (id === chat.id ? null : id)), 1600);
    } catch {
      // ignore cancel
    }
  };

  const renderChatRow = (chat: ChatSession) => {
    const isActive = chat.id === activeChatId;
    const isEditing = editingId === chat.id;

    return (
      <div
        key={chat.id}
        className={`group flex items-center gap-1 rounded-xl transition-colors ${
          isActive
            ? "bg-blue-600/18 border border-blue-500/30"
            : "hover:bg-[var(--athary-surface-hover)] border border-transparent"
        }`}
      >
        {isEditing ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              commitRename(chat.id);
            }}
            className="flex-1 flex items-center gap-1.5 px-2.5 py-2"
          >
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setEditingId(null);
              }}
              autoFocus
              className="flex-1 min-w-0 h-7 px-2 rounded-lg athary-surface border text-[13px] outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              aria-label="Save title"
              className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
            </button>
          </form>
        ) : (
          <>
            <button
              type="button"
              onClick={() => {
                onSelectChat(chat.id);
                afterAction?.();
              }}
              className="flex-1 min-w-0 px-3 py-2.5 text-left flex items-center gap-2.5 cursor-pointer"
            >
              <MessageSquare
                className={`w-3.5 h-3.5 shrink-0 ${
                  isActive ? "text-blue-500" : "text-[var(--athary-text-muted)]"
                }`}
              />
              <p dir="auto" className="text-[13.5px] font-medium truncate min-w-0 flex-1">
                {chat.title || "New conversation"}
              </p>
            </button>

            <div className="flex items-center gap-0.5 pr-1.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity shrink-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onTogglePinChat(chat.id);
                }}
                title={chat.pinned ? "Unpin" : "Pin"}
                aria-label={chat.pinned ? "Unpin chat" : "Pin chat"}
                className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                  chat.pinned
                    ? "text-blue-500 bg-blue-500/15"
                    : "text-[var(--athary-text-muted)] hover:text-blue-400 hover:bg-blue-500/10"
                }`}
              >
                <Pin className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setEditingId(chat.id);
                  setEditTitle(chat.title || "");
                }}
                title="Rename"
                aria-label="Rename chat"
                className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--athary-text-muted)] hover:text-blue-400 hover:bg-blue-500/10 transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  void handleShareChat(chat);
                }}
                title="Share / Copy"
                aria-label="Share chat"
                className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--athary-text-muted)] hover:text-blue-400 hover:bg-blue-500/10 transition-colors cursor-pointer"
              >
                {sharedId === chat.id ? (
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <Share2 className="w-3.5 h-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteChat(chat.id);
                }}
                title="Delete"
                aria-label="Delete chat"
                className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--athary-text-muted)] hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full p-4">
      {/* Top Profile Row */}
      <div className="flex items-center justify-between gap-2 pb-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => avatarInputRef.current?.click()}
            title="Upload custom profile photo"
            className="relative group rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 shrink-0 cursor-pointer"
          >
            <UserAvatar name={user.name} avatarUrl={user.avatarUrl} size={40} />
            <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full athary-surface-2 border flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera className="w-2.5 h-2.5" />
            </span>
          </button>
          <input
            ref={avatarInputRef}
            type="file"
            accept="image/*"
            onChange={handleAvatarFile}
            className="hidden"
          />
          <div className="min-w-0">
            <p className="text-[14px] font-semibold truncate">{user.name}</p>
            <p className="text-[11.5px] text-[var(--athary-text-muted)] truncate">
              {user.email}
            </p>
          </div>
        </div>
        {closeButton}
      </div>

      {/* Scrollable Nav + History */}
      <div className="flex-1 min-h-0 overflow-y-auto athary-scroll pr-0.5 flex flex-col">
        {/* New Chat */}
        <button
          type="button"
          onClick={() => {
            onNewChat();
            afterAction?.();
          }}
          className="w-full h-11 bg-blue-600 hover:bg-blue-500 active:scale-[0.99] text-white font-semibold text-[14px] rounded-xl px-4 flex items-center justify-between transition-all cursor-pointer shrink-0 shadow-[0_6px_18px_rgba(37,99,235,0.28)]"
        >
          <span>New chat</span>
          <Plus className="w-4 h-4" />
        </button>

        {/* Library */}
        <button
          type="button"
          onClick={() => {
            afterAction?.();
            onOpenAtlas();
          }}
          className="mt-2 w-full h-10 athary-surface-2 hover:bg-[var(--athary-surface-hover)] text-[14px] font-medium rounded-xl px-4 flex items-center justify-between border transition-colors cursor-pointer shrink-0"
        >
          <span>Library</span>
          <BookOpen className="w-4 h-4 text-blue-500" />
        </button>

        {/* Answer Depth Memory Preference */}
        {onChangeAnswerDepth && (
          <div className="mt-2.5 grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#0e0e0e] border border-white/10 shrink-0">
            {(
              [
                { id: "simple", label: "Simple" },
                { id: "balanced", label: "Balanced" },
                { id: "academic", label: "Academic" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeAnswerDepth(opt.id)}
                className={`h-7 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                  answerDepth === opt.id
                    ? "bg-blue-600 text-white"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}

        {/* Search Saved Chats */}
        {chats.length > 0 && (
          <div className="mt-4 relative flex items-center shrink-0">
            <Search className="w-3.5 h-3.5 text-[var(--athary-text-muted)] absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              dir="auto"
              placeholder="Search chats..."
              className="w-full h-9 athary-surface-2 border rounded-xl pl-8 pr-8 text-[12.5px] placeholder-[var(--athary-text-muted)] outline-none focus:border-blue-500"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="مسح البحث"
                title="مسح البحث"
                className="w-6 h-6 rounded-full absolute right-1.5 flex items-center justify-center text-[var(--athary-text-muted)] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Saved Chats */}
        <div className="mt-4 flex flex-col gap-3 pb-2">
          {pinnedChats.length > 0 && (
            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-500 px-2 mb-1.5 flex items-center gap-1.5">
                <Pin className="w-3 h-3" />
                <span>Pinned</span>
              </p>
              {pinnedChats.map(renderChatRow)}
            </div>
          )}

          <div className="space-y-1">
            <div className="flex items-center justify-between px-2 mb-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--athary-text-muted)]">
                Recent
              </p>
              {regularChats.length > 0 && (
                <span className="text-[11px] text-[var(--athary-text-muted)] tabular-nums">
                  {regularChats.length}
                </span>
              )}
            </div>

            {filteredChats.length === 0 ? (
              <p className="text-[12.5px] text-[var(--athary-text-muted)] px-2 py-3 leading-relaxed">
                {searchQuery
                  ? "No chats match your search."
                  : "Your conversations will appear here."}
              </p>
            ) : (
              regularChats.map(renderChatRow)
            )}
          </div>
        </div>
      </div>

      {/* Bottom Controls: Cloud Sync + Install App + Sign Out */}
      <div className="pt-3 mt-2 border-t border-[var(--athary-border)] shrink-0 space-y-1">
        {!isCloudSynced && onConnectCloudSync && (
          <button
            type="button"
            onClick={() => {
              afterAction?.();
              onConnectCloudSync();
            }}
            className="w-full h-10 px-3 rounded-xl text-[13px] font-medium bg-blue-600/18 border border-blue-500/40 text-blue-200 hover:bg-blue-600/30 flex items-center gap-2.5 transition-colors cursor-pointer"
          >
            <Check className="w-4 h-4 text-blue-400" />
            <span>Sync with Google</span>
          </button>
        )}

        {!isInstalled && (isInstallable || isIOS) && (
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                if (isInstallable) {
                  void install();
                } else if (isIOS) {
                  setIosHint((prev) => !prev);
                }
              }}
              className="w-full h-10 px-3 rounded-xl text-[13.5px] font-medium bg-black border border-white/35 text-white hover:bg-neutral-900 flex items-center gap-2.5 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Install App</span>
            </button>
            {iosHint && isIOS && (
              <p className="text-[11px] text-neutral-400 px-2 leading-snug">
                Tap Share → Add to Home Screen
              </p>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            afterAction?.();
            onSignOut();
          }}
          className="w-full h-10 px-3 rounded-xl text-[13.5px] font-medium text-[var(--athary-text-muted)] hover:text-[var(--athary-text)] hover:bg-[var(--athary-surface-hover)] flex items-center gap-2.5 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );
};

export const SideDrawer: React.FC<SideDrawerProps> = ({
  isOpen,
  onClose,
  user,
  chats,
  activeChatId,
  activeSkillId = null,
  onNewChat,
  onOpenAtlas,
  onOpenSkills,
  onSelectChat,
  onDeleteChat,
  onTogglePinChat,
  onRenameChat,
  onUpdateAvatar,
  onSignOut,
  answerDepth = "balanced",
  onChangeAnswerDepth,
  isCloudSynced = false,
  onConnectCloudSync,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
            aria-hidden="true"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Profile and chat history"
            className="relative z-10 h-full w-[310px] max-w-[88vw] bg-[#050505] border-l border-white/15 shadow-[-20px_0_60px_rgba(0,0,0,0.85)]"
          >
            <SidebarContent
              user={user}
              chats={chats}
              activeChatId={activeChatId}
              activeSkillId={activeSkillId}
              onNewChat={onNewChat}
              onOpenAtlas={onOpenAtlas}
              onOpenSkills={onOpenSkills}
              onSelectChat={onSelectChat}
              onDeleteChat={onDeleteChat}
              onTogglePinChat={onTogglePinChat}
              onRenameChat={onRenameChat}
              onUpdateAvatar={onUpdateAvatar}
              onSignOut={onSignOut}
              answerDepth={answerDepth}
              onChangeAnswerDepth={onChangeAnswerDepth}
              isCloudSynced={isCloudSynced}
              onConnectCloudSync={onConnectCloudSync}
              afterAction={onClose}
              closeButton={
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close drawer"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--athary-text-muted)] hover:bg-[var(--athary-surface-hover)] cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              }
            />
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};

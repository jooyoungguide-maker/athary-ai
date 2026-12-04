import React, { useEffect, useRef } from "react";
import {
  BookOpen,
  Camera,
  FileSpreadsheet,
  LogOut,
  MessageSquare,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ChatSession, UserProfile } from "../types/chat";
import { UserAvatar } from "./BrandAssets";

interface SideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  chats: ChatSession[];
  activeChatId: string | null;
  onNewChat: () => void;
  onOpenAtlas: () => void;
  onOpenActivityExport: () => void;
  onSelectChat: (chatId: string) => void;
  onDeleteChat: (chatId: string) => void;
  onUpdateAvatar: (avatarDataUrl: string) => void;
  onSignOut: () => void;
}

function formatChatDate(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();
  if (isToday) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

export const SideDrawer: React.FC<SideDrawerProps> = ({
  isOpen,
  onClose,
  user,
  chats,
  activeChatId,
  onNewChat,
  onOpenAtlas,
  onOpenActivityExport,
  onSelectChat,
  onDeleteChat,
  onUpdateAvatar,
  onSignOut,
}) => {
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onUpdateAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          {/* Slide-out Right Drawer matching reference layout */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Profile and chat history"
            className="relative z-10 h-full w-[300px] sm:w-[350px] bg-[#1c1c1e] rounded-l-[30px] shadow-[-24px_0_60px_rgba(0,0,0,0.75)] flex flex-col p-5 sm:p-6 border-l border-white/[0.05]"
          >
            {/* Top Profile Card */}
            <div className="flex items-center justify-between gap-3 pb-6">
              <div className="flex items-center gap-3.5 min-w-0">
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  title="Upload custom profile photo"
                  className="relative group rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b28e0] shrink-0 cursor-pointer"
                >
                  <UserAvatar
                    name={user.name}
                    avatarUrl={user.avatarUrl}
                    size={52}
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#2a2a2e] border border-white/15 flex items-center justify-center text-white/80 opacity-0 group-hover:opacity-100 transition-opacity">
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
                  <p className="text-[16px] font-semibold text-white truncate">
                    {user.name}
                  </p>
                  <p className="text-[12px] text-white/65 truncate">
                    {user.email}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="w-10 h-10 rounded-full flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* New Chat Button right below profile card */}
            <button
              type="button"
              onClick={() => {
                onNewChat();
                onClose();
              }}
              className="w-full min-h-[48px] bg-[#242427] hover:bg-[#2c2c31] active:scale-[0.99] text-white font-medium text-[15px] rounded-2xl px-5 py-3 flex items-center justify-between shadow-[0_8px_22px_rgba(0,0,0,0.4)] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b28e0]"
            >
              <span>New chat</span>
              <span className="flex items-center gap-2">
                <Plus className="w-4 h-4 text-white/80" />
              </span>
            </button>

            {/* Library (400+ Visual Library) */}
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAtlas();
              }}
              className="mt-2.5 w-full min-h-[46px] bg-[#202024] hover:bg-[#2a2a30] text-white/95 text-[15px] font-medium rounded-2xl px-5 py-2.5 flex items-center justify-between border border-white/[0.06] transition-colors cursor-pointer"
            >
              <span>Library</span>
              <BookOpen className="w-4 h-4 text-[#f4d35e]" />
            </button>

            {/* Visitor Log, Excel & Google Drive Export */}
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenActivityExport();
              }}
              className="mt-2 w-full min-h-[46px] bg-[#202024] hover:bg-[#2a2a30] text-white/95 text-[14px] font-medium rounded-2xl px-5 py-2.5 flex items-center justify-between border border-white/[0.06] transition-colors cursor-pointer"
            >
              <span>Excel & Google Drive</span>
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            </button>

            {/* Saved Chat History directly underneath New chat */}
            <div className="mt-6 flex-1 min-h-0 flex flex-col">
              <div className="flex items-center justify-between px-1 mb-2.5">
                <h2 className="text-xs font-medium text-white/50">
                  Saved chats
                </h2>
                {chats.length > 0 && (
                  <span className="text-xs text-white/40 tabular-nums">
                    {chats.length}
                  </span>
                )}
              </div>

              <div className="flex-1 overflow-y-auto athary-scroll pr-1 space-y-1.5">
                {chats.length === 0 ? (
                  <p className="text-xs text-white/40 px-2 py-4 leading-relaxed">
                    Your conversations with Athary AI will appear here
                    automatically.
                  </p>
                ) : (
                  chats.map((chat) => {
                    const isActive = chat.id === activeChatId;
                    return (
                      <div
                        key={chat.id}
                        className={`group flex items-center gap-2 rounded-2xl transition-colors ${
                          isActive
                            ? "bg-[#1400cc]/25 text-white"
                            : "hover:bg-white/[0.06] text-white/80"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onSelectChat(chat.id);
                            onClose();
                          }}
                          className="flex-1 min-w-0 min-h-[48px] px-3.5 py-2.5 text-left flex items-start gap-2.5 cursor-pointer"
                        >
                          <MessageSquare
                            className={`w-4 h-4 mt-0.5 shrink-0 ${
                              isActive ? "text-[#7a82ff]" : "text-white/45"
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium truncate">
                              {chat.title || "New conversation"}
                            </p>
                            <div className="flex items-center gap-1.5 text-[11px] text-white/45 mt-0.5 tabular-nums">
                              <span>{chat.messages.length} msgs</span>
                              <span aria-hidden="true">·</span>
                              <span>{formatChatDate(chat.updatedAt)}</span>
                            </div>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteChat(chat.id);
                          }}
                          aria-label={`Delete chat ${chat.title}`}
                          className="w-9 h-9 mr-1.5 rounded-xl flex items-center justify-center text-white/35 hover:text-red-300 hover:bg-red-500/15 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-all shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Bottom Sign out action */}
            <div className="pt-4 mt-2 border-t border-white/[0.07]">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSignOut();
                }}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-2xl text-sm font-medium text-white/70 hover:text-white hover:bg-white/[0.06] flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign out</span>
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};

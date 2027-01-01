import React, { useRef, useState } from "react";
import { signInWithPopup } from "firebase/auth";
import { Camera, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { auth, googleProvider } from "../lib/firebase";
import { StoredAccount, UserProfile } from "../types/chat";
import { loadAccounts, saveAccounts } from "../utils/storage";
import { AtharyEmblem, GoogleLogo, UserAvatar } from "./BrandAssets";

interface AuthScreenProps {
  onAuthenticated: (
    user: UserProfile,
    authMode: "register" | "login"
  ) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthenticated }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrorMsg("Please select an image file for your avatar.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarUrl(reader.result);
        setErrorMsg("");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGoogleSignIn = async () => {
    if (googleLoading) return;
    setErrorMsg("");
    setGoogleLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const fbUser = cred.user;
      if (!fbUser.email) {
        setErrorMsg("Could not retrieve your Google email. Please try again.");
        return;
      }
      const displayName = fbUser.displayName?.trim() || fbUser.email.split("@")[0];
      const profile: UserProfile = {
        name: displayName,
        email: fbUser.email,
        avatarUrl: fbUser.photoURL || undefined,
        provider: "google",
      };
      onAuthenticated(profile, "login");
    } catch (err: unknown) {
      const code =
        err && typeof err === "object" && "code" in err
          ? String((err as { code?: string }).code)
          : "";
      if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
        setErrorMsg("");
      } else if (code === "auth/popup-blocked") {
        setErrorMsg("Popup was blocked by your browser. Please allow popups and try again.");
      } else {
        setErrorMsg("Google sign-in failed. Please try again or continue with email below.");
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);

    if (trimmedName.length < 2) {
      setErrorMsg("Please enter your name (at least 2 characters).");
      return;
    }
    if (!emailValid) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    const accounts = loadAccounts();
    const existingIdx = accounts.findIndex(
      (a) => a.email.toLowerCase() === trimmedEmail.toLowerCase()
    );

    if (existingIdx !== -1) {
      const existing = accounts[existingIdx];
      const updatedAccount: StoredAccount = {
        ...existing,
        name: trimmedName,
        email: trimmedEmail,
        avatarUrl: avatarUrl || existing.avatarUrl,
        provider: "email",
      };
      const updatedList = [...accounts];
      updatedList[existingIdx] = updatedAccount;
      saveAccounts(updatedList);
      onAuthenticated(
        {
          name: updatedAccount.name,
          email: updatedAccount.email,
          avatarUrl: updatedAccount.avatarUrl,
          provider: "email",
        },
        "login"
      );
      return;
    }

    const newAccount: StoredAccount = {
      name: trimmedName,
      email: trimmedEmail,
      avatarUrl: avatarUrl || undefined,
      provider: "email",
      createdAt: Date.now(),
    };
    saveAccounts([...accounts, newAccount]);
    onAuthenticated(
      {
        name: newAccount.name,
        email: newAccount.email,
        avatarUrl: newAccount.avatarUrl,
        provider: "email",
      },
      "register"
    );
  };

  return (
    <div className="athary-bg min-h-[100dvh] w-full flex flex-col justify-between p-4 sm:p-8 relative overflow-y-auto">
      {/* Top-left circular brand badge */}
      <header className="w-full flex items-center justify-between">
        <div className="flex items-center gap-3">
          <AtharyEmblem
            variant="badge"
            size={44}
            className="athary-emblem-shadow"
          />
        </div>
      </header>

      {/* Center Auth Area */}
      <main className="w-full max-w-[440px] mx-auto my-auto py-6 flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="w-full flex flex-col items-center"
        >
          {/* Emblem + Sign in Title */}
          <div className="flex items-center justify-center gap-4 mb-6">
            <AtharyEmblem
              variant="hero"
              size={88}
              className="athary-emblem-shadow"
            />
            <h1 className="text-3xl sm:text-[34px] font-semibold text-white tracking-tight athary-title-shadow">
              Sign in
            </h1>
          </div>

          {/* Dark Outer Card with Inset Inner Panel */}
          <form
            id="athary-auth-form"
            onSubmit={handleSubmit}
            className="w-full bg-[#141416] rounded-[34px] px-4 py-5 sm:px-5 sm:py-6 shadow-[0_24px_65px_rgba(0,0,0,0.72)] border border-white/[0.04]"
          >
            <div className="mx-2 sm:mx-3 bg-[#1e1e21] rounded-2xl px-4 sm:px-5 pt-2.5 pb-6">
              {/* Google Sign-In Button overhanging the inner panel */}
              <div className="-mx-5 sm:-mx-6">
                <button
                  type="button"
                  disabled={googleLoading}
                  onClick={() => void handleGoogleSignIn()}
                  className="w-full min-h-[54px] bg-[#d9d9d9] hover:bg-[#e4e4e4] disabled:opacity-70 active:scale-[0.99] text-[#1c1c1e] font-semibold text-[15px] rounded-full px-6 flex items-center justify-center gap-3.5 transition-all cursor-pointer shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
                >
                  {googleLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin text-[#1c1c1e]" />
                  ) : (
                    <GoogleLogo size={22} />
                  )}
                  <span className="whitespace-nowrap">
                    {googleLoading ? "Signing in..." : "Sign in with Google"}
                  </span>
                </button>
              </div>

              <div className="mt-6 space-y-4">
                {/* Name + Optional circular avatar */}
                <div className="flex items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    title="Upload profile photo"
                    className="relative group rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4f46e5] shrink-0 cursor-pointer"
                  >
                    <UserAvatar
                      name={name || "Y"}
                      avatarUrl={avatarUrl}
                      size={48}
                    />
                    <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#2b2b30] border border-white/15 flex items-center justify-center text-white/90 group-hover:bg-[#1400cc] transition-colors">
                      <Camera className="w-2.5 h-2.5" />
                    </span>
                  </button>
                  <div className="flex-1 min-w-0">
                    <label
                      htmlFor="auth-name"
                      className="block text-sm font-medium text-white/95 mb-1.5"
                    >
                      Full name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      autoComplete="name"
                      className="w-full h-14 bg-[#2f2f33] hover:bg-[#35353a] focus:bg-[#35353a] text-white placeholder-white/40 rounded-full px-5 text-sm outline-none ring-1 ring-white/[0.06] focus:ring-2 focus:ring-[#3b28e0] transition-all"
                    />
                  </div>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-sm font-medium text-white/95 mb-2 pl-1"
                  >
                    Enter your email
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email"
                    autoComplete="email"
                    className="w-full h-14 bg-[#2f2f33] hover:bg-[#35353a] focus:bg-[#35353a] text-white placeholder-white/40 rounded-full px-5 text-sm outline-none ring-1 ring-white/[0.06] focus:ring-2 focus:ring-[#3b28e0] transition-all"
                  />
                </div>
              </div>

              {errorMsg && (
                <p
                  role="alert"
                  className="mt-4 text-xs sm:text-sm text-amber-300 bg-amber-500/10 border border-amber-400/20 rounded-2xl px-4 py-2.5"
                >
                  {errorMsg}
                </p>
              )}
            </div>
          </form>
        </motion.div>
      </main>

      {/* Bottom-right Next / Submit button */}
      <footer className="w-full flex items-center justify-end">
        <button
          type="submit"
          form="athary-auth-form"
          className="min-h-[46px] px-9 py-2.5 rounded-full bg-[#241b7c] hover:bg-[#3125a6] active:scale-[0.98] text-white font-medium text-[15px] shadow-[0_10px_30px_rgba(20,0,204,0.35)] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          Next
        </button>
      </footer>
    </div>
  );
};

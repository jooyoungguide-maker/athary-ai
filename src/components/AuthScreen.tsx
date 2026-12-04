import React, { useRef, useState } from "react";
import { Camera, Eye, EyeOff } from "lucide-react";
import { motion } from "motion/react";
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
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string>("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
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

  const handleGoogleSignIn = () => {
    setErrorMsg(
      "Google sign-in is display-only. Please sign in with your email and password or click Sign up below."
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const trimmedEmail = email.trim();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);

    if (isSignUp && name.trim().length < 2) {
      setErrorMsg("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!emailValid) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (password.length < 4) {
      setErrorMsg("Please enter a password (at least 4 characters).");
      return;
    }

    const accounts = loadAccounts();
    const existingIdx = accounts.findIndex(
      (a) => a.email.toLowerCase() === trimmedEmail.toLowerCase()
    );

    if (isSignUp) {
      if (existingIdx !== -1) {
        setErrorMsg(
          "An account with this email already exists. Please sign in instead."
        );
        return;
      }
      const newAccount: StoredAccount = {
        name: name.trim(),
        email: trimmedEmail,
        password,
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
      return;
    }

    // Sign in mode
    if (existingIdx !== -1) {
      const account = accounts[existingIdx];
      if (!account.password) {
        setErrorMsg(
          "No password set for this email. Please create an account via Sign up."
        );
        return;
      }
      if (account.password !== password) {
        setErrorMsg("Incorrect password. Please try again.");
        return;
      }
      onAuthenticated(
        {
          name: account.name,
          email: account.email,
          avatarUrl: account.avatarUrl,
          provider: account.provider || "email",
        },
        "login"
      );
      return;
    }

    setErrorMsg(
      "No account found for this email. Click Sign up below to create an account first."
    );
  };

  return (
    <div className="athary-bg min-h-screen w-full flex flex-col justify-between p-5 sm:p-8 relative overflow-y-auto">
      {/* Top-left circular brand badge */}
      <header className="w-full flex items-center justify-between">
        <div className="flex items-center gap-3">
          <AtharyEmblem variant="badge" size={44} />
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
          {/* Emblem + Sign in / Sign up Title */}
          <div className="flex items-center justify-center gap-4 mb-6">
            <AtharyEmblem variant="hero" size={88} />
            <h1 className="text-3xl sm:text-[34px] font-semibold text-white tracking-tight">
              {isSignUp ? "Sign up" : "Sign in"}
            </h1>
          </div>

          {/* Dark Outer Card with Inset Inner Panel matching screenshot */}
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
                  onClick={handleGoogleSignIn}
                  className="w-full min-h-[54px] bg-[#d9d9d9] hover:bg-[#e4e4e4] active:scale-[0.99] text-[#1c1c1e] font-semibold text-[15px] rounded-full px-6 flex items-center justify-center gap-3.5 transition-all cursor-pointer shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
                >
                  <GoogleLogo size={22} />
                  <span className="whitespace-nowrap">Sign in with Google</span>
                </button>
              </div>

              <div className="mt-6 space-y-4">
                {isSignUp && (
                  <div className="space-y-4">
                    {/* Optional circular avatar upload on sign-up */}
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
                  </div>
                )}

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

                <div>
                  <label
                    htmlFor="auth-password"
                    className="block text-sm font-medium text-white/95 mb-2 pl-1"
                  >
                    Password
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="auth-password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete={
                        isSignUp ? "new-password" : "current-password"
                      }
                      className="w-full h-14 bg-[#2f2f33] hover:bg-[#35353a] focus:bg-[#35353a] text-white placeholder-white/40 rounded-full pl-5 pr-12 text-sm outline-none ring-1 ring-white/[0.06] focus:ring-2 focus:ring-[#3b28e0] transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-2 w-10 h-10 rounded-full flex items-center justify-center text-white/50 hover:text-white transition-colors cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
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

          {/* Toggle Sign in / Sign up */}
          <p className="mt-4 text-sm text-white/90 text-center">
            {isSignUp ? "Already have an account? " : "Don't have an account? "}
            <button
              type="button"
              onClick={() => {
                setIsSignUp((prev) => !prev);
                setErrorMsg("");
              }}
              className="text-[#d4b263] hover:text-[#f4d35e] font-medium hover:underline underline-offset-4 transition-colors cursor-pointer"
            >
              {isSignUp ? "Sign in" : "Sign up"}
            </button>
          </p>
        </motion.div>
      </main>

      {/* Bottom-right Next / Submit button */}
      <footer className="w-full flex items-center justify-end">
        <button
          type="submit"
          form="athary-auth-form"
          className="min-h-[46px] px-9 py-2.5 rounded-full bg-[#241b7c] hover:bg-[#3125a6] active:scale-[0.98] text-white font-medium text-[15px] shadow-[0_10px_30px_rgba(20,0,204,0.35)] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          {isSignUp ? "Create account" : "Next"}
        </button>
      </footer>
    </div>
  );
};

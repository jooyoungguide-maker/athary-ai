import React, { useEffect } from "react";
import { Check, Sparkles, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ATHARY_SKILLS, type AtharySkillDefinition } from "../config/skills";
import type { SkillId } from "../types/chat";
import { SkillIcon } from "./SkillIcons";

interface SkillsShowcaseProps {
  activeSkillId?: SkillId | null;
  onSelectSkill: (skillId: SkillId | null, starterPrompt?: string) => void;
}

/**
 * Compact inline visual showcase rendered on the empty welcome screen.
 * Each skill displays its custom geometric emblem, distinctive Arabic/English name,
 * and a clear description of what it does.
 */
export const SkillsShowcase: React.FC<SkillsShowcaseProps> = ({
  activeSkillId = null,
  onSelectSkill,
}) => {
  return (
    <section
      dir="rtl"
      aria-label="مهارات أثري AI"
      className="w-full max-w-4xl mx-auto mt-7 px-1"
    >
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2 text-xs font-medium text-white/60">
          <Sparkles className="w-3.5 h-3.5 text-[#f4d35e]" />
          <span>اختر مهارة متخصصة للبدء</span>
        </div>
        {activeSkillId && (
          <button
            type="button"
            onClick={() => onSelectSkill(null)}
            className="text-xs text-[#a5b4fc] hover:text-white transition-colors cursor-pointer"
          >
            إلغاء التحديد (الوضع العام)
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-3">
        {ATHARY_SKILLS.map((skill) => {
          const isActive = activeSkillId === skill.id;
          return (
            <button
              key={skill.id}
              type="button"
              onClick={() => onSelectSkill(isActive ? null : skill.id)}
              aria-pressed={isActive}
              className={`group text-right rounded-2xl p-3.5 border transition-all duration-200 flex sm:flex-col items-start gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5855ff] ${
                isActive
                  ? "bg-[#1a1936]/95 border-[#5855ff] shadow-[0_0_24px_rgba(68,76,255,0.28)]"
                  : "bg-[#16161b]/85 hover:bg-[#1e1e26]/95 border-white/[0.08] hover:border-white/20"
              }`}
            >
              {/* Soft crisp icon frame so the royal-blue gradient emblem pops cleanly */}
              <div className="w-12 h-12 rounded-xl bg-white/95 flex items-center justify-center shrink-0 shadow-[0_6px_18px_rgba(0,0,0,0.35)] group-hover:scale-105 transition-transform">
                <SkillIcon skillId={skill.id} size={34} />
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[14px] font-semibold text-white truncate">
                    {skill.nameAr}
                  </h3>
                  {isActive && (
                    <span className="w-4 h-4 rounded-full bg-[#3b4aff] text-white flex items-center justify-center shrink-0">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                </div>
                <p
                  dir="ltr"
                  className="text-[10px] font-medium text-[#a5b4fc]/80 truncate text-right"
                >
                  {skill.nameEn}
                </p>
                <p className="text-[11.5px] leading-relaxed text-white/65 line-clamp-3">
                  {skill.taglineAr}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};

interface SkillsModalProps {
  isOpen: boolean;
  activeSkillId: SkillId | null;
  onClose: () => void;
  onSelectSkill: (skillId: SkillId | null, starterPrompt?: string) => void;
}

/**
 * Full modal listing all 5 branded Athary AI skills with custom emblems,
 * full descriptions, and quick example starters.
 */
export const SkillsModal: React.FC<SkillsModalProps> = ({
  isOpen,
  activeSkillId,
  onClose,
  onSelectSkill,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  const handleChoose = (skill: AtharySkillDefinition, withPrompt = false) => {
    onSelectSkill(skill.id, withPrompt ? skill.starterPromptAr : undefined);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Athary AI Skills"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.div
            dir="ltr"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-4xl max-h-[88vh] bg-[#050505] border border-white/15 rounded-[28px] shadow-[0_28px_90px_rgba(0,0,0,0.95)] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 sm:px-8 py-5 bg-[#0a0a0a] border-b border-white/12 flex items-start justify-between gap-6 shrink-0">
              <div className="space-y-1">
                <h2 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
                  Athary AI Skills
                </h2>
                <p className="text-[13.5px] leading-relaxed text-neutral-400 max-w-xl">
                  Select a specialized mode for your conversation.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close skills"
                className="w-10 h-10 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto athary-scroll px-6 sm:px-8 py-6 space-y-5">
              {/* General Mode Row */}
              <button
                type="button"
                onClick={() => {
                  onSelectSkill(null);
                  onClose();
                }}
                className={`w-full text-left rounded-2xl px-5 py-4 border flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                  activeSkillId === null
                    ? "bg-[#111111] border-white/60 text-white"
                    : "bg-[#0c0c0c] hover:bg-[#141414] border-white/12 text-neutral-200"
                }`}
              >
                <div className="space-y-0.5">
                  <p className="text-[15.5px] font-semibold tracking-tight text-white">
                    General Mode
                  </p>
                  <p className="text-[13px] leading-relaxed text-neutral-400">
                    Open conversation across all Egyptian history and everyday questions.
                  </p>
                </div>
                {activeSkillId === null && (
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-medium px-3 py-1 rounded-full bg-white text-black shrink-0">
                    <Check className="w-3.5 h-3.5" />
                    Active
                  </span>
                )}
              </button>

              {/* Skills Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
                {ATHARY_SKILLS.map((skill) => {
                  const isActive = activeSkillId === skill.id;
                  return (
                    <div
                      key={skill.id}
                      className={`rounded-2xl p-4 sm:p-5 border transition-all flex flex-col gap-4 ${
                        isActive
                          ? "bg-[#111111] border-white/75 shadow-[0_0_24px_rgba(255,255,255,0.08)]"
                          : "bg-[#0c0c0c] border-white/12 hover:border-white/35"
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/95 flex items-center justify-center shrink-0 shadow-[0_8px_22px_rgba(0,0,0,0.65)]">
                          <SkillIcon skillId={skill.id} size={36} />
                        </div>
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-[17px] font-semibold text-white tracking-tight truncate">
                              {skill.nameAr}
                            </h3>
                            {isActive && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white text-black shrink-0">
                                <Check className="w-3 h-3" />
                                Active
                              </span>
                            )}
                          </div>
                          <p className="text-[12.5px] font-medium text-neutral-400">
                            {skill.taglineEn}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 pt-2.5 border-t border-white/10">
                        <button
                          type="button"
                          onClick={() => handleChoose(skill, false)}
                          className={`flex-1 min-h-[40px] rounded-xl text-[13.5px] font-semibold px-4 py-2 transition-colors cursor-pointer ${
                            isActive
                              ? "bg-white text-black hover:bg-neutral-200"
                              : "bg-blue-600 hover:bg-blue-500 text-white"
                          }`}
                        >
                          {isActive ? "Keep Active" : "Activate"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleChoose(skill, true)}
                          className="min-h-[40px] rounded-xl bg-black hover:bg-neutral-900 border border-white/30 text-white text-[13.5px] font-medium px-4 py-2 transition-colors cursor-pointer"
                        >
                          Try Example
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

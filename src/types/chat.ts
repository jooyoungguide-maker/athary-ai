export type SkillId =
  | "deep_research"
  | "academic_research"
  | "code_generator"
  | "visual_studio"
  | "ancient_translator";

export type VisualMediaMode = "image" | "video";

export interface VisualScene {
  title: string;
  subtitle: string;
  narration: string;
  durationSec: number;
  cameraMove: "zoom-in" | "zoom-out" | "pan-left" | "pan-right";
  imageQuery?: string;
  imageUrl?: string;
  palette?: string[];
}

export interface VisualStudioPayload {
  mode: VisualMediaMode;
  title: string;
  summary: string;
  style: string;
  aspectRatio: "16:9" | "9:16" | "1:1";
  artPromptEn: string;
  artPromptAr: string;
  palette: string[];
  scenes: VisualScene[];
  uploadedImageUrl?: string;
}

export interface GroundedSource {
  title: string;
  url?: string;
  kind?: "web" | "library" | "archive";
  bookId?: string;
}

export interface MatchedLibraryBook {
  id: string;
  title: string;
  author?: string;
  year?: string;
  language: "ar" | "en" | "fr";
  kind: "book" | "magazine" | "newspaper" | "comic";
  coverUrl: string;
  pdfUrl: string;
  downloadUrl: string;
}

export type AtharyUserRole = "guide" | "student" | "researcher";

export interface UserMemoryProfile {
  depth: "simple" | "balanced" | "academic";
  recentTopics: string[];
  preferredLang?: "ar" | "en" | "fr";
  userRole?: AtharyUserRole;
}

export interface ActiveBookContext {
  id: string;
  title: string;
  author?: string;
  language: "ar" | "en" | "fr";
  pageNum?: number;
  pageText?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  avatarUrl?: string;
  provider?: "google" | "email";
}

export interface StoredAccount extends UserProfile {
  password?: string;
  createdAt: number;
}

export interface ChatAttachment {
  id: string;
  name: string;
  mimeType: string;
  kind: "image" | "file";
  dataUrl: string;
  base64Data: string;
  textContent?: string;
  sizeBytes: number;
}

export interface AiImagePayload {
  imageUrl: string;
  caption?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  attachments?: ChatAttachment[];
  images?: AiImagePayload[];
  sources?: GroundedSource[];
  matchedBooks?: MatchedLibraryBook[];
  skillId?: SkillId;
  visualStudio?: VisualStudioPayload;
  timestamp: number;
  isError?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  pinned?: boolean;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
}

export interface ActiveSplitBook {
  id: string;
  title: string;
  author: string;
  year?: string;
  language: "ar" | "en" | "fr";
  pdfUrl: string;
  downloadUrl: string;
  initialPage?: number;
}

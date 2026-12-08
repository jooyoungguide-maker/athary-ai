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
  timestamp: number;
  isError?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
}

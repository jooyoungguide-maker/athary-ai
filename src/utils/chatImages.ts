import { AiImagePayload } from "../types/chat";

type AppendAiImageListener = (payload: AiImagePayload) => void;

let activeListener: AppendAiImageListener | null = null;

export function registerAppendAiImageListener(
  listener: AppendAiImageListener | null
): void {
  activeListener = listener;
}

/**
 * Helper function to reliably append an AI image message (with optional caption)
 * directly into the current Athary AI conversation.
 * Also exposed on `window.appendAiImage(imageUrl, caption)` for external scripts.
 */
export function appendAiImage(imageUrl: string, caption = ""): boolean {
  if (!imageUrl || typeof imageUrl !== "string") return false;
  if (activeListener) {
    activeListener({ imageUrl: imageUrl.trim(), caption: caption.trim() });
    return true;
  }
  return false;
}

declare global {
  interface Window {
    appendAiImage?: (imageUrl: string, caption?: string) => boolean;
  }
}

if (typeof window !== "undefined") {
  window.appendAiImage = appendAiImage;
}

/**
 * Extracts markdown images `![alt](url)` from AI response text so they render
 * inside dedicated resilient image frames inside the chat bubble.
 */
export function extractImagesFromMarkdown(text: string): {
  cleanedText: string;
  images: AiImagePayload[];
} {
  const images: AiImagePayload[] = [];
  const markdownImageRegex = /!\[([^\]]*)\]\((https?:\/\/[^\s)]+|\/[^\s)]+|data:image\/[^\s)]+)\)/g;

  const cleanedText = text
    .replace(markdownImageRegex, (_match, alt: string, url: string) => {
      images.push({
        imageUrl: url.trim(),
        caption: alt.trim() || undefined,
      });
      return "";
    })
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return { cleanedText, images };
}

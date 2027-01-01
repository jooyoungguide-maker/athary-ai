import type { ChatMessage } from "../types/chat";

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function inlineMdToHtml(raw: string): string {
  let s = escapeHtml(raw);
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
  return s;
}

function markdownToPrintableHtml(md: string): string {
  const lines = md.split("\n");
  const out: string[] = [];
  let inList = false;
  let inTable = false;
  let inCode = false;
  let codeBuf: string[] = [];
  let tableBuf: string[][] = [];

  const flushList = () => {
    if (inList) {
      out.push("</ul>");
      inList = false;
    }
  };
  const flushTable = () => {
    if (!inTable || tableBuf.length === 0) return;
    const [head, ...rest] = tableBuf;
    const body = rest.filter(
      (r) => !r.every((c) => /^:?-{2,}:?$/.test(c.trim()))
    );
    out.push("<table><thead><tr>");
    for (const c of head) out.push(`<th>${inlineMdToHtml(c.trim())}</th>`);
    out.push("</tr></thead><tbody>");
    for (const row of body) {
      out.push("<tr>");
      for (const c of row) out.push(`<td>${inlineMdToHtml(c.trim())}</td>`);
      out.push("</tr>");
    }
    out.push("</tbody></table>");
    tableBuf = [];
    inTable = false;
  };
  const flushCode = () => {
    if (inCode) {
      out.push(`<pre><code>${escapeHtml(codeBuf.join("\n"))}</code></pre>`);
      codeBuf = [];
      inCode = false;
    }
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (trimmed.startsWith("```")) {
      if (inCode) flushCode();
      else {
        flushList();
        flushTable();
        inCode = true;
      }
      continue;
    }
    if (inCode) {
      codeBuf.push(rawLine);
      continue;
    }
    if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
      flushList();
      inTable = true;
      tableBuf.push(trimmed.slice(1, -1).split("|"));
      continue;
    }
    if (inTable) flushTable();

    if (!trimmed) {
      flushList();
      continue;
    }
    if (trimmed.startsWith("### ") || trimmed.startsWith("## ") || trimmed.startsWith("# ")) {
      flushList();
      out.push(`<h3>${inlineMdToHtml(trimmed.replace(/^#{1,3}\s+/, ""))}</h3>`);
      continue;
    }
    if (/^[-*•]\s+/.test(trimmed)) {
      if (!inList) {
        out.push("<ul>");
        inList = true;
      }
      out.push(`<li>${inlineMdToHtml(trimmed.replace(/^[-*•]\s+/, ""))}</li>`);
      continue;
    }
    flushList();
    out.push(`<p>${inlineMdToHtml(trimmed)}</p>`);
  }

  flushCode();
  flushTable();
  flushList();
  return out.join("\n");
}

/**
 * Exports any Athary AI message as a clean printable PDF study sheet
 * using a sandboxed hidden iframe (never calls window.open / window.alert).
 */
export function exportMessageToPdf(message: ChatMessage): void {
  const isArabic = /[\u0600-\u06FF]/.test(message.text || "");
  const dir = isArabic ? "rtl" : "ltr";
  const align = isArabic ? "right" : "left";
  const dateStr = new Date(message.timestamp || Date.now()).toLocaleDateString(
    isArabic ? "ar-EG" : "en-US",
    { year: "numeric", month: "long", day: "numeric" }
  );

  const booksHtml =
    message.matchedBooks && message.matchedBooks.length > 0
      ? `<div class="section">
          <h4>${isArabic ? "مراجع من مكتبة أثري" : "Athary Library References"}</h4>
          <ul>${message.matchedBooks
            .map((b) => `<li>${escapeHtml(b.title)}</li>`)
            .join("")}</ul>
        </div>`
      : "";

  const sourcesHtml =
    message.sources && message.sources.length > 0
      ? `<div class="section">
          <h4>${isArabic ? "المصادر" : "Sources"}</h4>
          <ul>${message.sources
            .map((s) => `<li>${escapeHtml(s.title)}</li>`)
            .join("")}</ul>
        </div>`
      : "";

  const docHtml = `<!DOCTYPE html>
<html lang="${isArabic ? "ar" : "en"}" dir="${dir}">
<head>
  <meta charset="utf-8" />
  <title>Athary AI — Study Sheet</title>
  <style>
    @page { margin: 18mm; }
    body {
      font-family: "Cairo", "Segoe UI", Tahoma, "Noto Sans Egyptian Hieroglyphs", "Noto Sans Coptic", sans-serif;
      color: #0f172a;
      line-height: 1.8;
      text-align: ${align};
      margin: 0;
      padding: 0;
      font-size: 13.5px;
    }
    .header {
      border-bottom: 2px solid #1e3a8a;
      padding-bottom: 10px;
      margin-bottom: 18px;
      display: flex;
      justify-content: space-between;
      align-items: baseline;
    }
    .brand { font-size: 19px; font-weight: 800; color: #1e3a8a; }
    .meta { font-size: 11px; color: #475569; }
    h3 { font-size: 15.5px; color: #1e3a8a; margin: 16px 0 6px; }
    h4 { font-size: 13px; color: #334155; margin: 14px 0 6px; }
    p { margin: 0 0 10px; }
    ul { margin: 0 0 12px; padding-inline-start: 20px; }
    li { margin-bottom: 4px; }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 12px 0;
      font-size: 12px;
    }
    th, td {
      border: 1px solid #cbd5e1;
      padding: 7px 10px;
      text-align: ${align};
    }
    th { background: #f1f5f9; font-weight: 700; color: #0f172a; }
    pre {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 10px;
      direction: ltr;
      text-align: left;
      font-size: 11.5px;
      white-space: pre-wrap;
    }
    code {
      font-family: ui-monospace, SFMono-Regular, monospace;
      background: #f1f5f9;
      padding: 1px 4px;
      border-radius: 4px;
    }
    .section {
      border-top: 1px solid #e2e8f0;
      margin-top: 18px;
      padding-top: 10px;
      font-size: 12px;
      color: #334155;
    }
    .footer {
      margin-top: 24px;
      font-size: 10.5px;
      color: #64748b;
      text-align: center;
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand">أثري AI · Athary AI</div>
    <div class="meta">${escapeHtml(dateStr)}</div>
  </div>
  <main>${markdownToPrintableHtml(message.text || "")}</main>
  ${booksHtml}
  ${sourcesHtml}
  <div class="footer">Athary AI — Egyptian History &amp; Archaeology Assistant</div>
</body>
</html>`;

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.setAttribute("aria-hidden", "true");
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }

  doc.open();
  doc.write(docHtml);
  doc.close();

  const cleanup = () => {
    window.setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 1000);
  };

  window.setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      cleanup();
    }
  }, 250);
}

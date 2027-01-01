import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Download, Pause, Play, RotateCcw } from "lucide-react";
import type { VisualScene, VisualStudioPayload } from "../types/chat";

interface VisualStudioCardProps {
  payload: VisualStudioPayload;
}

const ARABIC_RE = /[\u0600-\u06FF]/;

function isArabic(text: string): boolean {
  return ARABIC_RE.test(text);
}

function easeInOutCubic(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function getCanvasSize(
  aspectRatio: VisualStudioPayload["aspectRatio"],
  isVideo: boolean
) {
  if (aspectRatio === "9:16") {
    return isVideo ? { width: 720, height: 1280 } : { width: 1080, height: 1920 };
  }
  if (aspectRatio === "1:1") {
    return isVideo ? { width: 1080, height: 1080 } : { width: 1440, height: 1440 };
  }
  return isVideo ? { width: 1280, height: 720 } : { width: 1600, height: 900 };
}

function normalizePalette(palette?: string[]): [string, string, string] {
  const clean = (palette ?? []).filter(
    (c) => typeof c === "string" && /^#[0-9a-fA-F]{3,8}$/.test(c.trim())
  );
  return [
    clean[0] || "#0b0f2a",
    clean[1] || "#2563eb",
    clean[2] || "#f4d35e",
  ];
}

function loadImageSafe(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.referrerPolicy = "no-referrer";
    const timer = window.setTimeout(() => resolve(null), 10000);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    img.src = url;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number,
  scale = 1,
  offsetX = 0,
  offsetY = 0
) {
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const canvasRatio = width / Math.max(1, height);
  let drawW = width;
  let drawH = height;
  if (imgRatio > canvasRatio) {
    drawH = height;
    drawW = height * imgRatio;
  } else {
    drawW = width;
    drawH = width / imgRatio;
  }
  drawW *= scale;
  drawH *= scale;
  const x = (width - drawW) / 2 + offsetX;
  const y = (height - drawH) / 2 + offsetY;
  ctx.drawImage(img, x, y, drawW, drawH);
}

function drawAtmosphericBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  palette: [string, string, string],
  progress = 0.5,
  sceneIndex = 0
) {
  const [dark, primary, gold] = palette;
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, "#04040a");
  bg.addColorStop(0.55, dark);
  bg.addColorStop(1, "#050510");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  const sunX = width * (0.5 + Math.sin(progress * Math.PI + sceneIndex) * 0.08);
  const sunY = height * 0.36;
  const sunR = Math.min(width, height) * 0.36;
  const halo = ctx.createRadialGradient(sunX, sunY, sunR * 0.06, sunX, sunY, sunR * 1.5);
  halo.addColorStop(0, `${gold}66`);
  halo.addColorStop(0.38, `${primary}40`);
  halo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, width, height);

  // Horizon pyramid silhouettes
  const horizonY = height * 0.72;
  ctx.save();
  ctx.fillStyle = "rgba(4, 4, 14, 0.8)";
  ctx.beginPath();
  ctx.moveTo(width * 0.12, horizonY);
  ctx.lineTo(width * 0.38, height * 0.36);
  ctx.lineTo(width * 0.64, horizonY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgba(14, 16, 40, 0.86)";
  ctx.beginPath();
  ctx.moveTo(width * 0.44, horizonY);
  ctx.lineTo(width * 0.67, height * 0.45);
  ctx.lineTo(width * 0.9, horizonY);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = `${gold}55`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width * 0.38, height * 0.36);
  ctx.lineTo(width * 0.64, horizonY);
  ctx.stroke();

  const ground = ctx.createLinearGradient(0, horizonY, 0, height);
  ground.addColorStop(0, "#08091a");
  ground.addColorStop(1, "#020206");
  ctx.fillStyle = ground;
  ctx.fillRect(0, horizonY, width, height - horizonY);
  ctx.restore();
}

function drawGoldenParticles(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  gold: string,
  globalProgress: number
) {
  ctx.save();
  for (let i = 0; i < 32; i++) {
    const seed = i * 1.618;
    const x =
      (((i * 97 + globalProgress * (24 + (i % 5) * 14)) % 100) / 100) * width;
    const y =
      (((i * 53 - globalProgress * (16 + (i % 4) * 10) + 100) % 85) / 100) *
      height;
    const r = (i % 3) * 0.8 + 0.9;
    const alpha = 0.22 + 0.3 * (0.5 + 0.5 * Math.sin(globalProgress * 12 + seed));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = i % 3 === 0 ? gold : "#ffffff";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 2
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      if (lines.length >= maxLines) {
        lines[lines.length - 1] = `${lines[lines.length - 1].slice(0, -1)}…`;
        return lines;
      }
      current = words[i];
    }
  }
  lines.push(current);
  return lines.slice(0, maxLines);
}

function formatClock(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function getCameraTransform(
  move: VisualScene["cameraMove"],
  easedT: number,
  width: number,
  height: number
) {
  let scale = 1.08;
  let offsetX = 0;
  let offsetY = 0;
  if (move === "zoom-in") {
    scale = 1.04 + easedT * 0.14;
    offsetY = (0.5 - easedT) * height * 0.025;
  } else if (move === "zoom-out") {
    scale = 1.18 - easedT * 0.14;
    offsetY = (easedT - 0.5) * height * 0.022;
  } else if (move === "pan-left") {
    scale = 1.14;
    offsetX = (0.5 - easedT) * width * 0.068;
    offsetY = Math.sin(easedT * Math.PI) * -height * 0.014;
  } else {
    scale = 1.14;
    offsetX = (easedT - 0.5) * width * 0.068;
    offsetY = Math.sin(easedT * Math.PI) * -height * 0.014;
  }
  return { scale, offsetX, offsetY };
}

function drawCinemaGrade(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  primary: string,
  gold: string
) {
  // Subtle warm-key / cool-shadow split tone for documentary look
  ctx.save();
  ctx.globalCompositeOperation = "soft-light";
  const grade = ctx.createLinearGradient(0, 0, width, height);
  grade.addColorStop(0, `${gold}28`);
  grade.addColorStop(0.55, "rgba(0,0,0,0)");
  grade.addColorStop(1, `${primary}36`);
  ctx.fillStyle = grade;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();

  // Edge radial vignette
  const rad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.46,
    Math.min(width, height) * 0.28,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.72
  );
  rad.addColorStop(0, "rgba(0,0,0,0)");
  rad.addColorStop(1, "rgba(0,0,0,0.48)");
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, width, height);
}

function drawPosterFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  payload: VisualStudioPayload,
  img: HTMLImageElement | null
) {
  const palette = normalizePalette(payload.palette);
  const [, primary, gold] = palette;

  if (img) {
    ctx.save();
    ctx.filter = "contrast(1.09) saturate(1.12) brightness(0.98)";
    drawCoverImage(ctx, img, width, height, 1.04);
    ctx.restore();
  } else {
    drawAtmosphericBackdrop(ctx, width, height, palette, 0.4, 0);
  }

  drawCinemaGrade(ctx, width, height, primary, gold);

  // Subtle cinematic gradient for crisp title legibility
  const shade = ctx.createLinearGradient(0, 0, 0, height);
  shade.addColorStop(0, "rgba(0,0,0,0.28)");
  shade.addColorStop(0.52, "rgba(0,0,0,0.06)");
  shade.addColorStop(1, "rgba(0,0,0,0.88)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);

  drawGoldenParticles(ctx, width, height, gold, 0.3);

  // Subtle clean title at bottom-left/right
  const titleText = payload.title || "";
  if (!titleText) return;
  const rtl = isArabic(titleText);
  const pad = Math.round(Math.min(width, height) * 0.055);
  const baseFont = `"Alexandria", "Plus Jakarta Sans", system-ui, sans-serif`;

  ctx.save();
  ctx.direction = rtl ? "rtl" : "ltr";
  ctx.textAlign = rtl ? "right" : "left";
  const anchorX = rtl ? width - pad : pad;
  const maxTextW = width - pad * 2;
  const titleSize = Math.round(Math.min(width, height) * 0.056);
  ctx.font = `700 ${titleSize}px ${baseFont}`;
  ctx.shadowColor = "rgba(0,0,0,0.88)";
  ctx.shadowBlur = 20;
  ctx.fillStyle = "#ffffff";
  const lines = wrapCanvasText(ctx, titleText, maxTextW, 2);
  let y = height - pad - lines.length * titleSize * 1.22;
  lines.forEach((line, idx) => {
    ctx.fillText(line, anchorX, y + idx * titleSize * 1.22 + titleSize * 0.85);
  });

  // Crisp accent line
  ctx.shadowBlur = 0;
  const barW = Math.min(84, width * 0.12);
  ctx.fillStyle = primary;
  ctx.fillRect(rtl ? anchorX - barW : anchorX, y - 14, barW, 4);
  ctx.restore();
}

function drawVideoSceneFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: VisualScene,
  prevScene: VisualScene | null,
  img: HTMLImageElement | null,
  prevImg: HTMLImageElement | null,
  palette: [string, string, string],
  sceneIndex: number,
  localProgress: number,
  globalProgress: number
) {
  const [, primary, gold] = palette;
  const t = Math.max(0, Math.min(1, localProgress));
  const easedT = easeInOutCubic(t);
  const cam = getCameraTransform(scene.cameraMove, easedT, width, height);

  // Real smooth cross-dissolve transition from previous scene during first 20%
  const crossFadeDur = 0.2;
  const isCrossFading = prevScene !== null && t < crossFadeDur;

  ctx.save();
  ctx.filter = "contrast(1.09) saturate(1.14) brightness(0.98)";
  if (img) {
    drawCoverImage(ctx, img, width, height, cam.scale, cam.offsetX, cam.offsetY);
  } else {
    drawAtmosphericBackdrop(ctx, width, height, palette, t, sceneIndex);
  }

  if (isCrossFading && prevScene) {
    const prevAlpha = 1 - easeInOutCubic(t / crossFadeDur);
    const prevCam = getCameraTransform(prevScene.cameraMove, 1, width, height);
    ctx.globalAlpha = prevAlpha;
    if (prevImg) {
      drawCoverImage(
        ctx,
        prevImg,
        width,
        height,
        prevCam.scale,
        prevCam.offsetX,
        prevCam.offsetY
      );
    } else {
      drawAtmosphericBackdrop(
        ctx,
        width,
        height,
        palette,
        1,
        Math.max(0, sceneIndex - 1)
      );
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  drawCinemaGrade(ctx, width, height, primary, gold);

  // Subtle warm light-leak bloom at transition seam
  if (isCrossFading) {
    const peak = Math.sin((t / crossFadeDur) * Math.PI) * 0.22;
    const bloom = ctx.createRadialGradient(
      width * 0.5,
      height * 0.45,
      0,
      width * 0.5,
      height * 0.45,
      width * 0.65
    );
    bloom.addColorStop(0, `${gold}${Math.round(peak * 255).toString(16).padStart(2, "0")}`);
    bloom.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = bloom;
    ctx.fillRect(0, 0, width, height);
  }

  // Cinematic letterbox gradient
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, "rgba(0,0,0,0.34)");
  grad.addColorStop(0.24, "rgba(0,0,0,0.03)");
  grad.addColorStop(0.68, "rgba(0,0,0,0.16)");
  grad.addColorStop(1, "rgba(0,0,0,0.88)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  drawGoldenParticles(ctx, width, height, gold, globalProgress);

  // Minimal clean subtitle caption
  const caption = scene.subtitle || scene.title || "";
  if (caption) {
    const rtl = isArabic(caption);
    const baseFont = `"Alexandria", "Plus Jakarta Sans", system-ui, sans-serif`;
    const pad = Math.round(Math.min(width, height) * 0.055);
    const capSz = Math.round(Math.min(width, height) * 0.036);
    const captionAlpha =
      t < 0.14 ? easeInOutCubic(t / 0.14) : t > 0.9 ? 1 - (t - 0.9) / 0.1 : 1;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, captionAlpha));
    ctx.direction = rtl ? "rtl" : "ltr";
    ctx.textAlign = "center";
    ctx.font = `600 ${capSz}px ${baseFont}`;
    ctx.shadowColor = "rgba(0,0,0,0.92)";
    ctx.shadowBlur = 16;
    ctx.fillStyle = "#ffffff";
    const lines = wrapCanvasText(ctx, caption, width - pad * 2, 2);
    const startY = height - pad - 18 - lines.length * capSz * 1.32;
    lines.forEach((line, i) => {
      ctx.fillText(line, width / 2, startY + i * capSz * 1.32 + capSz * 0.85);
    });
    ctx.restore();
  }

  // Ultra-thin bottom progress line
  const barH = 4;
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.fillRect(0, height - barH, width, barH);
  const progGrad = ctx.createLinearGradient(0, 0, width, 0);
  progGrad.addColorStop(0, primary);
  progGrad.addColorStop(1, gold);
  ctx.fillStyle = progGrad;
  ctx.fillRect(
    0,
    height - barH,
    width * Math.max(0, Math.min(1, globalProgress)),
    barH
  );
}

export const VisualStudioCard: React.FC<VisualStudioCardProps> = ({ payload }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameTsRef = useRef<number | null>(null);
  const [images, setImages] = useState<Array<HTMLImageElement | null>>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordProgress, setRecordProgress] = useState(0);
  const [exportNote, setExportNote] = useState<string | null>(null);

  const isVideo = payload.mode === "video";
  const scenes = useMemo(
    () =>
      payload.scenes.length > 0
        ? payload.scenes
        : [
            {
              title: payload.title,
              subtitle: payload.title,
              narration: "",
              durationSec: 4,
              cameraMove: "zoom-in" as const,
            },
          ],
    [payload]
  );

  const sceneDurations = useMemo(
    () => scenes.map((s) => Math.max(2, Math.min(8, Number(s.durationSec) || 4))),
    [scenes]
  );
  const totalDuration = useMemo(
    () => sceneDurations.reduce((acc, d) => acc + d, 0),
    [sceneDurations]
  );

  const canvasDims = useMemo(
    () => getCanvasSize(payload.aspectRatio, isVideo),
    [payload.aspectRatio, isVideo]
  );

  const palette = useMemo(() => normalizePalette(payload.palette), [payload.palette]);

  useEffect(() => {
    let cancelled = false;
    const urls = scenes.map((s, idx) =>
      idx === 0 && payload.uploadedImageUrl
        ? payload.uploadedImageUrl
        : s.imageUrl || ""
    );

    Promise.all(urls.map((u) => (u ? loadImageSafe(u) : Promise.resolve(null)))).then(
      (loaded) => {
        if (!cancelled) setImages(loaded);
      }
    );

    return () => {
      cancelled = true;
    };
  }, [scenes, payload.uploadedImageUrl]);

  const getSceneAtTime = useCallback(
    (timeSec: number) => {
      const clamped = Math.max(0, Math.min(totalDuration - 0.001, timeSec));
      let acc = 0;
      for (let i = 0; i < scenes.length; i++) {
        const dur = sceneDurations[i];
        if (clamped < acc + dur || i === scenes.length - 1) {
          return {
            index: i,
            scene: scenes[i],
            prevScene: i > 0 ? scenes[i - 1] : null,
            localProgress: dur > 0 ? (clamped - acc) / dur : 0,
            globalProgress: totalDuration > 0 ? clamped / totalDuration : 0,
          };
        }
        acc += dur;
      }
      return {
        index: 0,
        scene: scenes[0],
        prevScene: null,
        localProgress: 0,
        globalProgress: 0,
      };
    },
    [scenes, sceneDurations, totalDuration]
  );

  const renderAtTime = useCallback(
    (timeSec: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      if (!isVideo) {
        const heroImg = images.find(Boolean) ?? null;
        drawPosterFrame(ctx, canvasDims.width, canvasDims.height, payload, heroImg);
        return;
      }

      const info = getSceneAtTime(timeSec);
      const sceneImg = images[info.index] ?? images.find(Boolean) ?? null;
      const prevImg =
        info.index > 0
          ? images[info.index - 1] ?? images.find(Boolean) ?? null
          : null;
      const scenePalette = normalizePalette(info.scene.palette || payload.palette);

      drawVideoSceneFrame(
        ctx,
        canvasDims.width,
        canvasDims.height,
        info.scene,
        info.prevScene,
        sceneImg,
        prevImg,
        scenePalette.length ? scenePalette : palette,
        info.index,
        info.localProgress,
        info.globalProgress
      );
    },
    [isVideo, images, canvasDims, payload, getSceneAtTime, palette]
  );

  useEffect(() => {
    renderAtTime(elapsedSec);
  }, [renderAtTime, elapsedSec]);

  useEffect(() => {
    if (!isVideo || !isPlaying || isRecording) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastFrameTsRef.current = null;
      return;
    }

    const tick = (ts: number) => {
      if (lastFrameTsRef.current === null) {
        lastFrameTsRef.current = ts;
      }
      const deltaSec = (ts - lastFrameTsRef.current) / 1000;
      lastFrameTsRef.current = ts;

      setElapsedSec((prev) => {
        const next = prev + deltaSec;
        if (next >= totalDuration) {
          setIsPlaying(false);
          return 0;
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastFrameTsRef.current = null;
    };
  }, [isVideo, isPlaying, isRecording, totalDuration]);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setExportNote(null);
    try {
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `athary-visual-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      setExportNote("Could not export PNG in this browser.");
    }
  };

  const handleDownloadVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || isRecording) return;
    setExportNote(null);

    if (
      typeof canvas.captureStream !== "function" ||
      typeof MediaRecorder === "undefined"
    ) {
      setExportNote("Your browser does not support WebM export. Try Chrome or Edge.");
      return;
    }

    const mimeCandidates = [
      "video/mp4;codecs=avc1.42E01E",
      "video/mp4",
      "video/webm;codecs=vp9",
      "video/webm;codecs=vp8",
      "video/webm",
    ];
    const mimeType =
      mimeCandidates.find((m) => MediaRecorder.isTypeSupported?.(m)) || "";
    const fileExt = mimeType.startsWith("video/mp4") ? "mp4" : "webm";

    try {
      setIsPlaying(false);
      setIsRecording(true);
      setRecordProgress(0);

      const stream = canvas.captureStream(30);
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 6_500_000 })
        : new MediaRecorder(stream);

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      const donePromise = new Promise<Blob>((resolve, reject) => {
        recorder.onstop = () =>
          resolve(new Blob(chunks, { type: mimeType || "video/webm" }));
        recorder.onerror = () => reject(new Error("Recording failed"));
      });

      recorder.start();
      const startTs = performance.now();

      await new Promise<void>((resolve) => {
        const step = (now: number) => {
          const t = (now - startTs) / 1000;
          if (t >= totalDuration) {
            renderAtTime(totalDuration - 0.01);
            setElapsedSec(totalDuration);
            setRecordProgress(100);
            resolve();
            return;
          }
          renderAtTime(t);
          setElapsedSec(t);
          setRecordProgress(Math.round((t / totalDuration) * 100));
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });

      recorder.stop();
      const blob = await donePromise;
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `athary-video-${Date.now()}.${fileExt}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
    } catch {
      setExportNote("Could not export WebM video in this browser.");
    } finally {
      setIsRecording(false);
      setElapsedSec(0);
    }
  };

  return (
    <div
      dir="ltr"
      className="rounded-2xl bg-[#050505] border border-white/15 overflow-hidden shadow-[0_14px_40px_rgba(0,0,0,0.72)] max-w-[680px]"
    >
      {/* Pure Video / Poster Canvas Stage */}
      <div className="bg-black flex justify-center">
        <canvas
          ref={canvasRef}
          width={canvasDims.width}
          height={canvasDims.height}
          onClick={() => {
            if (!isVideo || isRecording) return;
            if (elapsedSec >= totalDuration - 0.1) setElapsedSec(0);
            setIsPlaying((prev) => !prev);
          }}
          className={`block bg-black ${isVideo ? "cursor-pointer" : ""} ${
            payload.aspectRatio === "9:16"
              ? "max-h-[440px] w-auto"
              : "w-full h-auto"
          }`}
        />
      </div>

      {/* Interactive Video Scrubber Bar */}
      {isVideo && (
        <div
          role="slider"
          aria-label="Video timeline"
          aria-valuemin={0}
          aria-valuemax={totalDuration}
          aria-valuenow={Math.round(elapsedSec * 10) / 10}
          tabIndex={0}
          onClick={(e) => {
            if (isRecording) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
            setElapsedSec(ratio * totalDuration);
          }}
          className="h-2 bg-[#141414] hover:h-2.5 transition-[height] cursor-pointer relative"
        >
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-amber-300"
            style={{ width: `${Math.max(0, Math.min(100, (elapsedSec / Math.max(1, totalDuration)) * 100))}%` }}
          />
        </div>
      )}

      {/* Compact Single Controls Bar (zero extra text blocks underneath) */}
      <div className="px-3 py-2.5 bg-[#0a0a0a] border-t border-white/12 flex items-center justify-between gap-2">
        {isVideo ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={isRecording}
              onClick={() => {
                if (elapsedSec >= totalDuration - 0.1) setElapsedSec(0);
                setIsPlaying((prev) => !prev);
              }}
              className="inline-flex items-center gap-1.5 h-8 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-[12px] font-semibold px-3 transition-colors cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Play</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={isRecording}
              onClick={() => {
                setIsPlaying(false);
                setElapsedSec(0);
              }}
              aria-label="Restart video"
              className="w-8 h-8 rounded-lg bg-[#161616] hover:bg-[#222222] text-white/85 flex items-center justify-center transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <span className="text-[11px] font-mono text-neutral-400 tabular-nums px-1">
              {formatClock(elapsedSec)} / {formatClock(totalDuration)}
            </span>
          </div>
        ) : (
          <span className="text-[11.5px] font-medium text-neutral-400 truncate">
            {payload.aspectRatio}
          </span>
        )}

        <button
          type="button"
          disabled={isRecording}
          onClick={isVideo ? handleDownloadVideo : handleDownloadPng}
          className="athary-btn-download inline-flex items-center gap-1.5 h-8 rounded-lg text-[12px] font-semibold px-3 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>
            {isRecording
              ? `${recordProgress}%`
              : isVideo
                ? "Download"
                : "Save PNG"}
          </span>
        </button>
      </div>

      {exportNote && (
        <p className="px-3 py-2 text-[11.5px] text-neutral-300 bg-[#111111] border-t border-white/10">
          {exportNote}
        </p>
      )}
    </div>
  );
};

"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import AdSlot from "@/components/AdSlot";
import { getWordPool, wordSlug, type Level, type Topic, type VocabWord } from "@/lib/vocab";

// ---------- Hằng số (giữ nguyên từ game.js gốc) ----------
const W = 960;
const H = 540;
const START_HEARTS = 5;
const CATCHES_PER_LEVEL = 8;
const BASE_SCORE = 10;
const BULLET_SPEED = 950; // Đạn bay nhanh để chạm cá gần như ngay sau khi gõ
const FISH_COLORS = ["#ff9f43", "#ff6b81", "#feca57", "#48dbfb", "#a29bfe", "#1dd1a1", "#ff7f50"];

type Screen = "menu" | "playing" | "paused" | "over";

interface Fish {
  vocab: VocabWord;
  x: number;
  y: number;
  baseY: number;
  speed: number;
  typed: number;
  color: string;
  size: number;
  bob: number;
  shake: number;
  flash: number; // 1 -> 0: chớp sáng khi đạn chạm cá
}
// Đạn bám theo (homing): giữ tham chiếu tới con cá, KHÔNG giữ tọa độ cố định —
// cá vẫn bơi nên tọa độ chụp lúc gõ sẽ lỗi thời và đạn bay xuyên qua cá.
interface Bullet {
  x: number;
  y: number;
  target: Fish | null;
  speed: number;
}
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}
interface Popup {
  x: number;
  y: number;
  text: string;
  life: number;
}
interface Bubble {
  x: number;
  y: number;
  r: number;
  speed: number;
  phase: number;
}
interface Seaweed {
  x: number;
  h: number;
  phase: number;
}

interface Hud {
  score: number;
  level: number;
  hearts: number;
  combo: number;
  wpm: number;
  accuracy: number;
  progress: number;
  targetText: string;
}

interface FinalStats {
  score: number;
  best: number;
  level: number;
  bestCombo: number;
  wpm: number;
  accuracy: number;
  correct: VocabWord[];
  missed: VocabWord[];
}

function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = arr[i];
    arr[i] = arr[j];
    arr[j] = t;
  }
  return arr;
}

export default function VocabGame({
  initialWord,
  isFullscreen,
  enlarged,
  isLoggedIn,
  onToggleFullscreen,
  onToggleEnlarge,
}: {
  /** Từ được deep-link từ trang từ vựng (/?word=<slug>): sẽ là con cá đầu tiên. */
  initialWord?: VocabWord | null;
  isFullscreen: boolean;
  enlarged: boolean;
  /** User đã đăng nhập (GameShell đọc session 1 lần) — chỉ khi true mới lưu tiến trình. */
  isLoggedIn?: boolean;
  onToggleFullscreen: () => void;
  onToggleEnlarge: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const initialWordRef = useRef(initialWord ?? null);

  // Trạng thái game (mutable, trong ref để vòng lặp rAF luôn thấy mới nhất).
  const g = useRef({
    fishes: [] as Fish[],
    bullets: [] as Bullet[],
    particles: [] as Particle[],
    popups: [] as Popup[],
    bubbles: [] as Bubble[],
    seaweed: [] as Seaweed[],
    score: 0,
    level: 1,
    hearts: START_HEARTS,
    combo: 0,
    bestCombo: 0,
    catches: 0,
    catchesInLevel: 0,
    correctChars: 0,
    mistakes: 0,
    startTime: 0,
    elapsedMs: 0,
    target: null as Fish | null,
    missedWords: [] as VocabWord[],
    caughtWords: [] as VocabWord[],
    spawnTimer: 0,
    wordPool: [] as VocabWord[],
    poolIndex: 0,
    shooter: { x: 70, y: H - 70 },
    muted: false,
  });
  const screenRef = useRef<Screen>("menu");
  const lastHudRef = useRef<Hud | null>(null);
  const initDoneRef = useRef(false);

  // Trạng thái React (chỉ cập nhật khi giá trị đổi, để không render 60 lần/giây).
  const [screen, setScreenState] = useState<Screen>("menu");
  const [hud, setHud] = useState<Hud>({
    score: 0,
    level: 1,
    hearts: START_HEARTS,
    combo: 0,
    wpm: 0,
    accuracy: 100,
    progress: 0,
    targetText: "Chạm vào game để bắt đầu…",
  });
  const [muted, setMuted] = useState(false);
  const [best, setBest] = useState(0);
  const [finalStats, setFinalStats] = useState<FinalStats | null>(null);
  // Trạng thái lưu tiến trình cuối ván (chỉ khi đã đăng nhập).
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "failed" | "guest">(
    "idle",
  );
  const [levelSel, setLevelSel] = useState<Level>(initialWord?.level ?? "A2");
  const [topicSel, setTopicSel] = useState<Topic | "all">("all");
  const levelSelRef = useRef<Level>(levelSel);
  const topicSelRef = useRef<Topic | "all">(topicSel);

  const setScreen = (s: Screen) => {
    screenRef.current = s;
    setScreenState(s);
  };

  // ---------- Âm thanh (WebAudio, không cần asset) ----------
  const ensureAudio = () => {
    if (!audioCtxRef.current) {
      try {
        const AC =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioCtxRef.current = new AC();
      } catch {
        /* không có audio */
      }
    }
    const ac = audioCtxRef.current;
    if (ac && ac.state === "suspended") void ac.resume();
  };
  const tone = (freq: number, dur: number, type: OscillatorType, vol: number, slideTo?: number) => {
    const ac = audioCtxRef.current;
    if (g.current.muted || !ac) return;
    const t = ac.currentTime;
    const o = ac.createOscillator(),
      gn = ac.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gn.gain.setValueAtTime(vol || 0.15, t);
    gn.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(gn);
    gn.connect(ac.destination);
    o.start(t);
    o.stop(t + dur);
  };
  const sfx = {
    shoot: () => tone(700, 0.08, "square", 0.06, 1200),
    pop: () => {
      tone(500, 0.12, "sine", 0.18, 900);
      tone(900, 0.1, "sine", 0.1, 1400);
    },
    error: () => tone(160, 0.15, "sawtooth", 0.12, 110),
    levelUp: () => {
      tone(523, 0.12, "sine", 0.15);
      setTimeout(() => tone(659, 0.12, "sine", 0.15), 110);
      setTimeout(() => tone(784, 0.2, "sine", 0.15), 220);
    },
    escape: () => tone(300, 0.3, "triangle", 0.15, 120),
    gameOver: () => {
      tone(400, 0.25, "sine", 0.15, 300);
      setTimeout(() => tone(300, 0.25, "sine", 0.15, 200), 250);
      setTimeout(() => tone(200, 0.4, "sine", 0.15, 100), 500);
    },
  };

  // ---------- HUD ----------
  const wpm = () => {
    const mins = g.current.elapsedMs / 60000;
    return mins > 0.01 ? Math.round(g.current.correctChars / 5 / mins) : 0;
  };
  const accuracy = () => {
    const total = g.current.correctChars + g.current.mistakes;
    return total ? Math.round((g.current.correctChars / total) * 100) : 100;
  };
  const updateHUD = () => {
    const s = g.current;
    const next: Hud = {
      score: s.score,
      level: s.level,
      hearts: s.hearts,
      combo: s.combo,
      wpm: wpm(),
      accuracy: accuracy(),
      progress: Math.round((s.catchesInLevel / CATCHES_PER_LEVEL) * 100),
      targetText: s.target
        ? `${s.target.vocab.word}  —  ${s.target.vocab.meaning}`
        : "Gõ chữ cái đầu tiên của một từ để nhắm bắn…",
    };
    const prev = lastHudRef.current;
    if (!prev || JSON.stringify(prev) !== JSON.stringify(next)) {
      lastHudRef.current = next;
      setHud(next);
    }
  };

  // ---------- Sinh cá ----------
  const nextWord = (): VocabWord => {
    const s = g.current;
    if (s.poolIndex >= s.wordPool.length) {
      s.wordPool = shuffle(s.wordPool);
      s.poolIndex = 0;
    }
    return s.wordPool[s.poolIndex++];
  };
  const fishSpeed = () => 30 + g.current.level * 7 + Math.random() * 18;
  const spawnInterval = () => Math.max(900, 2400 - g.current.level * 160);
  const spawnFish = () => {
    const s = g.current;
    let v = nextWord();
    const minLen = Math.min(3 + s.level, 9);
    for (let tries = 0; tries < 5 && v.word.replace(/ /g, "").length < minLen; tries++)
      v = nextWord();
    const y = 60 + Math.random() * (H - 200);
    s.fishes.push({
      vocab: v,
      x: W + 90,
      y,
      baseY: y,
      speed: fishSpeed(),
      typed: 0,
      color: FISH_COLORS[Math.floor(Math.random() * FISH_COLORS.length)],
      size: 0.9 + Math.random() * 0.35,
      bob: Math.random() * Math.PI * 2,
      shake: 0,
      flash: 0,
    });
  };

  // ---------- Vòng lặp ----------
  const update = (dt: number) => {
    const s = g.current;
    s.elapsedMs = Date.now() - s.startTime;

    s.spawnTimer -= dt * 1000;
    if (s.spawnTimer <= 0) {
      spawnFish();
      s.spawnTimer = spawnInterval();
    }

    for (let i = s.fishes.length - 1; i >= 0; i--) {
      const f = s.fishes[i];
      f.x -= f.speed * dt;
      f.bob += dt * 2;
      f.y = f.baseY + Math.sin(f.bob) * 8;
      if (f.shake > 0) f.shake -= dt * 10;
      if (f.flash > 0) f.flash = Math.max(0, f.flash - dt * 3);
      if (f.x < -110) {
        if (s.target === f) s.target = null;
        s.missedWords.push(f.vocab);
        s.fishes.splice(i, 1);
        s.hearts--;
        s.combo = 0;
        sfx.escape();
        updateHUD();
        if (s.hearts <= 0) {
          gameOver();
          return;
        }
      }
    }

    // Đạn bám theo (homing): mỗi frame ngắm lại vị trí HIỆN TẠI của con cá.
    // Cá đã bị bắt / thoát thì đạn vỡ thành bong bóng nhỏ, không bay tới điểm cũ.
    for (let i = s.bullets.length - 1; i >= 0; i--) {
      const b = s.bullets[i];
      const target = b.target;
      if (!target || !s.fishes.includes(target)) {
        s.particles.push({
          x: b.x,
          y: b.y,
          vx: 0,
          vy: -30,
          life: 0.35,
          color: "#bfe9ff",
          size: 3,
        });
        s.bullets.splice(i, 1);
        continue;
      }
      const dx = target.x - b.x,
        dy = target.y - b.y,
        d = Math.hypot(dx, dy);
      if (d < 16) {
        // Đạn chạm cá: tia nước nhỏ + chớp sáng trên cá (phản hồi nhìn thấy được).
        for (let k = 0; k < 4; k++) {
          const a = Math.random() * Math.PI * 2,
            sp = 50 + Math.random() * 90;
          s.particles.push({
            x: target.x,
            y: target.y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp - 30,
            life: 0.3 + Math.random() * 0.2,
            color: k % 2 ? "#ffffff" : "#7dd3fc",
            size: 2 + Math.random() * 2.5,
          });
        }
        target.flash = 1;
        s.bullets.splice(i, 1);
        continue;
      }
      b.x += (dx / d) * b.speed * dt;
      b.y += (dy / d) * b.speed * dt;
    }

    for (let i = s.particles.length - 1; i >= 0; i--) {
      const p = s.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 60 * dt;
      p.life -= dt;
      if (p.life <= 0) s.particles.splice(i, 1);
    }
    for (let i = s.popups.length - 1; i >= 0; i--) {
      s.popups[i].y -= 30 * dt;
      s.popups[i].life -= dt;
      if (s.popups[i].life <= 0) s.popups.splice(i, 1);
    }
    for (const b of s.bubbles) {
      b.y -= b.speed * dt;
      b.x += Math.sin(b.y / 30 + b.phase) * 0.3;
      if (b.y < -10) {
        b.y = H + 10;
        b.x = Math.random() * W;
      }
    }
    updateHUD();
  };

  // ---------- Vẽ ----------
  const roundRectPath = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  const drawFish = (ctx: CanvasRenderingContext2D, f: Fish) => {
    const s = g.current;
    const shakeX = f.shake > 0 ? Math.sin(f.shake * 40) * 4 : 0;
    const x = f.x + shakeX,
      y = f.y,
      sz = f.size;
    const isTarget = f === s.target;

    if (isTarget) {
      ctx.font = "bold 15px Arial";
      ctx.textAlign = "center";
      const label = f.vocab.meaning;
      const w = ctx.measureText(label).width + 18;
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      roundRectPath(ctx, x - w / 2, y - 62 * sz, w, 24, 12);
      ctx.fill();
      ctx.fillStyle = "#ffe14d";
      ctx.fillText(label, x, y - 45 * sz);
    }

    ctx.save();
    ctx.translate(x, y);
    // Chớp sáng khi đạn vừa chạm cá.
    if (f.flash > 0) {
      ctx.save();
      ctx.globalAlpha = f.flash;
      ctx.shadowColor = "#ffffff";
      ctx.shadowBlur = 18;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 38 * sz, 24 * sz, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, 34 * sz, 20 * sz, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(28 * sz, 0);
    ctx.lineTo(48 * sz, -14 * sz);
    ctx.lineTo(48 * sz, 14 * sz);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.beginPath();
    ctx.ellipse(0, -16 * sz, 12 * sz, 6 * sz, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(-20 * sz, -5 * sz, 6 * sz, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#222";
    ctx.beginPath();
    ctx.arc(-22 * sz, -5 * sz, 3 * sz, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const word = f.vocab.word;
    ctx.font = "bold 19px Arial";
    ctx.textAlign = "center";
    const totalW = ctx.measureText(word).width;
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    roundRectPath(ctx, x - totalW / 2 - 6, y + 24 * sz, totalW + 12, 26, 8);
    ctx.fill();
    let cx = x - totalW / 2;
    for (let i = 0; i < word.length; i++) {
      const ch = word[i];
      const cw = ctx.measureText(ch).width;
      ctx.fillStyle = i < f.typed ? "#7CFC00" : "#ffffff";
      ctx.fillText(ch, cx + cw / 2, y + 44 * sz);
      cx += cw;
    }
    if (isTarget) {
      ctx.strokeStyle = "#ffe14d";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.ellipse(x, y, 52 * sz, 34 * sz, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      // Mũi tên nhỏ phía trên nhãn nghĩa của cá đang nhắm — nhận ra mục tiêu
      // ngay cả khi chữ đã gõ xong gần hết.
      ctx.fillStyle = "#ffe14d";
      ctx.beginPath();
      ctx.moveTo(x, y - 66 * sz);
      ctx.lineTo(x - 7, y - 76 * sz);
      ctx.lineTo(x + 7, y - 76 * sz);
      ctx.closePath();
      ctx.fill();
    }
  };

  const drawShooter = (ctx: CanvasRenderingContext2D, t: number) => {
    const s = g.current;
    const x = s.shooter.x,
      y = s.shooter.y;
    ctx.fillStyle = "#b06fd6";
    ctx.beginPath();
    ctx.arc(x, y - 8, 26, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x - 26, y - 8, 52, 12);
    ctx.strokeStyle = "#b06fd6";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    for (let i = -2; i <= 2; i++) {
      const sway = Math.sin(t * 3 + i) * 5;
      ctx.beginPath();
      ctx.moveTo(x + i * 10, y + 4);
      ctx.quadraticCurveTo(x + i * 12 + sway, y + 22, x + i * 14 + sway, y + 34);
      ctx.stroke();
    }
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(x - 9, y - 14, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 9, y - 14, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#222";
    ctx.beginPath();
    ctx.arc(x - 9, y - 14, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 9, y - 14, 3, 0, Math.PI * 2);
    ctx.fill();
    const ang = s.target ? Math.atan2(s.target.y - (y - 30), s.target.x - x) : -Math.PI / 2.4;
    ctx.save();
    ctx.translate(x, y - 30);
    ctx.rotate(ang);
    ctx.fillStyle = "#5a3d7a";
    ctx.fillRect(0, -5, 34, 10);
    ctx.fillStyle = "#ffe14d";
    ctx.beginPath();
    ctx.arc(34, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const draw = (t: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const s = g.current;

    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#1a7fc4");
    grad.addColorStop(0.5, "#0d5e96");
    grad.addColorStop(1, "#083a63");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.globalAlpha = 0.1;
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 5; i++) {
      const x0 = 120 + i * 180 + Math.sin(t * 0.3 + i) * 30;
      ctx.beginPath();
      ctx.moveTo(x0, 0);
      ctx.lineTo(x0 + 70, 0);
      ctx.lineTo(x0 + 190, H);
      ctx.lineTo(x0 + 40, H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    ctx.strokeStyle = "#1e9e6a";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    for (const sw of s.seaweed) {
      ctx.beginPath();
      ctx.moveTo(sw.x, H);
      ctx.quadraticCurveTo(
        sw.x + Math.sin(t + sw.phase) * 18,
        H - sw.h * 0.6,
        sw.x + Math.sin(t * 1.2 + sw.phase) * 26,
        H - sw.h,
      );
      ctx.stroke();
    }

    ctx.fillStyle = "#d9b380";
    ctx.beginPath();
    ctx.moveTo(0, H - 34);
    for (let x = 0; x <= W; x += 60) ctx.quadraticCurveTo(x + 30, H - 48, x + 60, H - 34);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#c9a06e";
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.ellipse(80 + i * 110, H - 12, 16, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.lineWidth = 1.5;
    for (const b of s.bubbles) {
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Đường ngắm mờ từ bạch tuộc tới cá đang nhắm (chỉ khi đang gõ dở một từ).
    if (s.target && screenRef.current === "playing") {
      ctx.save();
      ctx.strokeStyle = "rgba(255,225,77,0.35)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 7]);
      ctx.beginPath();
      ctx.moveTo(s.shooter.x + 30, s.shooter.y - 30);
      ctx.lineTo(s.target.x, s.target.y);
      ctx.stroke();
      ctx.restore();
    }

    for (const f of s.fishes) drawFish(ctx, f);

    for (const b of s.bullets) {
      ctx.fillStyle = "rgba(180,235,255,0.9)";
      ctx.beginPath();
      ctx.arc(b.x, b.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.beginPath();
      ctx.arc(b.x - 2, b.y - 2, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const p of s.particles) {
      ctx.globalAlpha = Math.max(0, p.life * 2);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.textAlign = "center";
    ctx.font = "bold 20px Arial";
    for (const p of s.popups) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = "#ffe14d";
      ctx.fillText(p.text, p.x, p.y);
    }
    ctx.globalAlpha = 1;

    drawShooter(ctx, t);
  };

  // ---------- Gõ phím ----------
  const handleChar = (chRaw: string) => {
    const s = g.current;
    if (screenRef.current !== "playing") return;
    ensureAudio();
    const ch = chRaw.toLowerCase();

    if (!s.target) {
      let bestFish: Fish | null = null;
      for (const f of s.fishes) {
        if (f.vocab.word[0].toLowerCase() === ch && (!bestFish || f.x < bestFish.x)) bestFish = f;
      }
      if (!bestFish) {
        s.mistakes++;
        sfx.error();
        updateHUD();
        return;
      }
      s.target = bestFish;
    }

    const word = s.target.vocab.word.toLowerCase();
    const expected = word[s.target.typed];
    if (expected === ch) {
      s.target.typed++;
      s.correctChars++;
      sfx.shoot();
      s.bullets.push({
        x: s.shooter.x + 30,
        y: s.shooter.y - 30,
        target: s.target,
        speed: BULLET_SPEED,
      });
      if (s.target.typed >= word.length) catchFish(s.target);
    } else {
      s.mistakes++;
      s.target.shake = 1;
      sfx.error();
    }
    updateHUD();
  };

  const catchFish = (f: Fish) => {
    const s = g.current;
    const idx = s.fishes.indexOf(f);
    if (idx >= 0) s.fishes.splice(idx, 1);
    s.caughtWords.push(f.vocab);
    s.combo++;
    s.bestCombo = Math.max(s.bestCombo, s.combo);
    const mult = Math.min(s.combo, 5);
    const pts = BASE_SCORE * mult;
    s.score += pts;
    s.catches++;
    s.catchesInLevel++;

    for (let i = 0; i < 22; i++) {
      const a = Math.random() * Math.PI * 2,
        sp = 60 + Math.random() * 160;
      s.particles.push({
        x: f.x,
        y: f.y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 40,
        life: 0.7 + Math.random() * 0.4,
        color: f.color,
        size: 2 + Math.random() * 4,
      });
    }
    s.popups.push({
      x: f.x,
      y: f.y - 30,
      text: "+" + pts + (mult > 1 ? "  x" + mult : ""),
      life: 1,
    });
    sfx.pop();
    s.target = null;

    if (s.catchesInLevel >= CATCHES_PER_LEVEL) {
      s.catchesInLevel = 0;
      s.level++;
      s.popups.push({ x: W / 2, y: H / 2 - 40, text: "LEVEL " + s.level + "!", life: 1.5 });
      sfx.levelUp();
    }
    updateHUD();
  };

  // ---------- Màn hình ----------
  const startGame = () => {
    ensureAudio();
    const s = g.current;
    const first = initialWordRef.current;
    let pool = shuffle(getWordPool(levelSelRef.current, topicSelRef.current));
    // Từ deep-link (?word=...) luôn là con cá đầu tiên.
    if (first) {
      pool = [first, ...pool.filter((w) => w.word !== first.word)];
    }
    s.wordPool = pool;
    s.poolIndex = 0;
    s.fishes = [];
    s.bullets = [];
    s.particles = [];
    s.popups = [];
    s.missedWords = [];
    s.caughtWords = [];
    s.score = 0;
    s.level = 1;
    s.hearts = START_HEARTS;
    s.combo = 0;
    s.bestCombo = 0;
    s.catches = 0;
    s.catchesInLevel = 0;
    s.correctChars = 0;
    s.mistakes = 0;
    s.target = null;
    s.spawnTimer = 500;
    s.startTime = Date.now();
    s.elapsedMs = 0;
    setFinalStats(null);
    setSaveStatus("idle");
    setScreen("playing");
    updateHUD();
    inputRef.current?.focus();
  };

  /**
   * Lưu kết quả ván vừa xong lên Supabase (chỉ khi đã đăng nhập).
   * Fire-and-forget: lỗi mạng / lỗi server chỉ được console.warn — không
   * bao giờ làm vỡ popup kết thúc game.
   */
  const saveProgress = (stats: {
    score: number;
    level: number;
    wpm: number;
    accuracy: number;
    bestCombo: number;
    correct: VocabWord[];
    missed: VocabWord[];
  }) => {
    if (!isLoggedIn) {
      setSaveStatus("guest");
      return;
    }
    setSaveStatus("saving");
    fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        score: stats.score,
        level: stats.level,
        wpm: stats.wpm,
        accuracy: stats.accuracy,
        maxCombo: stats.bestCombo,
        correct: stats.correct.map((v) => ({ word: v.word, meaning: v.meaning })),
        missed: stats.missed.map((v) => ({ word: v.word, meaning: v.meaning })),
      }),
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setSaveStatus("saved");
      })
      .catch((err) => {
        console.warn("Không lưu được tiến trình:", err);
        setSaveStatus("failed");
      });
  };

  const gameOver = () => {
    const s = g.current;
    setScreen("over");
    sfx.gameOver();
    const prevBest = Number(localStorage.getItem("vocabShooterBest") || 0);
    const bestScore = Math.max(s.score, prevBest);
    localStorage.setItem("vocabShooterBest", String(bestScore));
    setBest(bestScore);

    const uniq: VocabWord[] = [];
    const seen = new Set<string>();
    for (const v of s.missedWords) {
      if (!seen.has(v.word)) {
        seen.add(v.word);
        uniq.push(v);
      }
    }
    const uniqCaught: VocabWord[] = [];
    const seenCaught = new Set<string>();
    for (const v of s.caughtWords) {
      if (!seenCaught.has(v.word)) {
        seenCaught.add(v.word);
        uniqCaught.push(v);
      }
    }
    setFinalStats({
      score: s.score,
      best: bestScore,
      level: s.level,
      bestCombo: s.bestCombo,
      wpm: wpm(),
      accuracy: accuracy(),
      correct: uniqCaught,
      missed: uniq,
    });
    saveProgress({
      score: s.score,
      level: s.level,
      wpm: wpm(),
      accuracy: accuracy(),
      bestCombo: s.bestCombo,
      correct: uniqCaught,
      missed: uniq,
    });
    inputRef.current?.blur();
  };

  const togglePause = () => {
    if (screenRef.current === "playing") {
      setScreen("paused");
    } else if (screenRef.current === "paused") {
      setScreen("playing");
      inputRef.current?.focus();
    }
  };

  const toggleMute = () => {
    g.current.muted = !g.current.muted;
    setMuted(g.current.muted);
  };

  // ---------- Effects: vòng lặp, bàn phím, best score ----------
  useEffect(() => {
    if (!initDoneRef.current) {
      initDoneRef.current = true;
      const s = g.current;
      for (let i = 0; i < 5; i++) {
        s.seaweed.push({
          x: 90 + i * 190 + Math.random() * 60,
          h: 50 + Math.random() * 60,
          phase: Math.random() * 6,
        });
      }
      for (let i = 0; i < 18; i++) {
        s.bubbles.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: 2 + Math.random() * 5,
          speed: 12 + Math.random() * 25,
          phase: Math.random() * 6,
        });
      }
      setBest(Number(localStorage.getItem("vocabShooterBest") || 0));
    }
    let raf = 0;
    let lastTs = 0;
    const loop = (ts: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
      lastTs = ts;
      if (screenRef.current === "playing") update(dt);
      draw(ts / 1000);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const screen = screenRef.current;
      // Esc không phải chữ cái nên không bao giờ đụng từ — luôn dùng để tạm dừng / tiếp tục.
      if (e.key === "Escape") {
        if (screen === "playing" || screen === "paused") {
          togglePause();
          e.preventDefault();
        }
        return;
      }
      if (screen === "paused") {
        // Đang tạm dừng thì không gõ chữ: P / Esc chơi tiếp, M bật/tắt tiếng.
        if (e.key === "p" || e.key === "P") {
          togglePause();
          e.preventDefault();
        } else if (e.key === "m" || e.key === "M") {
          toggleMute();
        }
        return;
      }
      if (screen !== "playing") {
        if (e.key === "Enter" && (screen === "menu" || screen === "over")) {
          startGame();
        } else if (e.key === "m" || e.key === "M") {
          toggleMute();
        }
        return;
      }
      // Đang chơi: mọi phím chữ — kể cả P (apple, happy, play...) và M (moon,
      // mother...) — đều là chữ để gõ. Không còn phím tắt nào "cướp" chữ cái
      // rồi pause/mute game oan nữa; tạm dừng lúc này chỉ dùng Esc hoặc nút ⏸.
      if (e.key.length === 1) {
        handleChar(e.key);
        e.preventDefault();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onHiddenInput = () => {
    const el = inputRef.current;
    if (!el) return;
    const v = el.value;
    if (v) {
      handleChar(v[v.length - 1]);
      el.value = "";
    }
  };

  const muteLabel = muted ? "🔇 Tắt tiếng" : "🔊 Bật tiếng";

  return (
    <section className="game-area" aria-label="Game Vocab Shooter">
      <div className="hud">
        <div className="hud-item">
          ⭐ Điểm: <b>{hud.score}</b>
        </div>
        <div className="hud-item">
          🏆 Level: <b>{hud.level}</b>
        </div>
        <div className="hud-item">
          <span>
            {"❤️".repeat(Math.max(0, hud.hearts))}
            {"🤍".repeat(Math.max(0, START_HEARTS - hud.hearts))}
          </span>
        </div>
        <div className="hud-item">
          🔥 Combo: <b>{hud.combo > 1 ? `🔥 x${Math.min(hud.combo, 5)} (${hud.combo})` : "—"}</b>
        </div>
        <div className="hud-item">
          ⌨️ WPM: <b>{hud.wpm}</b>
        </div>
        <div className="hud-item">
          🎯 Chính xác: <b>{hud.accuracy}%</b>
        </div>
        <button className="btn btn-small" type="button" onClick={togglePause}>
          ⏸ Tạm dừng
        </button>
        <button className="btn btn-small" type="button" onClick={toggleMute}>
          {muteLabel}
        </button>
        <button className="btn btn-small" type="button" onClick={onToggleFullscreen}>
          {isFullscreen ? "⛶ Thoát toàn màn hình" : "⛶ Toàn màn hình"}
        </button>
        <button className="btn btn-small" type="button" onClick={onToggleEnlarge}>
          {enlarged ? "🔍 Thu nhỏ" : "🔍 Phóng to"}
        </button>
      </div>

      <div className="progress" title="Tiến độ lên level (8 cá / level)">
        <div className="progress-fill" style={{ width: `${hud.progress}%` }} />
      </div>

      <div className="canvas-wrap">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          onPointerDown={() => inputRef.current?.focus()}
        />
        <input
          ref={inputRef}
          id="hidden-input"
          type="text"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          aria-label="Gõ từ để bắn cá"
          onInput={onHiddenInput}
        />

        {screen === "menu" && (
          <div className="overlay">
            <h2>🐙 Vocab Shooter</h2>
            <p className="howto">
              Cá bơi qua mang theo từ tiếng Anh. <b>Gõ đúng từ</b> để bắn hạ cá!
              <br />
              Gõ sai không mất tim, nhưng cá thoát khỏi màn hình sẽ mất <b>1 ❤️</b>.<br />
              Bắt đủ <b>8 cá</b> để lên level — cá bơi nhanh hơn, từ dài hơn!
            </p>
            <p className="howto-en">
              Fish swim by carrying English words. <b>Type the word</b> to shoot the fish! Typos
              don&apos;t cost a heart, but a fish that escapes costs <b>1 ❤️</b>. Catch{" "}
              <b>8 fish</b> to level up.
            </p>
            {initialWord && (
              <p className="best">
                🎯 Từ được chọn: <b>{initialWord.word}</b> — {initialWord.meaning}
              </p>
            )}
            <div className="options">
              <label>
                Trình độ:
                <select
                  value={levelSel}
                  onChange={(e) => {
                    const v = e.target.value as Level;
                    setLevelSel(v);
                    levelSelRef.current = v;
                  }}
                >
                  <option value="A1">A1 — Cơ bản</option>
                  <option value="A2">A2 — Sơ cấp</option>
                  <option value="B1">B1 — Trung cấp</option>
                  <option value="B2">B2 — Trung cao cấp</option>
                </select>
              </label>
              <label>
                Chủ đề:
                <select
                  value={topicSel}
                  onChange={(e) => {
                    const v = e.target.value as Topic | "all";
                    setTopicSel(v);
                    topicSelRef.current = v;
                  }}
                >
                  <option value="all">Tất cả</option>
                  <option value="daily">Đời sống</option>
                  <option value="work">Công việc &amp; Học tập</option>
                  <option value="travel">Du lịch</option>
                </select>
              </label>
            </div>
            <button className="btn btn-big" type="button" onClick={startGame}>
              ▶ Bắt đầu chơi
            </button>
            <p className="keys">
              Phím tắt: <b>Esc</b> tạm dừng • <b>Enter</b> bắt đầu • Chữ <b>P</b> và <b>M</b> trong
              từ vẫn gõ bình thường
            </p>
            <p className="best">
              🏆 Điểm cao nhất của bạn: <b>{best}</b>
            </p>
            <button className="btn btn-small" type="button" onClick={toggleMute}>
              {muteLabel}
            </button>
          </div>
        )}

        {screen === "paused" && (
          <div className="overlay">
            <h2>⏸ Tạm dừng</h2>
            <p>Nghỉ một chút rồi chơi tiếp nhé! Bấm P hoặc Esc để chơi tiếp.</p>
            <button className="btn btn-big" type="button" onClick={togglePause}>
              ▶ Chơi tiếp
            </button>
            <button className="btn" type="button" onClick={startGame}>
              ↻ Chơi lại từ đầu
            </button>
          </div>
        )}

        {screen === "over" && finalStats && (
          <div className="overlay overlay-game-over">
            <div
              className="game-over-card"
              role="dialog"
              aria-modal="true"
              aria-label="Kết quả game"
            >
              <h2>🎮 Hết game!</h2>
              <div className="go-stats">
                <div>
                  <span>⭐ Điểm</span>
                  <b>{finalStats.score}</b>
                </div>
                <div>
                  <span>🏆 Kỷ lục</span>
                  <b>{finalStats.best}</b>
                </div>
                <div>
                  <span>🎯 Level</span>
                  <b>{finalStats.level}</b>
                </div>
                <div>
                  <span>🔥 Combo cao nhất</span>
                  <b>x{Math.min(finalStats.bestCombo, 5)}</b>
                </div>
                <div>
                  <span>⌨️ Tốc độ gõ</span>
                  <b>{finalStats.wpm} WPM</b>
                </div>
                <div>
                  <span>🎯 Chính xác</span>
                  <b>{finalStats.accuracy}%</b>
                </div>
              </div>
              <div className="go-lists">
                <section>
                  <h3>✅ Từ đã bắt đúng ({finalStats.correct.length})</h3>
                  {finalStats.correct.length === 0 ? (
                    <p className="go-empty">Chưa bắt được từ nào — chơi lại nhé!</p>
                  ) : (
                    <ul className="go-word-list">
                      {finalStats.correct.map((v) => (
                        <li key={v.word}>
                          <Link href={`/tu-vung/${v.level.toLowerCase()}/${wordSlug(v.word)}`}>
                            <b>{v.word}</b> — {v.meaning}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
                <section>
                  <h3>❌ Từ bị bỏ lỡ ({finalStats.missed.length})</h3>
                  {finalStats.missed.length === 0 ? (
                    <p className="go-empty">Không có từ nào bị thoát. Xuất sắc! 🎉</p>
                  ) : (
                    <ul className="go-word-list">
                      {finalStats.missed.map((v) => (
                        <li key={v.word}>
                          <Link href={`/tu-vung/${v.level.toLowerCase()}/${wordSlug(v.word)}`}>
                            <b>{v.word}</b> — {v.meaning}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>
              {saveStatus === "saved" && (
                <p className="go-save-note">✅ Đã lưu tiến trình vào tài khoản của bạn.</p>
              )}
              {saveStatus === "saving" && <p className="go-save-note">Đang lưu tiến trình…</p>}
              {saveStatus === "failed" && (
                <p className="go-save-note">
                  Không lưu được tiến trình lúc này — điểm vẫn lưu trên trình duyệt.
                </p>
              )}
              {saveStatus === "guest" && (
                <p className="go-save-note">
                  <Link href="/dang-nhap">Đăng nhập để lưu tiến trình của bạn</Link>
                </p>
              )}
              <button className="btn btn-big" type="button" onClick={startGame}>
                ↻ Chơi lại
              </button>

              {/* Quảng cáo NGAY DƯỚI nút Chơi lại, BÊN TRONG popup kết thúc:
                  trước đây nó nằm ngoài overlay, dưới khu vực game nên phải cuộn
                  cả trang mới thấy. Giờ nó cuộn cùng popup nên luôn thấy được. */}
              {!isFullscreen && !enlarged && (
                <div className="game-over-ad" aria-label="Quảng cáo">
                  <AdSlot slot="gameOverBanner" />
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="mobile-target">{hud.targetText}</div>
    </section>
  );
}

// ============================================================
// GAME — Vocab Shooter: Xạ thủ bắn từ vựng
// Canvas 960x540, cá bơi từ phải sang trái, gõ từ để bắn cá.
// Âm thanh bằng WebAudio (không cần file âm thanh).
// ============================================================
(function () {
  "use strict";

  // ---------- DOM ----------
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const W = CONFIG.CANVAS_WIDTH, H = CONFIG.CANVAS_HEIGHT;

  const $ = (id) => document.getElementById(id);
  const elScore = $("hud-score"), elLevel = $("hud-level"), elHearts = $("hud-hearts"),
        elCombo = $("hud-combo"), elWpm = $("hud-wpm"), elAcc = $("hud-accuracy"),
        elProgress = $("progress-fill"), elTarget = $("mobile-target"),
        elStart = $("screen-start"), elOver = $("screen-over"), elPause = $("screen-pause"),
        elHiddenInput = $("hidden-input");

  // ---------- Trạng thái ----------
  const STATE = { MENU: "menu", PLAYING: "playing", PAUSED: "paused", OVER: "over" };
  let state = STATE.MENU;

  let fishes = [];      // {vocab, x, y, speed, typed, color, size, bob, shake}
  let bullets = [];     // {x, y, tx, ty, speed}
  let particles = [];   // {x, y, vx, vy, life, color, size}
  let popups = [];      // {x, y, text, life}
  let bubbles = [];     // bong bóng nền
  let seaweed = [];     // rong biển (vẽ sẵn vị trí)

  let score = 0, level = 1, hearts = CONFIG.START_HEARTS, combo = 0, bestCombo = 0;
  let catches = 0, catchesInLevel = 0;
  let correctChars = 0, mistakes = 0, startTime = 0, elapsedMs = 0;
  let target = null;             // con cá đang nhắm
  let missedWords = [];          // từ bị thoát (để ôn lại)
  let spawnTimer = 0, lastTs = 0;
  let wordPool = [], poolIndex = 0;
  let muted = false;
  let shooter = { x: 70, y: H - 70 };

  const FISH_COLORS = ["#ff9f43", "#ff6b81", "#feca57", "#48dbfb", "#a29bfe", "#1dd1a1", "#ff7f50"];

  // ---------- Âm thanh (WebAudio, không cần asset) ----------
  let audioCtx = null;
  function ensureAudio() {
    if (!audioCtx) {
      try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* không có audio */ }
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
  }
  function tone(freq, dur, type, vol, slideTo) {
    if (muted || !audioCtx) return;
    const t = audioCtx.currentTime;
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol || 0.15, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(t); o.stop(t + dur);
  }
  const sfx = {
    shoot: () => tone(700, 0.08, "square", 0.06, 1200),
    pop:   () => { tone(500, 0.12, "sine", 0.18, 900); tone(900, 0.1, "sine", 0.1, 1400); },
    error: () => tone(160, 0.15, "sawtooth", 0.12, 110),
    levelUp: () => { tone(523, 0.12, "sine", 0.15); setTimeout(() => tone(659, 0.12, "sine", 0.15), 110); setTimeout(() => tone(784, 0.2, "sine", 0.15), 220); },
    escape: () => tone(300, 0.3, "triangle", 0.15, 120),
    gameOver: () => { tone(400, 0.25, "sine", 0.15, 300); setTimeout(() => tone(300, 0.25, "sine", 0.15, 200), 250); setTimeout(() => tone(200, 0.4, "sine", 0.15, 100), 500); }
  };

  // ---------- Tiện ích ----------
  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function nextWord() {
    if (poolIndex >= wordPool.length) { wordPool = shuffle(wordPool); poolIndex = 0; }
    return wordPool[poolIndex++];
  }
  function fishSpeed() { return 30 + level * 7 + Math.random() * 18; }
  function spawnInterval() { return Math.max(900, 2400 - level * 160); }

  function spawnFish() {
    // Level càng cao càng ưu tiên từ dài.
    let v = nextWord();
    const minLen = Math.min(3 + level, 9);
    for (let tries = 0; tries < 5 && v.word.replace(/ /g, "").length < minLen; tries++) v = nextWord();
    const y = 60 + Math.random() * (H - 200);
    fishes.push({
      vocab: v, x: W + 90, y: y, baseY: y, speed: fishSpeed(),
      typed: 0, color: FISH_COLORS[Math.floor(Math.random() * FISH_COLORS.length)],
      size: 0.9 + Math.random() * 0.35, bob: Math.random() * Math.PI * 2, shake: 0
    });
  }

  // ---------- Vòng lặp chính ----------
  function loop(ts) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
    lastTs = ts;
    if (state === STATE.PLAYING) update(dt);
    draw(ts / 1000);
  }

  function update(dt) {
    elapsedMs = Date.now() - startTime;

    // Sinh cá
    spawnTimer -= dt * 1000;
    if (spawnTimer <= 0) { spawnFish(); spawnTimer = spawnInterval(); }

    // Cá bơi sang trái
    for (let i = fishes.length - 1; i >= 0; i--) {
      const f = fishes[i];
      f.x -= f.speed * dt;
      f.bob += dt * 2;
      f.y = f.baseY + Math.sin(f.bob) * 8;
      if (f.shake > 0) f.shake -= dt * 10;
      if (f.x < -110) { // Cá thoát -> mất 1 tim
        if (target === f) target = null;
        missedWords.push(f.vocab);
        fishes.splice(i, 1);
        hearts--; combo = 0;
        sfx.escape();
        updateHUD();
        if (hearts <= 0) return gameOver();
      }
    }

    // Đạn bong bóng bay tới cá
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy);
      if (d < 14) { bullets.splice(i, 1); continue; }
      b.x += (dx / d) * b.speed * dt;
      b.y += (dy / d) * b.speed * dt;
    }

    // Hạt vỡ + popup điểm
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 60 * dt; p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      popups[i].y -= 30 * dt; popups[i].life -= dt;
      if (popups[i].life <= 0) popups.splice(i, 1);
    }
    // Bong bóng nền
    for (const b of bubbles) {
      b.y -= b.speed * dt; b.x += Math.sin(b.y / 30 + b.phase) * 0.3;
      if (b.y < -10) { b.y = H + 10; b.x = Math.random() * W; }
    }
    updateHUD();
  }

  // ---------- Vẽ ----------
  function draw(t) {
    // Nước biển: gradient xanh
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#1a7fc4"); g.addColorStop(0.5, "#0d5e96"); g.addColorStop(1, "#083a63");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // Tia sáng từ mặt nước
    ctx.save(); ctx.globalAlpha = 0.10; ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 5; i++) {
      const x0 = 120 + i * 180 + Math.sin(t * 0.3 + i) * 30;
      ctx.beginPath();
      ctx.moveTo(x0, 0); ctx.lineTo(x0 + 70, 0); ctx.lineTo(x0 + 190, H); ctx.lineTo(x0 + 40, H);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    // Rong biển
    ctx.strokeStyle = "#1e9e6a"; ctx.lineWidth = 7; ctx.lineCap = "round";
    for (const s of seaweed) {
      ctx.beginPath(); ctx.moveTo(s.x, H);
      ctx.quadraticCurveTo(s.x + Math.sin(t + s.phase) * 18, H - s.h * 0.6, s.x + Math.sin(t * 1.2 + s.phase) * 26, H - s.h);
      ctx.stroke();
    }

    // Đáy cát
    ctx.fillStyle = "#d9b380";
    ctx.beginPath(); ctx.moveTo(0, H - 34);
    for (let x = 0; x <= W; x += 60) ctx.quadraticCurveTo(x + 30, H - 48, x + 60, H - 34);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#c9a06e";
    for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.ellipse(80 + i * 110, H - 12, 16, 5, 0, 0, Math.PI * 2); ctx.fill(); }

    // Bong bóng nền
    ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 1.5;
    for (const b of bubbles) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke(); }

    // Cá
    for (const f of fishes) drawFish(f);

    // Đạn bong bóng
    for (const b of bullets) {
      ctx.fillStyle = "rgba(180,235,255,0.9)";
      ctx.beginPath(); ctx.arc(b.x, b.y, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.beginPath(); ctx.arc(b.x - 2, b.y - 2, 2.5, 0, Math.PI * 2); ctx.fill();
    }

    // Hạt vỡ
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life * 2);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Popup điểm
    ctx.textAlign = "center"; ctx.font = "bold 20px Arial";
    for (const p of popups) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = "#ffe14d";
      ctx.fillText(p.text, p.x, p.y);
    }
    ctx.globalAlpha = 1;

    // Xạ thủ: bạch tuộc ở góc trái dưới
    drawShooter(t);
  }

  function drawFish(f) {
    const shakeX = f.shake > 0 ? Math.sin(f.shake * 40) * 4 : 0;
    const x = f.x + shakeX, y = f.y, s = f.size;
    const isTarget = f === target;

    // Nghĩa tiếng Việt phía trên cá đang nhắm
    if (isTarget) {
      ctx.font = "bold 15px Arial"; ctx.textAlign = "center";
      const label = f.vocab.meaning;
      const w = ctx.measureText(label).width + 18;
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      roundRect(x - w / 2, y - 62 * s, w, 24, 12); ctx.fill();
      ctx.fillStyle = "#ffe14d"; ctx.fillText(label, x, y - 45 * s);
    }

    // Thân cá (bơi sang trái: đầu hướng trái)
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = f.color;
    ctx.beginPath(); ctx.ellipse(0, 0, 34 * s, 20 * s, 0, 0, Math.PI * 2); ctx.fill();
    // Đuôi
    ctx.beginPath(); ctx.moveTo(28 * s, 0); ctx.lineTo(48 * s, -14 * s); ctx.lineTo(48 * s, 14 * s); ctx.closePath(); ctx.fill();
    // Vây
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.beginPath(); ctx.ellipse(0, -16 * s, 12 * s, 6 * s, -0.4, 0, Math.PI * 2); ctx.fill();
    // Mắt
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-20 * s, -5 * s, 6 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#222"; ctx.beginPath(); ctx.arc(-22 * s, -5 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Từ tiếng Anh dưới cá: chữ đã gõ = xanh lá, còn lại = trắng
    const word = f.vocab.word;
    ctx.font = "bold 19px Arial"; ctx.textAlign = "center";
    const totalW = ctx.measureText(word).width;
    let cx = x - totalW / 2;
    for (let i = 0; i < word.length; i++) {
      const ch = word[i];
      const cw = ctx.measureText(ch).width;
      ctx.fillStyle = i < f.typed ? "#7CFC00" : (isTarget ? "#ffffff" : "rgba(255,255,255,0.85)");
      // Nền mờ để chữ dễ đọc
      if (i === 0) {
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        roundRect(x - totalW / 2 - 6, y + 24 * s, totalW + 12, 26, 8); ctx.fill();
      }
      ctx.fillStyle = i < f.typed ? "#7CFC00" : "#ffffff";
      ctx.fillText(ch, cx + cw / 2, y + 44 * s);
      cx += cw;
    }
    // Vòng highlight quanh cá đang nhắm
    if (isTarget) {
      ctx.strokeStyle = "#ffe14d"; ctx.lineWidth = 2.5; ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.ellipse(x, y, 52 * s, 34 * s, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  function drawShooter(t) {
    const x = shooter.x, y = shooter.y;
    // Thân bạch tuộc
    ctx.fillStyle = "#b06fd6";
    ctx.beginPath(); ctx.arc(x, y - 8, 26, Math.PI, 0); ctx.fill();
    ctx.fillRect(x - 26, y - 8, 52, 12);
    // Xúc tu
    ctx.strokeStyle = "#b06fd6"; ctx.lineWidth = 7; ctx.lineCap = "round";
    for (let i = -2; i <= 2; i++) {
      const sway = Math.sin(t * 3 + i) * 5;
      ctx.beginPath(); ctx.moveTo(x + i * 10, y + 4);
      ctx.quadraticCurveTo(x + i * 12 + sway, y + 22, x + i * 14 + sway, y + 34);
      ctx.stroke();
    }
    // Mắt
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(x - 9, y - 14, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 9, y - 14, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#222";
    ctx.beginPath(); ctx.arc(x - 9, y - 14, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 9, y - 14, 3, 0, Math.PI * 2); ctx.fill();
    // Nòng súng hướng lên cá đang nhắm
    const ang = target ? Math.atan2(target.y - (y - 30), target.x - x) : -Math.PI / 2.4;
    ctx.save(); ctx.translate(x, y - 30); ctx.rotate(ang);
    ctx.fillStyle = "#5a3d7a"; ctx.fillRect(0, -5, 34, 10);
    ctx.fillStyle = "#ffe14d"; ctx.beginPath(); ctx.arc(34, 0, 6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  // ---------- Gõ phím ----------
  function handleChar(ch) {
    if (state !== STATE.PLAYING) return;
    ensureAudio();
    ch = ch.toLowerCase();

    // Chưa có mục tiêu: tìm cá có từ bắt đầu bằng ký tự vừa gõ (gần mép trái nhất).
    if (!target) {
      let best = null;
      for (const f of fishes) {
        if (f.vocab.word[0].toLowerCase() === ch && (!best || f.x < best.x)) best = f;
      }
      if (!best) { mistakes++; sfx.error(); updateHUD(); return; }
      target = best;
    }

    const word = target.vocab.word.toLowerCase();
    const expected = word[target.typed];
    if (expected === ch) {
      target.typed++;
      correctChars++;
      sfx.shoot();
      bullets.push({ x: shooter.x + 30, y: shooter.y - 30, tx: target.x, ty: target.y, speed: 700 });
      if (target.typed >= word.length) catchFish(target);
    } else {
      mistakes++;
      target.shake = 1;
      sfx.error();
    }
    updateHUD();
  }

  function catchFish(f) {
    const idx = fishes.indexOf(f);
    if (idx >= 0) fishes.splice(idx, 1);
    combo++; bestCombo = Math.max(bestCombo, combo);
    const mult = Math.min(combo, 5); // combo tối đa x5
    const pts = CONFIG.BASE_SCORE * mult;
    score += pts;
    catches++; catchesInLevel++;

    // Vỡ hạt + popup điểm
    for (let i = 0; i < 22; i++) {
      const a = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 160;
      particles.push({ x: f.x, y: f.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: 0.7 + Math.random() * 0.4, color: f.color, size: 2 + Math.random() * 4 });
    }
    popups.push({ x: f.x, y: f.y - 30, text: "+" + pts + (mult > 1 ? "  x" + mult : ""), life: 1 });
    sfx.pop();
    target = null;

    // Lên level
    if (catchesInLevel >= CONFIG.CATCHES_PER_LEVEL) {
      catchesInLevel = 0; level++;
      popups.push({ x: W / 2, y: H / 2 - 40, text: "LEVEL " + level + "!", life: 1.5 });
      sfx.levelUp();
    }
    updateHUD();
  }

  // ---------- HUD ----------
  function wpm() {
    const mins = elapsedMs / 60000;
    return mins > 0.01 ? Math.round((correctChars / 5) / mins) : 0;
  }
  function accuracy() {
    const total = correctChars + mistakes;
    return total ? Math.round((correctChars / total) * 100) : 100;
  }
  function updateHUD() {
    elScore.textContent = score;
    elLevel.textContent = level;
    elHearts.textContent = "❤️".repeat(Math.max(0, hearts)) + "🤍".repeat(Math.max(0, CONFIG.START_HEARTS - hearts));
    elCombo.textContent = combo > 1 ? "🔥 x" + Math.min(combo, 5) + " (" + combo + ")" : "—";
    elWpm.textContent = wpm();
    elAcc.textContent = accuracy() + "%";
    elProgress.style.width = Math.round((catchesInLevel / CONFIG.CATCHES_PER_LEVEL) * 100) + "%";
    // Từ mục tiêu hiện tại (to, rõ trên mobile)
    elTarget.textContent = target
      ? target.vocab.word + "  —  " + target.vocab.meaning
      : "Gõ chữ cái đầu tiên của một từ để nhắm bắn…";
  }

  // ---------- Màn hình ----------
  function show(el) { el.classList.remove("hidden"); }
  function hide(el) { el.classList.add("hidden"); }

  function startGame() {
    ensureAudio();
    const levelSel = $("select-level").value;
    const topicSel = $("select-topic").value;
    wordPool = shuffle(getWordPool(levelSel, topicSel));
    poolIndex = 0;
    fishes = []; bullets = []; particles = []; popups = []; missedWords = [];
    score = 0; level = 1; hearts = CONFIG.START_HEARTS; combo = 0; bestCombo = 0;
    catches = 0; catchesInLevel = 0; correctChars = 0; mistakes = 0;
    target = null; spawnTimer = 500; startTime = Date.now(); elapsedMs = 0;
    hide(elStart); hide(elOver); hide(elPause);
    state = STATE.PLAYING;
    updateHUD();
    elHiddenInput.focus();
  }

  function gameOver() {
    state = STATE.OVER;
    sfx.gameOver();
    const best = Math.max(score, Number(localStorage.getItem("vocabShooterBest") || 0));
    localStorage.setItem("vocabShooterBest", String(best));

    $("final-score").textContent = score;
    $("final-best").textContent = best;
    $("final-wpm").textContent = wpm();
    $("final-accuracy").textContent = accuracy() + "%";
    $("final-level").textContent = level;
    $("final-combo").textContent = bestCombo;

    // Danh sách từ bị thoát để ôn lại
    const list = $("missed-list");
    const uniq = [];
    const seen = new Set();
    for (const v of missedWords) {
      if (!seen.has(v.word)) { seen.add(v.word); uniq.push(v); }
    }
    if (uniq.length === 0) {
      list.innerHTML = "<li>Không có từ nào bị thoát. Xuất sắc! 🎉</li>";
    } else {
      list.innerHTML = uniq.map(v =>
        "<li><b>" + escapeHtml(v.word) + "</b> — " + escapeHtml(v.meaning) +
        "<br><i>" + escapeHtml(v.example) + "</i></li>"
      ).join("");
    }
    show(elOver);
    elHiddenInput.blur();
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function togglePause() {
    if (state === STATE.PLAYING) { state = STATE.PAUSED; show(elPause); }
    else if (state === STATE.PAUSED) { state = STATE.PLAYING; hide(elPause); elHiddenInput.focus(); }
  }

  // ---------- Sự kiện ----------
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" || e.key === "p" || e.key === "P") {
      if (state === STATE.PLAYING || state === STATE.PAUSED) { togglePause(); e.preventDefault(); }
      return;
    }
    if (e.key === "m" || e.key === "M") { toggleMute(); return; }
    if (e.key === "Enter" && (state === STATE.MENU || state === STATE.OVER)) { startGame(); return; }
    if (state !== STATE.PLAYING) return;
    if (e.key.length === 1) { handleChar(e.key); e.preventDefault(); }
  });

  // Mobile: chạm vào game để mở bàn phím ảo (qua input ẩn).
  canvas.addEventListener("pointerdown", function () { elHiddenInput.focus(); });
  elHiddenInput.addEventListener("input", function () {
    const v = elHiddenInput.value;
    if (v) { handleChar(v[v.length - 1]); elHiddenInput.value = ""; }
  });

  $("btn-start").addEventListener("click", startGame);
  $("btn-again").addEventListener("click", startGame);
  $("btn-resume").addEventListener("click", togglePause);
  $("btn-restart").addEventListener("click", startGame);
  $("btn-pause").addEventListener("click", togglePause);
  $("btn-mute").addEventListener("click", toggleMute);
  $("btn-mute-start").addEventListener("click", toggleMute);

  function toggleMute() {
    muted = !muted;
    const label = muted ? "🔇 Tắt tiếng" : "🔊 Bật tiếng";
    $("btn-mute").textContent = label;
    $("btn-mute-start").textContent = label;
  }

  // ---------- Khởi tạo nền ----------
  for (let i = 0; i < 5; i++) seaweed.push({ x: 90 + i * 190 + Math.random() * 60, h: 50 + Math.random() * 60, phase: Math.random() * 6 });
  for (let i = 0; i < 18; i++) bubbles.push({ x: Math.random() * W, y: Math.random() * H, r: 2 + Math.random() * 5, speed: 12 + Math.random() * 25, phase: Math.random() * 6 });

  // Best score hiển thị ở màn hình bắt đầu
  $("best-score-start").textContent = localStorage.getItem("vocabShooterBest") || "0";

  updateHUD();
  requestAnimationFrame(loop);
})();

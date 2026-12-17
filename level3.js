(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  const ROSE = { x: 550, y: 390, r: 312 };

  const spectrum = [
    { name: "Ruby", color: "#ff3b6b", offset: -0.42 },
    { name: "Gold", color: "#ffd166", offset: 0 },
    { name: "Sapphire", color: "#00f5d4", offset: 0.42 },
    { name: "Violet", color: "#9b7cff", offset: 0.84 },
  ];

  const locksCountEl = document.getElementById("locksCount");
  const objectiveTextEl = document.getElementById("objectiveText");
  const stabilityBar = document.getElementById("stabilityBar");
  const timerText = document.getElementById("timerText");
  const sentry1Bar = document.getElementById("sentry1Bar");
  const sentry2Bar = document.getElementById("sentry2Bar");
  const winOverlay = document.getElementById("winOverlay");
  const loseOverlay = document.getElementById("loseOverlay");
  const loseTitle = document.getElementById("loseTitle");
  const loseText = document.getElementById("loseText");

  let keys = {};
  let mouse = { x: 550, y: 390 };
  let hoveredShard = null;
  let draggedShard = null;
  let dragOffset = { x: 0, y: 0 };
  let gameState = "playing";
  let time = 0;
  let stability = 100;
  let countdown = 90;
  let player, source, shards, locks, sentries, axes, beams, particles, soundWaves;

  function initLevel() {
    gameState = "playing";
    stability = 100;
    countdown = 90;
    time = 0;
    winOverlay.classList.add("hidden");
    loseOverlay.classList.add("hidden");
    beams = [];
    particles = [];
    soundWaves = [];
    player = { x: 550, y: 390, vx: 0, vy: 0, r: 20, angle: Math.PI / 2, dispersing: false };
    source = { x: 550, y: 108, r: 20, angle: Math.PI / 2 };
    shards = [
      { x: 340, y: 330, r: 24, len: 72, angle: -0.9, unstable: true, auto: 0.32, id: 1 },
      { x: 760, y: 330, r: 24, len: 72, angle: 0.9, unstable: false, auto: -0.24, id: 2 },
      { x: 420, y: 510, r: 24, len: 72, angle: 0.15, unstable: false, auto: 0.18, id: 3 },
      { x: 680, y: 510, r: 24, len: 72, angle: -0.15, unstable: true, auto: -0.28, id: 4 },
      { x: 550, y: 250, r: 24, len: 72, angle: 0.0, unstable: true, auto: 0.22, id: 5 },
      { x: 550, y: 610, r: 24, len: 72, angle: 0.0, unstable: false, auto: -0.16, id: 6 },
    ];
    locks = [
      { x: 300, y: 210, r: 27, element: "IGNIS", color: "#ff3b6b", name: "Ruby", activated: false, mismatch: false },
      { x: 800, y: 210, r: 27, element: "SOLARIS", color: "#ffd166", name: "Gold", activated: false, mismatch: false },
      { x: 300, y: 570, r: 27, element: "GLACIA", color: "#00f5d4", name: "Sapphire", activated: false, mismatch: false },
      { x: 800, y: 570, r: 27, element: "AETHER", color: "#9b7cff", name: "Violet", activated: false, mismatch: false },
    ];
    sentries = [
      { id: 1, x: 330, y: 420, r: 18, path: "horizontal", min: 300, max: 800, pos: 330, speed: 75, dir: 1, awareness: 0, hearingRadius: 205 },
      { id: 2, x: 770, y: 490, r: 18, path: "horizontal", min: 300, max: 800, pos: 770, speed: 90, dir: -1, awareness: 0, hearingRadius: 205 },
    ];
    axes = [
      { angle: 0.0, speed: 0.15, radius: 270 },
      { angle: Math.PI / 3, speed: -0.12, radius: 270 },
      { angle: Math.PI * 2 / 3, speed: 0.10, radius: 270 },
    ];
    updateHUD();
  }

  function getCanvasPos(evt) {
    const rect = canvas.getBoundingClientRect();
    return { x: (evt.clientX - rect.left) * W / rect.width, y: (evt.clientY - rect.top) * H / rect.height };
  }

  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
    keys[e.code] = true;
    if (e.code === "Space" && !e.repeat && gameState === "playing") {
      player.dispersing = !player.dispersing;
      emitSound(player.x, player.y, player.dispersing ? 220 : 110, player.dispersing ? 24 : 8);
      spawnBurst(player.x, player.y, player.dispersing ? "#00f5d4" : "#ffffff", 12);
    }
    if (e.code === "KeyR") initLevel();
  });
  window.addEventListener("keyup", (e) => { keys[e.code] = false; });

  canvas.addEventListener("mousemove", (e) => {
    mouse = getCanvasPos(e);
    if (draggedShard && gameState === "playing") {
      const dx = mouse.x + dragOffset.x - ROSE.x;
      const dy = mouse.y + dragOffset.y - ROSE.y;
      const d = Math.hypot(dx, dy);
      const maxR = ROSE.r - draggedShard.r - 10;
      if (d > maxR) {
        draggedShard.x = ROSE.x + dx / d * maxR;
        draggedShard.y = ROSE.y + dy / d * maxR;
      } else {
        draggedShard.x = mouse.x + dragOffset.x;
        draggedShard.y = mouse.y + dragOffset.y;
      }
    }
    hoveredShard = shards.find((s) => Math.hypot(mouse.x - s.x, mouse.y - s.y) <= s.r + 10) || null;
  });

  canvas.addEventListener("mousedown", (e) => {
    if (gameState !== "playing") return;
    const pos = getCanvasPos(e);
    const shard = shards.find((s) => Math.hypot(pos.x - s.x, pos.y - s.y) <= s.r + 10);
    if (!shard) return;
    if (e.button === 0) {
      draggedShard = shard;
      dragOffset = { x: shard.x - pos.x, y: shard.y - pos.y };
    } else {
      shard.angle -= Math.PI / 8;
      spawnBurst(shard.x, shard.y, "#ffd166", 8);
    }
  });
  window.addEventListener("mouseup", (e) => {
    if (draggedShard && e.button === 0 && gameState === "playing") {
      const pos = getCanvasPos(e);
      if (Math.hypot(pos.x - draggedShard.x - dragOffset.x, pos.y - draggedShard.y - dragOffset.y) < 4) {
        draggedShard.angle += Math.PI / 8;
      }
    }
    draggedShard = null;
  });
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  canvas.addEventListener("wheel", (e) => {
    if (gameState !== "playing" || !hoveredShard) return;
    e.preventDefault();
    hoveredShard.angle += (e.deltaY > 0 ? 1 : -1) * Math.PI / 24;
  }, { passive: false });

  document.getElementById("restartBtn").addEventListener("click", initLevel);
  document.getElementById("playAgainBtn").addEventListener("click", initLevel);
  document.getElementById("retryBtn").addEventListener("click", initLevel);

  function updatePlayer(dt) {
    let ax = 0, ay = 0;
    if (keys.KeyW || keys.ArrowUp) ay -= 1;
    if (keys.KeyS || keys.ArrowDown) ay += 1;
    if (keys.KeyA || keys.ArrowLeft) ax -= 1;
    if (keys.KeyD || keys.ArrowRight) ax += 1;
    if (ax || ay) {
      const len = Math.hypot(ax, ay);
      ax /= len; ay /= len;
    }
    player.vx += (ax * 265 - player.vx) * Math.min(1, dt * 12);
    player.vy += (ay * 265 - player.vy) * Math.min(1, dt * 12);
    player.x += player.vx * dt;
    player.y += player.vy * dt;
    const dx = player.x - ROSE.x, dy = player.y - ROSE.y;
    const d = Math.hypot(dx, dy), maxR = ROSE.r - player.r - 6;
    if (d > maxR) { player.x = ROSE.x + dx / d * maxR; player.y = ROSE.y + dy / d * maxR; }
    for (const obs of [source, ...shards, ...locks, ...sentries]) {
      const ox = player.x - obs.x, oy = player.y - obs.y;
      const od = Math.hypot(ox, oy), minD = player.r + obs.r;
      if (od < minD && od > 0) { player.x = obs.x + ox / od * minD; player.y = obs.y + oy / od * minD; }
    }
    player.angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
  }

  function updateEnvironment(dt) {
    countdown -= dt;
    stability -= dt * (0.75 + (locks.filter(l => l.activated).length > 0 ? 0 : 0.15));
    for (const s of shards) {
      if (s.auto) s.angle += s.auto * dt;
    }
    for (const a of axes) {
      a.angle += a.speed * dt;
    }
    if (countdown <= 0) lose("Time Expired", "The countdown reached zero before all four locks resonated.");
    if (stability <= 0) lose("Symmetry Collapsed", "The symmetry stability meter reached zero.");
  }

  function updateSentries(dt) {
    for (const s of sentries) {
      s.pos += s.speed * s.dir * dt;
      if (s.pos >= s.max) { s.pos = s.max; s.dir = -1; }
      if (s.pos <= s.min) { s.pos = s.min; s.dir = 1; }
      s.x = s.pos;
      s.awareness = Math.max(0, s.awareness - 9 * dt);
      if (s.awareness >= 100) lose("Sentry Detected Sound", "Excessive spectral noise awakened a sound-sensitive sentry.");
    }
  }

  function emitSound(x, y, maxR, strength) {
    soundWaves.push({ x, y, r: 10, maxR, strength, hit: new Set() });
  }

  function updateSound(dt) {
    for (let i = soundWaves.length - 1; i >= 0; i--) {
      const sw = soundWaves[i];
      sw.r += 260 * dt;
      for (const s of sentries) {
        if (!sw.hit.has(s.id)) {
          const dist = Math.hypot(s.x - sw.x, s.y - sw.y);
          if (dist <= sw.r) {
            sw.hit.add(s.id);
            s.awareness = Math.min(100, s.awareness + sw.strength * Math.max(0.25, 1 - dist / (s.hearingRadius + 100)));
          }
        }
      }
      if (sw.r >= sw.maxR) soundWaves.splice(i, 1);
    }
  }

  function rayCircle(ox, oy, dx, dy, cx, cy, r) {
    const fx = ox - cx, fy = oy - cy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r * r;
    let disc = b * b - 4 * c;
    if (disc < 0) return null;
    disc = Math.sqrt(disc);
    const t1 = (-b - disc) / 2, t2 = (-b + disc) / 2;
    if (t1 > 2) return t1;
    if (t2 > 2) return t2;
    return null;
  }

  function raySegment(ox, oy, dx, dy, x1, y1, x2, y2) {
    const vx = x2 - x1, vy = y2 - y1;
    const den = dx * vy - dy * vx;
    if (Math.abs(den) < 1e-6) return null;
    const t = ((x1 - ox) * vy - (y1 - oy) * vx) / den;
    const u = ((x1 - ox) * dy - (y1 - oy) * dx) / den;
    return t > 2 && u >= 0 && u <= 1 ? t : null;
  }

  function rayRose(ox, oy, dx, dy) {
    const fx = ox - ROSE.x, fy = oy - ROSE.y;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - ROSE.r * ROSE.r;
    const disc = b * b - 4 * c;
    if (disc < 0) return 700;
    const t = (-b + Math.sqrt(disc)) / 2;
    return t > 2 ? t : 700;
  }

  function traceRay(ox, oy, angle, color, depth, isWhite) {
    if (depth > 10) return;
    const dx = Math.cos(angle), dy = Math.sin(angle);
    let closest = rayRose(ox, oy, dx, dy), type = "wall", obj = null;
    if (isWhite) {
      const tp = rayCircle(ox, oy, dx, dy, player.x, player.y, player.r);
      if (tp !== null && tp < closest) { closest = tp; type = "player"; obj = player; }
    }
    for (const s of shards) {
      const hx = Math.cos(s.angle) * s.len / 2, hy = Math.sin(s.angle) * s.len / 2;
      const ts = raySegment(ox, oy, dx, dy, s.x - hx, s.y - hy, s.x + hx, s.y + hy);
      if (ts !== null && ts < closest) { closest = ts; type = "shard"; obj = s; }
    }
    for (const lk of locks) {
      const tl = rayCircle(ox, oy, dx, dy, lk.x, lk.y, lk.r);
      if (tl !== null && tl < closest) { closest = tl; type = "lock"; obj = lk; }
    }
    const ex = ox + dx * closest, ey = oy + dy * closest;
    beams.push({ x1: ox, y1: oy, x2: ex, y2: ey, color, isWhite });
    if (type === "player" && player.dispersing) {
      for (const spec of spectrum) traceRay(player.x, player.y, player.angle + spec.offset, spec.color, depth + 1, false);
    } else if (type === "shard") {
      const nx = -Math.sin(obj.angle), ny = Math.cos(obj.angle);
      const dot = dx * nx + dy * ny;
      let rx = dx - 2 * dot * nx, ry = dy - 2 * dot * ny;
      if (obj.unstable) {
        const perturb = Math.sin(time * 2.7 + obj.id) * 0.22;
        const ra = Math.atan2(ry, rx) + perturb;
        rx = Math.cos(ra); ry = Math.sin(ra);
      }
      traceRay(ex, ey, Math.atan2(ry, rx), color, depth + 1, isWhite);
    } else if (type === "lock" && !isWhite) {
      if (obj.name === "Violet") {
        if (color === "#9b7cff") obj.activated = true;
        else obj.mismatch = true;
      } else if (color === obj.color) {
        obj.activated = true;
      } else {
        obj.mismatch = true;
      }
    }
  }

  function updateBeams() {
    beams = [];
    for (const lk of locks) { lk.activated = false; lk.mismatch = false; }
    traceRay(source.x, source.y, source.angle, "#ffffff", 0, true);
    const count = locks.filter(l => l.activated).length;
    if (count === locks.length && gameState === "playing") {
      gameState = "won";
      winOverlay.classList.remove("hidden");
      stability = Math.max(stability, 0);
    } else if (count < locks.length) {
      stability -= locks.filter(l => l.mismatch).length * 0.18;
    }
  }

  function updateHUD() {
    const count = locks.filter(l => l.activated).length;
    locksCountEl.textContent = `${count} / ${locks.length}`;
    stability = Math.max(0, Math.min(100, stability));
    stabilityBar.style.width = `${stability}%`;
    stabilityBar.style.background = stability > 50
      ? "linear-gradient(90deg, #ffd166, #00f5d4)"
      : stability > 25 ? "linear-gradient(90deg, #ff7b54, #ffd166)" : "#ff3b6b";
    const seconds = Math.max(0, Math.ceil(countdown));
    timerText.textContent = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
    sentry1Bar.style.width = `${Math.round(sentries[0].awareness)}%`;
    sentry2Bar.style.width = `${Math.round(sentries[1].awareness)}%`;
    objectiveTextEl.textContent = count === locks.length ? "All locks activated! Symmetry restored!" : `Adapt the axes and activate 4 locks (${count}/4)`;
  }

  function lose(title, text) {
    if (gameState !== "playing") return;
    gameState = "lost";
    loseTitle.textContent = title;
    loseText.textContent = text;
    loseOverlay.classList.remove("hidden");
  }

  function spawnBurst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 90;
      particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.4 + Math.random() * 0.35, maxLife: 0.75, color });
    }
  }
  function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  function drawRoseWindow() {
    ctx.save();
    ctx.translate(ROSE.x, ROSE.y);
    const grad = ctx.createRadialGradient(0, 0, 20, 0, 0, ROSE.r);
    grad.addColorStop(0, "rgba(48, 28, 104, 0.62)");
    grad.addColorStop(0.6, "rgba(20, 16, 52, 0.72)");
    grad.addColorStop(1, "rgba(8, 6, 22, 0.96)");
    ctx.beginPath(); ctx.arc(0, 0, ROSE.r, 0, Math.PI * 2); ctx.fillStyle = grad; ctx.fill();
    const colors = ["rgba(255,59,107,.08)", "rgba(255,209,102,.08)", "rgba(0,245,212,.08)", "rgba(155,124,255,.09)"];
    for (let i = 0; i < 20; i++) {
      const a1 = i / 20 * Math.PI * 2 + Math.sin(time * 0.55 + i) * 0.018;
      const a2 = (i + 1) / 20 * Math.PI * 2 + Math.sin(time * 0.55 + i) * 0.018;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, ROSE.r - 4, a1, a2); ctx.closePath();
      ctx.fillStyle = colors[i % 4]; ctx.fill();
      ctx.strokeStyle = "rgba(160,185,255,.11)"; ctx.lineWidth = 1.2; ctx.stroke();
    }
    for (const r of [75, 150, 225, ROSE.r]) {
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.strokeStyle = r === ROSE.r ? "rgba(180,210,255,.48)" : "rgba(160,185,255,.16)";
      ctx.lineWidth = r === ROSE.r ? 3 : 1.2; ctx.stroke();
    }
    ctx.restore();
  }

  function drawAxes() {
    ctx.save();
    ctx.translate(ROSE.x, ROSE.y);
    for (const axis of axes) {
      ctx.save();
      ctx.rotate(axis.angle);
      ctx.setLineDash([8, 8]);
      ctx.beginPath(); ctx.moveTo(-axis.radius, 0); ctx.lineTo(axis.radius, 0);
      ctx.strokeStyle = "rgba(255,209,102,.35)"; ctx.lineWidth = 1.5;
      ctx.shadowColor = "#ffd166"; ctx.shadowBlur = 8; ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawBeams() {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const b of beams) {
      ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2);
      ctx.strokeStyle = b.color; ctx.globalAlpha = b.isWhite ? 0.4 : 0.32; ctx.lineWidth = b.isWhite ? 11 : 9; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2);
      ctx.strokeStyle = b.isWhite ? "#ffffff" : b.color; ctx.globalAlpha = 0.92; ctx.lineWidth = b.isWhite ? 3.5 : 3; ctx.stroke();
    }
    ctx.restore();
  }

  function drawSource() {
    ctx.save(); ctx.translate(source.x, source.y);
    const pulse = 1 + Math.sin(time * 4) * 0.08;
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, source.r * 1.8);
    g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(.5, "rgba(200,230,255,.35)"); g.addColorStop(1, "rgba(200,230,255,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, source.r * 1.8 * pulse, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, source.r, 0, Math.PI * 2); ctx.fillStyle = "#e8f4ff"; ctx.fill();
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore();
  }

  function drawShards() {
    for (const s of shards) {
      ctx.save(); ctx.translate(s.x, s.y);
      ctx.beginPath(); ctx.arc(0, 0, s.r, 0, Math.PI * 2);
      ctx.strokeStyle = hoveredShard === s || draggedShard === s ? "rgba(255,209,102,.85)" : s.unstable ? "rgba(255,123,84,.55)" : "rgba(150,180,255,.28)";
      ctx.lineWidth = 2; ctx.setLineDash(s.unstable ? [3, 4] : [5, 5]); ctx.stroke(); ctx.setLineDash([]);
      ctx.rotate(s.angle);
      ctx.shadowColor = s.unstable ? "#ff7b54" : "#80d8ff"; ctx.shadowBlur = s.unstable ? 16 : 9;
      ctx.fillStyle = s.unstable ? "rgba(255,123,84,.72)" : "rgba(200,240,255,.72)";
      ctx.fillRect(-s.len / 2, -4, s.len, 8); ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.strokeRect(-s.len / 2, -4, s.len, 8);
      ctx.restore();
    }
  }

  function drawLocks() {
    for (const lk of locks) {
      ctx.save(); ctx.translate(lk.x, lk.y);
      if (lk.activated) { ctx.shadowColor = lk.color; ctx.shadowBlur = 24; }
      ctx.beginPath(); ctx.arc(0, 0, lk.r, 0, Math.PI * 2);
      ctx.fillStyle = lk.activated ? lk.color : "rgba(18,16,40,.92)"; ctx.globalAlpha = lk.activated ? .42 : 1; ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = lk.mismatch ? "#ff5555" : lk.color; ctx.lineWidth = lk.activated ? 4 : 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fillStyle = lk.activated ? "#fff" : lk.color; ctx.fill();
      ctx.fillStyle = "#eef2ff"; ctx.font = "700 10px Segoe UI, sans-serif"; ctx.textAlign = "center"; ctx.fillText(lk.element, 0, lk.r + 14); ctx.restore();
    }
  }

  function drawSentries() {
    for (const s of sentries) {
      ctx.save(); ctx.translate(s.x, s.y);
      ctx.beginPath(); ctx.arc(0, 0, s.hearingRadius, 0, Math.PI * 2);
      ctx.strokeStyle = s.awareness > 60 ? "rgba(255,59,107,.28)" : "rgba(130,150,255,.13)";
      ctx.setLineDash([6, 6]); ctx.stroke(); ctx.setLineDash([]);
      const c = s.awareness > 60 ? "#ff3b6b" : s.awareness > 25 ? "#ffd166" : "#8b9cff";
      ctx.shadowColor = c; ctx.shadowBlur = s.awareness > 25 ? 18 : 8;
      ctx.beginPath(); ctx.arc(0, 0, s.r, 0, Math.PI * 2); ctx.fillStyle = "#161433"; ctx.fill();
      ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.arc(s.dir * 5, 0, 5, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill();
      ctx.shadowBlur = 0; ctx.fillStyle = "#eef2ff"; ctx.font = "700 10px Segoe UI, sans-serif"; ctx.textAlign = "center";
      ctx.fillText(`SENTRY ${s.id} (${Math.round(s.awareness)}%)`, 0, -28); ctx.restore();
    }
  }

  function drawPlayer() {
    ctx.save(); ctx.translate(player.x, player.y); ctx.rotate(player.angle);
    ctx.beginPath(); ctx.moveTo(player.r, 0); ctx.lineTo(-player.r * .75, -player.r * .8); ctx.lineTo(-player.r * .75, player.r * .8); ctx.closePath();
    ctx.fillStyle = player.dispersing ? "rgba(0,245,212,.28)" : "rgba(180,200,255,.18)"; ctx.fill();
    ctx.strokeStyle = player.dispersing ? "#00f5d4" : "#e0e8ff"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.restore();
  }

  function drawSound() {
    for (const sw of soundWaves) {
      ctx.save(); ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(0,245,212,${Math.max(0, 1 - sw.r / sw.maxR) * .55})`; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore();
    }
  }

  function render() {
    ctx.clearRect(0, 0, W, H);
    drawRoseWindow();
    drawAxes();
    drawSound();
    drawBeams();
    drawSource();
    drawShards();
    drawLocks();
    drawSentries();
    drawPlayer();
    for (const p of particles) {
      ctx.save(); ctx.globalAlpha = Math.max(0, p.life / p.maxLife); ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(.05, (now - last) / 1000);
    last = now; time += dt;
    if (gameState === "playing") {
      updatePlayer(dt);
      updateEnvironment(dt);
      updateSentries(dt);
      updateSound(dt);
      updateBeams();
      updateHUD();
    }
    updateParticles(dt);
    render();
    requestAnimationFrame(loop);
  }

  initLevel();
  requestAnimationFrame(loop);
})();

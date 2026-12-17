(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  const ROSE = { x: 550, y: 390, r: 315 };

  const colors = [
    { name: "Ruby", value: "#ff3b6b", offset: -0.50 },
    { name: "Gold", value: "#ffd166", offset: -0.30 },
    { name: "Sapphire", value: "#00f5d4", offset: -0.10 },
    { name: "Violet", value: "#9b7cff", offset: 0.10 },
    { name: "Emerald", value: "#55ed8a", offset: 0.30 },
    { name: "White", value: "#ffffff", offset: 0.50 },
  ];

  const els = {
    objective: document.getElementById("objectiveText"),
    stability: document.getElementById("stabilityBar5"),
    timer: document.getElementById("timerText"),
    indicators: document.getElementById("lockIndicators"),
    win: document.getElementById("winOverlay"),
    lose: document.getElementById("loseOverlay"),
    loseTitle: document.getElementById("loseTitle"),
    loseText: document.getElementById("loseText"),
  };

  let keys = {};
  let mouse = { x: 550, y: 390 };
  let hovered = null;
  let dragged = null;
  let dragOffset = { x: 0, y: 0 };
  let time = 0;
  let stability = 100;
  let countdown = 150;
  let state = "playing";
  let victoryTime = 0;
  let player, source, core, shards, nodes, filters, splitters, redirectors, locks, sentries, axes, channels, beams, particles, soundWaves, sequenceIndex;

  function initLevel() {
    state = "playing";
    stability = 100;
    countdown = 150;
    sequenceIndex = 0;
    time = 0;
    victoryTime = 0;
    beams = [];
    particles = [];
    soundWaves = [];
    els.win.classList.add("hidden");
    els.lose.classList.add("hidden");

    player = { x: 550, y: 390, vx: 0, vy: 0, r: 20, angle: -Math.PI / 2, dispersing: false };
    source = { x: 550, y: 90, r: 21, angle: Math.PI / 2 };
    core = { x: 550, y: 390, r: 52, angle: 0 };

    shards = [
      { x: 300, y: 280, r: 22, len: 76, angle: -0.75, auto: 0.14, precise: true, id: 1, orbit: 180, orbitAngle: 3.8, orbitSpeed: 0.07 },
      { x: 800, y: 280, r: 22, len: 76, angle: 0.75, auto: -0.12, precise: false, id: 2, orbit: 180, orbitAngle: 5.6, orbitSpeed: -0.06 },
      { x: 300, y: 500, r: 22, len: 76, angle: 0.75, auto: 0.11, precise: true, id: 3, orbit: 150, orbitAngle: 2.6, orbitSpeed: 0.09 },
      { x: 800, y: 500, r: 22, len: 76, angle: -0.75, auto: -0.15, precise: false, id: 4, orbit: 150, orbitAngle: 0.5, orbitSpeed: -0.08 },
      { x: 550, y: 210, r: 22, len: 76, angle: 0.05, auto: 0.10, precise: false, id: 5, orbit: 170, orbitAngle: 4.7, orbitSpeed: 0.06 },
      { x: 550, y: 570, r: 22, len: 76, angle: -0.05, auto: -0.13, precise: true, id: 6, orbit: 170, orbitAngle: 1.6, orbitSpeed: -0.05 },
      { x: 390, y: 390, r: 22, len: 76, angle: 0.55, auto: 0.18, precise: false, id: 7, orbit: 110, orbitAngle: 3.1, orbitSpeed: 0.12 },
      { x: 710, y: 390, r: 22, len: 76, angle: -0.55, auto: -0.16, precise: true, id: 8, orbit: 110, orbitAngle: 0.0, orbitSpeed: -0.11 },
      { x: 430, y: 620, r: 22, len: 76, angle: 1.30, auto: 0.08, precise: false, id: 9, orbit: 190, orbitAngle: 1.9, orbitSpeed: 0.05 },
      { x: 670, y: 620, r: 22, len: 76, angle: -1.30, auto: -0.09, precise: false, id: 10, orbit: 190, orbitAngle: 5.0, orbitSpeed: -0.05 },
    ];

    nodes = [
      { x: 440, y: 300, r: 28, angle: 0.20, speed: 0.08, id: 1 },
      { x: 660, y: 300, r: 28, angle: 2.10, speed: -0.07, id: 2 },
      { x: 440, y: 480, r: 28, angle: -1.20, speed: 0.06, id: 3 },
      { x: 660, y: 480, r: 28, angle: 1.10, speed: -0.06, id: 4 },
      { x: 550, y: 680, r: 28, angle: 0.90, speed: 0.05, id: 5 },
    ];

    filters = [
      { x: 340, y: 390, r: 21, index: 0, angle: 0 },
      { x: 760, y: 390, r: 21, index: 3, angle: 0 },
      { x: 550, y: 540, r: 21, index: 4, angle: 0 },
    ];

    splitters = [
      { x: 550, y: 250, r: 24, angle: 0, spread: 0.48 },
      { x: 550, y: 530, r: 24, angle: Math.PI / 2, spread: 0.42 },
    ];

    redirectors = [
      { x: 380, y: 560, r: 20, angle: -0.65 },
      { x: 720, y: 560, r: 20, angle: 0.65 },
    ];

    locks = [
      { x: 210, y: 210, r: 27, name: "Ruby", color: "#ff3b6b", activated: false },
      { x: 890, y: 210, r: 27, name: "Gold", color: "#ffd166", activated: false },
      { x: 210, y: 590, r: 27, name: "Sapphire", color: "#00f5d4", activated: false },
      { x: 890, y: 590, r: 27, name: "Violet", color: "#9b7cff", activated: false },
      { x: 270, y: 690, r: 27, name: "Emerald", color: "#55ed8a", activated: false },
      { x: 830, y: 690, r: 27, name: "White", color: "#ffffff", activated: false },
    ];

    sentries = [
      { id: 1, x: 250, y: 350, r: 18, minX: 210, maxX: 890, speed: 82, dir: 1, awareness: 0, hearingRadius: 220 },
      { id: 2, x: 850, y: 500, r: 18, minX: 210, maxX: 890, speed: 96, dir: -1, awareness: 0, hearingRadius: 220 },
      { id: 3, x: 550, y: 150, r: 18, minX: 430, maxX: 670, speed: 70, dir: 1, awareness: 0, hearingRadius: 200 },
    ];

    axes = [
      { angle: 0.15, speed: 0.18, radius: 295, reverseTimer: 10 },
      { angle: 2.10, speed: -0.14, radius: 295, reverseTimer: 8 },
      { angle: 4.05, speed: 0.11, radius: 295, reverseTimer: 12 },
    ];

    channels = [
      { x: 550, y: 390, r: 125, phase: 0, active: true },
      { x: 330, y: 520, r: 54, phase: 1.8, active: true },
      { x: 770, y: 520, r: 54, phase: 3.2, active: true },
    ];

    els.indicators.innerHTML = "";
    for (const lk of locks) {
      const dot = document.createElement("span");
      dot.className = "level5-lock-indicator";
      dot.style.color = lk.color;
      dot.title = lk.name;
      els.indicators.appendChild(dot);
    }
    updateHUD();
  }

  function getCanvasPos(evt) {
    const rect = canvas.getBoundingClientRect();
    return { x: (evt.clientX - rect.left) * W / rect.width, y: (evt.clientY - rect.top) * H / rect.height };
  }

  window.addEventListener("keydown", e => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
    keys[e.code] = true;
    if (e.code === "Space" && !e.repeat && state === "playing") {
      player.dispersing = !player.dispersing;
      emitSound(player.x, player.y, player.dispersing ? 260 : 125, player.dispersing ? 24 : 8);
      spawnBurst(player.x, player.y, player.dispersing ? "#9b7cff" : "#ffffff", 14);
    }
    if (e.code === "KeyR") initLevel();
  });
  window.addEventListener("keyup", e => { keys[e.code] = false; });

  canvas.addEventListener("mousemove", e => {
    mouse = getCanvasPos(e);
    if (dragged && state === "playing") {
      const dx = mouse.x + dragOffset.x - ROSE.x;
      const dy = mouse.y + dragOffset.y - ROSE.y;
      const d = Math.hypot(dx, dy);
      const maxR = ROSE.r - dragged.r - 10;
      if (d > maxR) {
        dragged.x = ROSE.x + dx / d * maxR;
        dragged.y = ROSE.y + dy / d * maxR;
      } else {
        dragged.x = mouse.x + dragOffset.x;
        dragged.y = mouse.y + dragOffset.y;
      }
    }
    hovered = [...shards, ...nodes, ...filters, ...splitters, ...redirectors].find(o =>
      Math.hypot(mouse.x - o.x, mouse.y - o.y) <= o.r + 10
    ) || null;
  });

  canvas.addEventListener("mousedown", e => {
    if (state !== "playing") return;
    const pos = getCanvasPos(e);
    const shard = shards.find(s => Math.hypot(pos.x - s.x, pos.y - s.y) <= s.r + 10);
    if (shard) {
      dragged = shard;
      dragOffset = { x: shard.x - pos.x, y: shard.y - pos.y };
      if (e.button === 2) {
        shard.angle -= Math.PI / 12;
        spawnBurst(shard.x, shard.y, "#ffd166", 8);
      }
      return;
    }
    const node = nodes.find(n => Math.hypot(pos.x - n.x, pos.y - n.y) <= n.r + 8);
    if (node) { node.angle += e.button === 2 ? -Math.PI / 12 : Math.PI / 12; spawnBurst(node.x, node.y, "#9b7cff", 8); return; }
    const filter = filters.find(f => Math.hypot(pos.x - f.x, pos.y - f.y) <= f.r + 8);
    if (filter) { filter.index = (filter.index + (e.button === 2 ? colors.length - 1 : 1)) % colors.length; spawnBurst(filter.x, filter.y, colors[filter.index].value, 10); return; }
    const splitter = splitters.find(s => Math.hypot(pos.x - s.x, pos.y - s.y) <= s.r + 8);
    if (splitter) { splitter.angle += e.button === 2 ? -Math.PI / 12 : Math.PI / 12; spawnBurst(splitter.x, splitter.y, "#55ed8a", 8); return; }
    const redirector = redirectors.find(r => Math.hypot(pos.x - r.x, pos.y - r.y) <= r.r + 8);
    if (redirector) { redirector.angle += e.button === 2 ? -Math.PI / 12 : Math.PI / 12; spawnBurst(redirector.x, redirector.y, "#00f5d4", 8); }
  });

  window.addEventListener("mouseup", e => {
    if (dragged && e.button === 0) {
      const pos = getCanvasPos(e);
      if (Math.hypot(pos.x - dragged.x - dragOffset.x, pos.y - dragged.y - dragOffset.y) < 5) {
        dragged.angle += Math.PI / 12;
        spawnBurst(dragged.x, dragged.y, "#ffd166", 6);
      }
    }
    dragged = null;
  });
  canvas.addEventListener("contextmenu", e => e.preventDefault());
  canvas.addEventListener("wheel", e => {
    if (state !== "playing" || !hovered) return;
    e.preventDefault();
    if (hovered.angle !== undefined) hovered.angle += (e.deltaY > 0 ? 1 : -1) * Math.PI / 24;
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
    player.vx += (ax * 270 - player.vx) * Math.min(1, dt * 12);
    player.vy += (ay * 270 - player.vy) * Math.min(1, dt * 12);
    player.x += player.vx * dt;
    player.y += player.vy * dt;
    const dx = player.x - ROSE.x, dy = player.y - ROSE.y;
    const d = Math.hypot(dx, dy), maxR = ROSE.r - player.r - 6;
    if (d > maxR) { player.x = ROSE.x + dx / d * maxR; player.y = ROSE.y + dy / d * maxR; }
    for (const obs of [source, core, ...shards, ...nodes, ...filters, ...splitters, ...redirectors, ...locks, ...sentries]) {
      const ox = player.x - obs.x, oy = player.y - obs.y;
      const od = Math.hypot(ox, oy), minD = player.r + obs.r;
      if (od < minD && od > 0) { player.x = obs.x + ox / od * minD; player.y = obs.y + oy / od * minD; }
    }
    player.angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
  }

  function updateEnvironment(dt) {
    countdown -= dt;
    stability -= dt * 0.43;
    core.angle += dt * 0.24;
    for (const s of shards) {
      s.angle += s.auto * dt;
      s.orbitAngle += s.orbitSpeed * dt;
      s.x = ROSE.x + Math.cos(s.orbitAngle) * s.orbit;
      s.y = ROSE.y + Math.sin(s.orbitAngle) * s.orbit;
    }
    for (const n of nodes) n.angle += n.speed * dt;
    for (const a of axes) {
      a.angle += a.speed * dt;
      a.reverseTimer -= dt;
      if (a.reverseTimer <= 0) {
        a.speed *= -1;
        a.reverseTimer = 8 + Math.random() * 5;
      }
    }
    for (const ch of channels) ch.active = Math.sin(time * 1.25 + ch.phase) > -0.28;
    if (countdown <= 0) lose("Countdown Expired", "The Kaleido Core collapsed before all six locks were activated.");
  }

  function updateSentries(dt) {
    for (const s of sentries) {
      s.x += s.speed * s.dir * dt;
      if (s.x >= s.maxX) { s.x = s.maxX; s.dir = -1; }
      if (s.x <= s.minX) { s.x = s.minX; s.dir = 1; }
      s.awareness = Math.max(0, s.awareness - 7.5 * dt);
      if (s.awareness >= 100) lose("Sentry Awakened", "A sentry reached maximum sound awareness.");
    }
  }

  function emitSound(x, y, maxR, strength) {
    soundWaves.push({ x, y, r: 10, maxR, strength, hit: new Set() });
  }

  function updateSound(dt) {
    for (let i = soundWaves.length - 1; i >= 0; i--) {
      const sw = soundWaves[i];
      sw.r += 280 * dt;
      for (const s of sentries) {
        if (!sw.hit.has(s.id)) {
          const dist = Math.hypot(s.x - sw.x, s.y - sw.y);
          if (dist <= sw.r) {
            sw.hit.add(s.id);
            s.awareness = Math.min(100, s.awareness + sw.strength * Math.max(.25, 1 - dist / (s.hearingRadius + 110)));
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
    const qx = x1 - ox, qy = y1 - oy;
    const t = (qx * vy - qy * vx) / den;
    const u = (qx * dy - qy * dx) / den;
    return t > 2 && u >= 0 && u <= 1 ? t : null;
  }

  function rayRose(ox, oy, dx, dy) {
    const fx = ox - ROSE.x, fy = oy - ROSE.y;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - ROSE.r * ROSE.r;
    const disc = b * b - 4 * c;
    if (disc < 0) return 850;
    const t = (-b + Math.sqrt(disc)) / 2;
    return t > 2 ? t : 850;
  }

  function traceRay(ox, oy, angle, color, depth, isWhite) {
    if (depth > 16) return;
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
    for (const n of nodes) {
      const tn = rayCircle(ox, oy, dx, dy, n.x, n.y, n.r);
      if (tn !== null && tn < closest) { closest = tn; type = "node"; obj = n; }
    }
    for (const f of filters) {
      const tf = rayCircle(ox, oy, dx, dy, f.x, f.y, f.r);
      if (tf !== null && tf < closest) { closest = tf; type = "filter"; obj = f; }
    }
    for (const s of splitters) {
      const ts = rayCircle(ox, oy, dx, dy, s.x, s.y, s.r);
      if (ts !== null && ts < closest) { closest = ts; type = "splitter"; obj = s; }
    }
    for (const r of redirectors) {
      const tr = rayCircle(ox, oy, dx, dy, r.x, r.y, r.r);
      if (tr !== null && tr < closest) { closest = tr; type = "redirector"; obj = r; }
    }
    for (const lk of locks) {
      const tl = rayCircle(ox, oy, dx, dy, lk.x, lk.y, lk.r);
      if (tl !== null && tl < closest) { closest = tl; type = "lock"; obj = lk; }
    }
    for (const ch of channels) {
      if (ch.active) {
        const tc = rayCircle(ox, oy, dx, dy, ch.x, ch.y, ch.r);
        if (tc !== null && tc < closest) { closest = tc; type = "channel"; obj = ch; }
      }
    }
    const tc = rayCircle(ox, oy, dx, dy, core.x, core.y, core.r);
    if (tc !== null && tc < closest) { closest = tc; type = "core"; obj = core; }

    const ex = ox + dx * closest, ey = oy + dy * closest;
    beams.push({ x1: ox, y1: oy, x2: ex, y2: ey, color, isWhite });

    if (type === "player" && player.dispersing) {
      for (const spec of colors) traceRay(player.x, player.y, player.angle + spec.offset, spec.value, depth + 1, false);
    } else if (type === "shard") {
      const nx = -Math.sin(obj.angle), ny = Math.cos(obj.angle);
      const dot = dx * nx + dy * ny;
      const rx = dx - 2 * dot * nx, ry = dy - 2 * dot * ny;
      traceRay(ex, ey, Math.atan2(ry, rx), color, depth + 1, isWhite);
    } else if (type === "node") {
      traceRay(ex, ey, obj.angle, color, depth + 1, isWhite);
    } else if (type === "filter") {
      traceRay(ex, ey, angle, colors[obj.index].value, depth + 1, false);
    } else if (type === "splitter") {
      traceRay(ex, ey, obj.angle - obj.spread, color, depth + 1, isWhite);
      traceRay(ex, ey, obj.angle + obj.spread, color, depth + 1, isWhite);
    } else if (type === "redirector") {
      traceRay(ex, ey, obj.angle, color, depth + 1, isWhite);
    } else if (type === "channel") {
      stability = Math.max(0, stability - 0.10);
    } else if (type === "lock" && (!isWhite || obj.name === "White")) {
      if (!obj.activated && obj === locks[sequenceIndex] && (color === obj.color || (obj.name === "White" && color === "#ffffff"))) {
        obj.activated = true;
        sequenceIndex++;
        stability = Math.min(100, stability + 3);
        spawnBurst(obj.x, obj.y, obj.color, 20);
        if (sequenceIndex === locks.length) winLevel();
      } else {
        stability = Math.max(0, stability - 0.22);
      }
    } else if (type === "core") {
      stability = Math.min(100, stability + 0.02);
    }
  }

  function updateBeams() {
    beams = [];
    traceRay(source.x, source.y, source.angle, "#ffffff", 0, true);
  }

  function updateHUD() {
    for (let i = 0; i < els.indicators.children.length; i++) {
      els.indicators.children[i].classList.toggle("active", locks[i].activated);
    }
    stability = Math.max(0, Math.min(100, stability));
    els.stability.style.width = `${stability}%`;
    els.stability.style.background = stability > 50
      ? "linear-gradient(90deg, #ffd166, #00f5d4)"
      : stability > 25 ? "linear-gradient(90deg, #ff7b54, #ffd166)" : "#ff3b6b";
    const seconds = Math.max(0, Math.ceil(countdown));
    els.timer.textContent = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
    sentries.forEach((s, i) => document.getElementById(`sentry${i + 1}Bar`).style.width = `${Math.round(s.awareness)}%`);
    if (sequenceIndex < locks.length) {
      els.objective.textContent = `Next: ${locks[sequenceIndex].name} (${sequenceIndex}/6 activated)`;
    } else {
      els.objective.textContent = "Kaleido Core network complete";
    }
  }

  function winLevel() {
    if (state !== "playing") return;
    state = "won";
  }

  function lose(title, text) {
    if (state !== "playing") return;
    state = "lost";
    stability = 0;
    els.loseTitle.textContent = title;
    els.loseText.textContent = text;
    els.lose.classList.remove("hidden");
  }

  function spawnBurst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, sp = 45 + Math.random() * 95;
      particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: .45 + Math.random() * .4, maxLife: .85, color });
    }
  }

  function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  function drawRose() {
    ctx.save();
    ctx.translate(ROSE.x, ROSE.y);
    const pulse = state === "won" ? 1 + Math.sin(time * 5) * .04 : 1;
    const grad = ctx.createRadialGradient(0, 0, 20, 0, 0, ROSE.r);
    grad.addColorStop(0, state === "won" ? "rgba(255,255,255,.38)" : "rgba(52,30,112,.68)");
    grad.addColorStop(.58, "rgba(20,16,52,.72)");
    grad.addColorStop(1, "rgba(8,6,22,.96)");
    ctx.beginPath(); ctx.arc(0, 0, ROSE.r * pulse, 0, Math.PI * 2); ctx.fillStyle = grad; ctx.fill();
    const palette = ["rgba(255,59,107,.09)", "rgba(255,209,102,.09)", "rgba(0,245,212,.09)", "rgba(155,124,255,.10)", "rgba(85,237,138,.09)"];
    for (let i = 0; i < 30; i++) {
      const shift = Math.sin(time * .55 + i * .25) * .012;
      const a1 = i / 30 * Math.PI * 2 + shift, a2 = (i + 1) / 30 * Math.PI * 2 + shift;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, ROSE.r - 4, a1, a2); ctx.closePath();
      ctx.fillStyle = state === "won" ? palette[(i + Math.floor(time * 2)) % palette.length] : palette[i % palette.length];
      ctx.fill();
      ctx.strokeStyle = "rgba(160,185,255,.13)"; ctx.lineWidth = 1.2; ctx.stroke();
    }
    for (const r of [80, 160, 240, ROSE.r]) {
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.strokeStyle = r === ROSE.r ? "rgba(180,210,255,.52)" : "rgba(160,185,255,.18)";
      ctx.lineWidth = r === ROSE.r ? 3 : 1.2; ctx.stroke();
    }
    ctx.restore();
  }

  function drawAxes() {
    ctx.save(); ctx.translate(ROSE.x, ROSE.y);
    for (const axis of axes) {
      ctx.save(); ctx.rotate(axis.angle); ctx.setLineDash([12, 8]);
      ctx.beginPath(); ctx.moveTo(-axis.radius, 0); ctx.lineTo(axis.radius, 0);
      ctx.strokeStyle = "rgba(255,209,102,.38)"; ctx.lineWidth = 1.7;
      ctx.shadowColor = "#ffd166"; ctx.shadowBlur = 10; ctx.stroke(); ctx.restore();
    }
    ctx.restore();
  }

  function drawBeams() {
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    for (const b of beams) {
      ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2);
      ctx.strokeStyle = b.color; ctx.globalAlpha = b.isWhite ? .42 : .36; ctx.lineWidth = b.isWhite ? 13 : 9; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2);
      ctx.strokeStyle = b.isWhite ? "#ffffff" : b.color; ctx.globalAlpha = .96; ctx.lineWidth = b.isWhite ? 3.8 : 3; ctx.stroke();
    }
    ctx.restore();
  }

  function drawCore() {
    ctx.save(); ctx.translate(core.x, core.y); ctx.rotate(core.angle);
    const radius = state === "won" ? core.r + 18 + Math.sin(time * 5) * 8 : core.r;
    ctx.shadowColor = state === "won" ? "#ffffff" : "#9b7cff";
    ctx.shadowBlur = state === "won" ? 45 : 18;
    const g = ctx.createRadialGradient(0, 0, 5, 0, 0, radius);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(.25, "#00f5d4");
    g.addColorStop(.55, "#9b7cff");
    g.addColorStop(1, "rgba(155,124,255,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath(); ctx.moveTo(core.r * .5, 0); ctx.lineTo(core.r, 0); ctx.stroke();
    }
    ctx.restore();
  }

  function drawSource() {
    ctx.save(); ctx.translate(source.x, source.y);
    const pulse = 1 + Math.sin(time * 4) * .08;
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
      ctx.strokeStyle = hovered === s || dragged === s ? "rgba(255,209,102,.9)" : s.precise ? "rgba(85,237,138,.48)" : "rgba(150,180,255,.30)";
      ctx.lineWidth = hovered === s ? 2.5 : 1.5; ctx.setLineDash(s.precise ? [3, 3] : [5, 5]); ctx.stroke(); ctx.setLineDash([]);
      ctx.rotate(s.angle); ctx.fillStyle = s.precise ? "rgba(85,237,138,.72)" : "rgba(200,240,255,.70)";
      ctx.shadowColor = s.precise ? "#55ed8a" : "#80d8ff"; ctx.shadowBlur = 11;
      ctx.fillRect(-s.len / 2, -4, s.len, 8); ctx.strokeStyle = "#fff"; ctx.strokeRect(-s.len / 2, -4, s.len, 8); ctx.restore();
    }
  }

  function drawNodes() {
    for (const n of nodes) {
      ctx.save(); ctx.translate(n.x, n.y); ctx.rotate(n.angle);
      ctx.shadowColor = "#9b7cff"; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.arc(0, 0, n.r, 0, Math.PI * 2); ctx.fillStyle = "rgba(22,18,48,.92)"; ctx.fill();
      ctx.strokeStyle = hovered === n ? "#ffd166" : "#9b7cff"; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-n.r, 0); ctx.lineTo(n.r, 0); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.arc(n.r * .45, 0, 4, 0, Math.PI * 2); ctx.fillStyle = "#9b7cff"; ctx.fill(); ctx.restore();
    }
  }

  function drawFiltersAndRouting() {
    for (const f of filters) {
      ctx.save(); ctx.translate(f.x, f.y);
      const c = colors[f.index];
      ctx.shadowColor = c.value; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(0, 0, f.r, 0, Math.PI * 2); ctx.fillStyle = "rgba(18,16,40,.92)"; ctx.fill();
      ctx.strokeStyle = c.value; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-f.r + 5, 0); ctx.lineTo(f.r - 5, 0); ctx.stroke(); ctx.restore();
    }
    for (const s of splitters) {
      ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.angle);
      ctx.shadowColor = "#55ed8a"; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.moveTo(-s.r, 0); ctx.lineTo(0, -s.r); ctx.lineTo(s.r, 0); ctx.lineTo(0, s.r); ctx.closePath();
      ctx.fillStyle = "rgba(22,18,48,.92)"; ctx.fill(); ctx.strokeStyle = "#55ed8a"; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    }
    for (const r of redirectors) {
      ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.angle);
      ctx.shadowColor = "#00f5d4"; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(0, 0, r.r, 0, Math.PI * 2); ctx.fillStyle = "rgba(18,16,40,.92)"; ctx.fill();
      ctx.strokeStyle = "#00f5d4"; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-r.r, 0); ctx.lineTo(r.r, 0); ctx.strokeStyle = "#fff"; ctx.stroke(); ctx.restore();
    }
  }

  function drawChannels() {
    for (const ch of channels) {
      ctx.save(); ctx.translate(ch.x, ch.y);
      ctx.beginPath(); ctx.arc(0, 0, ch.r, 0, Math.PI * 2);
      ctx.strokeStyle = ch.active ? "rgba(85,237,138,.50)" : "rgba(255,59,107,.18)";
      ctx.lineWidth = ch.active ? 5 : 2; ctx.setLineDash(ch.active ? [9, 5] : [3, 8]); ctx.stroke(); ctx.restore();
    }
  }

  function drawLocks() {
    for (let i = 0; i < locks.length; i++) {
      const lk = locks[i];
      ctx.save(); ctx.translate(lk.x, lk.y);
      if (lk.activated) { ctx.shadowColor = lk.color; ctx.shadowBlur = 28; }
      ctx.beginPath(); ctx.arc(0, 0, lk.r, 0, Math.PI * 2);
      ctx.fillStyle = lk.activated ? lk.color : "rgba(18,16,40,.92)"; ctx.globalAlpha = lk.activated ? .48 : 1; ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = i === sequenceIndex ? lk.color : lk.activated ? lk.color : "rgba(150,180,255,.35)";
      ctx.lineWidth = i === sequenceIndex ? 4 : 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fillStyle = lk.activated ? "#fff" : lk.color; ctx.fill();
      ctx.fillStyle = "#eef2ff"; ctx.font = "700 10px Segoe UI, sans-serif"; ctx.textAlign = "center"; ctx.fillText(lk.name, 0, lk.r + 15); ctx.restore();
    }
  }

  function drawSentries() {
    for (const s of sentries) {
      ctx.save(); ctx.translate(s.x, s.y);
      ctx.beginPath(); ctx.arc(0, 0, s.hearingRadius, 0, Math.PI * 2);
      ctx.strokeStyle = s.awareness > 60 ? "rgba(255,59,107,.28)" : "rgba(130,150,255,.12)";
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
    ctx.fillStyle = player.dispersing ? "rgba(155,124,255,.28)" : "rgba(180,200,255,.18)"; ctx.fill();
    ctx.strokeStyle = player.dispersing ? "#9b7cff" : "#e0e8ff"; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore();
  }

  function drawSound() {
    for (const sw of soundWaves) {
      ctx.save(); ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(155,124,255,${Math.max(0, 1 - sw.r / sw.maxR) * .55})`; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore();
    }
  }

  function render() {
    ctx.clearRect(0, 0, W, H);
    drawRose();
    drawAxes();
    drawChannels();
    drawSound();
    drawBeams();
    drawSource();
    drawCore();
    drawShards();
    drawNodes();
    drawFiltersAndRouting();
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
    last = now;
    time += dt;
    if (state === "playing") {
      updatePlayer(dt);
      updateEnvironment(dt);
      updateSentries(dt);
      updateSound(dt);
      updateBeams();
      updateHUD();
      if (stability <= 0) lose("Core Stability Lost", "The core stability meter reached zero.");
    } else if (state === "won") {
      victoryTime += dt;
      updateEnvironment(0);
      updateBeams();
      if (victoryTime > 0.8 && els.win.classList.contains("hidden")) els.win.classList.remove("hidden");
    }
    updateParticles(dt);
    render();
    requestAnimationFrame(loop);
  }

  initLevel();
  requestAnimationFrame(loop);
})();

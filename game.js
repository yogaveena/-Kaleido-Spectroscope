(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const locksCountEl = document.getElementById("locksCount");
  const objectiveTextEl = document.getElementById("objectiveText");
  const winOverlay = document.getElementById("winOverlay");
  const restartBtn = document.getElementById("restartBtn");
  const playAgainBtn = document.getElementById("playAgainBtn");

  const tutEls = {
    move: document.getElementById("tut-move"),
    aim: document.getElementById("tut-aim"),
    disperse: document.getElementById("tut-disperse"),
    shard: document.getElementById("tut-shard"),
    lock: document.getElementById("tut-lock"),
  };

  const W = canvas.width;
  const H = canvas.height;
  const ROSE = { x: 500, y: 365, r: 268 };

  const SPECTRUM_COLORS = [
    { name: "Ruby", color: "#ff3b6b", offset: -0.34 },
    { name: "Gold", color: "#ffd166", offset: 0 },
    { name: "Sapphire", color: "#00f5d4", offset: 0.34 },
  ];

  // Game State
  let keys = {};
  let mouse = { x: 500, y: 365 };
  let hoveredShard = null;
  let particles = [];
  let beams = [];
  let won = false;
  let time = 0;

  let tutorial = {
    moved: false,
    aimed: false,
    dispersed: false,
    rotatedShard: false,
    matchedLock: false,
  };

  let player, lightSource, shards, locks;

  function initLevel() {
    won = false;
    winOverlay.classList.add("hidden");
    particles = [];
    beams = [];

    tutorial = {
      moved: false,
      aimed: false,
      dispersed: false,
      rotatedShard: false,
      matchedLock: false,
    };
    Object.values(tutEls).forEach((el) => el.classList.remove("done"));

    player = {
      x: 500,
      y: 350,
      vx: 0,
      vy: 0,
      r: 22,
      angle: Math.PI / 2,
      dispersing: false,
      hitByWhite: false,
    };

    lightSource = {
      x: 500,
      y: 122,
      r: 20,
      angle: Math.PI / 2,
    };

    shards = [
      { x: 300, y: 380, r: 26, len: 68, angle: -Math.PI / 4, id: 1 },
      { x: 700, y: 380, r: 26, len: 68, angle: Math.PI / 4, id: 2 },
      { x: 500, y: 525, r: 26, len: 68, angle: 0, id: 3 },
    ];

    locks = [
      {
        x: 310,
        y: 225,
        r: 26,
        element: "IGNIS",
        requiredColor: "#ff3b6b",
        requiredName: "Ruby",
        activated: false,
        mismatch: false,
        absorptionLines: [0.18, 0.34, 0.72, 0.86],
      },
      {
        x: 690,
        y: 225,
        r: 26,
        element: "AETHER",
        requiredColor: "#00f5d4",
        requiredName: "Sapphire",
        activated: false,
        mismatch: false,
        absorptionLines: [0.12, 0.45, 0.58, 0.91],
      },
    ];

    updateHUD();
  }

  // --- Input Handling ---
  window.addEventListener("keydown", (e) => {
    const code = e.code;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) {
      e.preventDefault();
    }
    keys[code] = true;

    if (code === "Space" && !e.repeat && !won) {
      player.dispersing = !player.dispersing;
      tutorial.dispersed = true;
      spawnBurst(player.x, player.y, player.dispersing ? "#00f5d4" : "#ffffff", 14);
    }
    if (code === "KeyR") {
      initLevel();
    }
  });

  window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
  });

  function getCanvasPos(evt) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((evt.clientX - rect.left) / rect.width) * W,
      y: ((evt.clientY - rect.top) / rect.height) * H,
    };
  }

  canvas.addEventListener("mousemove", (e) => {
    mouse = getCanvasPos(e);
    if (!won) tutorial.aimed = true;
    hoveredShard = shards.find((s) => Math.hypot(mouse.x - s.x, mouse.y - s.y) <= s.r + 10) || null;
  });

  canvas.addEventListener("mousedown", (e) => {
    if (won) return;
    const pos = getCanvasPos(e);
    const shard = shards.find((s) => Math.hypot(pos.x - s.x, pos.y - s.y) <= s.r + 10);
    if (shard) {
      const step = e.button === 2 ? -Math.PI / 8 : Math.PI / 8;
      shard.angle += step;
      tutorial.rotatedShard = true;
      spawnBurst(shard.x, shard.y, "#ffd166", 8);
    }
  });

  canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  canvas.addEventListener(
    "wheel",
    (e) => {
      if (won || !hoveredShard) return;
      e.preventDefault();
      hoveredShard.angle += (e.deltaY > 0 ? 1 : -1) * (Math.PI / 24);
      tutorial.rotatedShard = true;
    },
    { passive: false }
  );

  restartBtn.addEventListener("click", initLevel);
  playAgainBtn.addEventListener("click", initLevel);

  // --- Physics & Collision ---
  function updatePlayer(dt) {
    let ax = 0;
    let ay = 0;
    if (keys["KeyW"] || keys["ArrowUp"]) ay -= 1;
    if (keys["KeyS"] || keys["ArrowDown"]) ay += 1;
    if (keys["KeyA"] || keys["ArrowLeft"]) ax -= 1;
    if (keys["KeyD"] || keys["ArrowRight"]) ax += 1;

    if (ax !== 0 || ay !== 0) {
      const len = Math.hypot(ax, ay);
      ax /= len;
      ay /= len;
      tutorial.moved = true;
    }

    const speed = 260;
    player.vx += (ax * speed - player.vx) * Math.min(1, dt * 12);
    player.vy += (ay * speed - player.vy) * Math.min(1, dt * 12);

    player.x += player.vx * dt;
    player.y += player.vy * dt;

    // Rose window boundary collision
    const dxR = player.x - ROSE.x;
    const dyR = player.y - ROSE.y;
    const distR = Math.hypot(dxR, dyR);
    const maxR = ROSE.r - player.r - 6;
    if (distR > maxR && distR > 0) {
      player.x = ROSE.x + (dxR / distR) * maxR;
      player.y = ROSE.y + (dyR / distR) * maxR;
    }

    // Circle collisions with lightSource, shards, locks
    const obstacles = [lightSource, ...shards, ...locks];
    for (const obs of obstacles) {
      const dx = player.x - obs.x;
      const dy = player.y - obs.y;
      const d = Math.hypot(dx, dy);
      const minD = player.r + obs.r;
      if (d < minD && d > 0.001) {
        player.x = obs.x + (dx / d) * minD;
        player.y = obs.y + (dy / d) * minD;
      }
    }

    // Aim toward mouse
    player.angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
  }

  // --- Raycasting ---
  function rayCircleIntersect(ox, oy, dx, dy, cx, cy, r) {
    const fx = ox - cx;
    const fy = oy - cy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r * r;
    let disc = b * b - 4 * c;
    if (disc < 0) return null;
    disc = Math.sqrt(disc);
    const t1 = (-b - disc) / 2;
    const t2 = (-b + disc) / 2;
    if (t1 > 2) return t1;
    if (t2 > 2) return t2;
    return null;
  }

  function raySegmentIntersect(ox, oy, dx, dy, x1, y1, x2, y2) {
    const vx = x2 - x1;
    const vy = y2 - y1;
    const denom = dx * vy - dy * vx;
    if (Math.abs(denom) < 1e-6) return null;
    const qx = x1 - ox;
    const qy = y1 - oy;
    const t = (qx * vy - qy * vx) / denom;
    const u = (qx * dy - qy * dx) / denom;
    if (t > 2 && u >= 0 && u <= 1) return t;
    return null;
  }

  function rayRoseBoundary(ox, oy, dx, dy) {
    const fx = ox - ROSE.x;
    const fy = oy - ROSE.y;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - ROSE.r * ROSE.r;
    const disc = b * b - 4 * c;
    if (disc < 0) return 600;
    const t = (-b + Math.sqrt(disc)) / 2;
    return t > 2 ? t : 600;
  }

  function traceRay(ox, oy, angle, color, depth, isWhite = false) {
    if (depth > 8) return;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);

    let closestT = rayRoseBoundary(ox, oy, dx, dy);
    let hitType = "wall";
    let hitObj = null;

    // Check player spectroscope (only for white incoming beam)
    if (isWhite) {
      const tP = rayCircleIntersect(ox, oy, dx, dy, player.x, player.y, player.r);
      if (tP !== null && tP < closestT) {
        closestT = tP;
        hitType = "player";
        hitObj = player;
      }
    }

    // Check symmetry shards
    for (const s of shards) {
      const hx = Math.cos(s.angle) * (s.len / 2);
      const hy = Math.sin(s.angle) * (s.len / 2);
      const tS = raySegmentIntersect(ox, oy, dx, dy, s.x - hx, s.y - hy, s.x + hx, s.y + hy);
      if (tS !== null && tS < closestT) {
        closestT = tS;
        hitType = "shard";
        hitObj = s;
      }
    }

    // Check elemental locks
    for (const lk of locks) {
      const tL = rayCircleIntersect(ox, oy, dx, dy, lk.x, lk.y, lk.r);
      if (tL !== null && tL < closestT) {
        closestT = tL;
        hitType = "lock";
        hitObj = lk;
      }
    }

    const ex = ox + dx * closestT;
    const ey = oy + dy * closestT;
    beams.push({ x1: ox, y1: oy, x2: ex, y2: ey, color, isWhite });

    if (hitType === "player") {
      player.hitByWhite = true;
      if (player.dispersing) {
        for (const spec of SPECTRUM_COLORS) {
          traceRay(player.x, player.y, player.angle + spec.offset, spec.color, depth + 1, false);
        }
      }
    } else if (hitType === "shard") {
      // Mirror normal perpendicular to shard line
      const nx = -Math.sin(hitObj.angle);
      const ny = Math.cos(hitObj.angle);
      const dot = dx * nx + dy * ny;
      const rx = dx - 2 * dot * nx;
      const ry = dy - 2 * dot * ny;
      const reflAngle = Math.atan2(ry, rx);
      traceRay(ex, ey, reflAngle, color, depth + 1, isWhite);
    } else if (hitType === "lock") {
      if (!isWhite && color === hitObj.requiredColor) {
        hitObj.activated = true;
        tutorial.matchedLock = true;
      } else if (!isWhite) {
        hitObj.mismatch = true;
      }
    }
  }

  function updateBeams() {
    beams = [];
    player.hitByWhite = false;
    for (const lk of locks) {
      lk.activated = false;
      lk.mismatch = false;
    }

    traceRay(lightSource.x, lightSource.y, lightSource.angle, "#ffffff", 0, true);

    const activeCount = locks.filter((l) => l.activated).length;
    if (activeCount === locks.length && !won) {
      won = true;
      winOverlay.classList.remove("hidden");
    }
    updateHUD();
  }

  function updateHUD() {
    const activeCount = locks.filter((l) => l.activated).length;
    locksCountEl.textContent = `${activeCount} / ${locks.length}`;

    if (activeCount === 0) {
      objectiveTextEl.textContent = "Disperse light & match both elemental locks";
    } else if (activeCount === 1) {
      objectiveTextEl.textContent = "1 lock resonance achieved! Activate the second lock";
    } else {
      objectiveTextEl.textContent = "Rose-window seal unlocked!";
    }

    tutEls.move.classList.toggle("done", tutorial.moved);
    tutEls.aim.classList.toggle("done", tutorial.aimed);
    tutEls.disperse.classList.toggle("done", tutorial.dispersed);
    tutEls.shard.classList.toggle("done", tutorial.rotatedShard);
    tutEls.lock.classList.toggle("done", tutorial.matchedLock);
  }

  // --- Particles ---
  function spawnBurst(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 40 + Math.random() * 90;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 0.4 + Math.random() * 0.35,
        maxLife: 0.75,
        color,
      });
    }
  }

  function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  // --- Rendering ---
  function drawRoseWindow() {
    ctx.save();
    ctx.translate(ROSE.x, ROSE.y);

    // Outer stained-glass glow
    const bgGrad = ctx.createRadialGradient(0, 0, 20, 0, 0, ROSE.r);
    bgGrad.addColorStop(0, "rgba(42, 28, 92, 0.55)");
    bgGrad.addColorStop(0.55, "rgba(22, 18, 56, 0.65)");
    bgGrad.addColorStop(1, "rgba(10, 8, 28, 0.92)");

    ctx.beginPath();
    ctx.arc(0, 0, ROSE.r, 0, Math.PI * 2);
    ctx.fillStyle = bgGrad;
    ctx.fill();

    // Colored stained-glass petals
    const petals = 12;
    const petalColors = [
      "rgba(255, 59, 107, 0.08)",
      "rgba(0, 245, 212, 0.08)",
      "rgba(255, 209, 102, 0.08)",
      "rgba(110, 120, 255, 0.09)",
    ];
    for (let i = 0; i < petals; i++) {
      const a1 = (i / petals) * Math.PI * 2;
      const a2 = ((i + 1) / petals) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, ROSE.r - 4, a1, a2);
      ctx.closePath();
      ctx.fillStyle = petalColors[i % petalColors.length];
      ctx.fill();
      ctx.strokeStyle = "rgba(160, 185, 255, 0.14)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Concentric symmetry rings
    for (const r of [75, 145, 215, ROSE.r]) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.strokeStyle = r === ROSE.r ? "rgba(160, 200, 255, 0.45)" : "rgba(160, 185, 255, 0.15)";
      ctx.lineWidth = r === ROSE.r ? 3 : 1.2;
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawBeams() {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const b of beams) {
      // Outer glow
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.strokeStyle = b.color;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = b.isWhite ? 12 : 10;
      ctx.lineCap = "round";
      ctx.stroke();

      // Core beam
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.strokeStyle = b.isWhite ? "#ffffff" : b.color;
      ctx.globalAlpha = 0.92;
      ctx.lineWidth = b.isWhite ? 3.5 : 3;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawLightSource() {
    ctx.save();
    ctx.translate(lightSource.x, lightSource.y);
    const pulse = 1 + Math.sin(time * 4) * 0.08;

    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, lightSource.r * 1.8);
    g.addColorStop(0, "rgba(255, 255, 255, 0.95)");
    g.addColorStop(0.5, "rgba(200, 230, 255, 0.35)");
    g.addColorStop(1, "rgba(200, 230, 255, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, lightSource.r * 1.8 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, lightSource.r, 0, Math.PI * 2);
    ctx.fillStyle = "#e8f4ff";
    ctx.fill();
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = "#9aa6cc";
    ctx.font = "600 10px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("LIGHT SOURCE", 0, -28);
    ctx.restore();
  }

  function drawShards() {
    for (const s of shards) {
      const isHover = hoveredShard === s;
      ctx.save();
      ctx.translate(s.x, s.y);

      // Hover ring
      ctx.beginPath();
      ctx.arc(0, 0, s.r, 0, Math.PI * 2);
      ctx.strokeStyle = isHover ? "rgba(255, 209, 102, 0.75)" : "rgba(150, 180, 255, 0.22)";
      ctx.lineWidth = isHover ? 2 : 1;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Mirror crystal bar
      ctx.rotate(s.angle);
      ctx.shadowColor = "#80d8ff";
      ctx.shadowBlur = isHover ? 16 : 8;
      ctx.fillStyle = "#c8f0ff";
      ctx.fillRect(-s.len / 2, -4, s.len, 8);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-s.len / 2, -4, s.len, 8);
      ctx.restore();
    }
  }

  function drawAbsorptionSpectrum(lk) {
    const sw = 88;
    const sh = 14;
    const sx = -sw / 2;
    const sy = -lk.r - 26;

    // Spectrum bar background
    const grad = ctx.createLinearGradient(sx, 0, sx + sw, 0);
    grad.addColorStop(0, "#ff3b6b");
    grad.addColorStop(0.5, "#ffd166");
    grad.addColorStop(1, "#00f5d4");

    ctx.fillStyle = grad;
    ctx.fillRect(sx, sy, sw, sh);

    // Dark Fraunhofer absorption lines
    ctx.fillStyle = "#080716";
    for (const pos of lk.absorptionLines) {
      ctx.fillRect(sx + pos * sw - 1.5, sy, 3, sh);
    }

    ctx.strokeStyle = lk.requiredColor;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sx, sy, sw, sh);
  }

  function drawLocks() {
    for (const lk of locks) {
      ctx.save();
      ctx.translate(lk.x, lk.y);

      if (lk.activated) {
        ctx.shadowColor = lk.requiredColor;
        ctx.shadowBlur = 22;
      }

      // Outer hexagon/circle lock
      ctx.beginPath();
      ctx.arc(0, 0, lk.r, 0, Math.PI * 2);
      ctx.fillStyle = lk.activated ? lk.requiredColor : "rgba(18, 16, 40, 0.9)";
      ctx.globalAlpha = lk.activated ? 0.35 : 1;
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.strokeStyle = lk.mismatch ? "#ff5555" : lk.requiredColor;
      ctx.lineWidth = lk.activated ? 3.5 : 2;
      ctx.stroke();

      // Inner core
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = lk.activated ? "#ffffff" : lk.requiredColor;
      ctx.fill();

      // Label
      ctx.fillStyle = "#eef2ff";
      ctx.font = "700 10px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`${lk.element} (${lk.requiredName})`, 0, lk.r + 15);

      if (lk.activated) {
        drawAbsorptionSpectrum(lk);
      }

      ctx.restore();
    }
  }

  function drawPlayer() {
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);

    // Dispersion aura
    if (player.dispersing) {
      ctx.beginPath();
      ctx.arc(0, 0, player.r + 7, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(0, 245, 212, 0.55)";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Triangular prism spectroscope
    ctx.beginPath();
    ctx.moveTo(player.r, 0);
    ctx.lineTo(-player.r * 0.75, -player.r * 0.8);
    ctx.lineTo(-player.r * 0.75, player.r * 0.8);
    ctx.closePath();

    ctx.fillStyle = player.dispersing ? "rgba(0, 245, 212, 0.25)" : "rgba(180, 200, 255, 0.18)";
    ctx.fill();
    ctx.strokeStyle = player.dispersing ? "#00f5d4" : "#e0e8ff";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Center crystal
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fillStyle = player.dispersing ? "#ffd166" : "#ffffff";
    ctx.fill();

    ctx.restore();
  }

  function drawParticles() {
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function render() {
    ctx.clearRect(0, 0, W, H);
    drawRoseWindow();
    drawBeams();
    drawLightSource();
    drawShards();
    drawLocks();
    drawPlayer();
    drawParticles();
  }

  // --- Main Loop ---
  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    time += dt;

    if (!won) {
      updatePlayer(dt);
      updateBeams();
    }
    updateParticles(dt);
    render();

    requestAnimationFrame(loop);
  }

  initLevel();
  requestAnimationFrame(loop);
})();

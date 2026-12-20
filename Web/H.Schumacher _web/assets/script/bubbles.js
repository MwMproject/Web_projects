(function () {
  const canvas = document.getElementById("bubbleCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const SOURCE_X_RATIOS = [0.12, 0.28, 0.45, 0.62, 0.78, 0.91];
  const MIN_BUBBLES = 180; // jamais en-dessous
  const MAX_BUBBLES = 420;
  const SPAWN_RATE = 3; // par frame

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let sources = [];
  const bubbles = [];
  let frame = 0;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    sources = SOURCE_X_RATIOS.map((r) => ({ x: canvas.width * r }));
  }

  function rand(a, b) {
    return a + Math.random() * (b - a);
  }

  // contour irrégulier avec courbes quadratiques (plus trouble que lineTo)
  function blobPath(target, cx, cy, r, pts, offsets) {
    target.beginPath();
    for (let i = 0; i <= pts; i++) {
      const angle = (i / pts) * Math.PI * 2 - Math.PI / 2;
      const angleM = ((i + 0.5) / pts) * Math.PI * 2 - Math.PI / 2;
      const ri = r * (1 + offsets[i % pts]);
      const rim = r * (1 + offsets[(i + Math.floor(pts / 2)) % pts] * 0.5);
      const x = cx + Math.cos(angle) * ri;
      const y = cy + Math.sin(angle) * ri;
      const mx = cx + Math.cos(angleM) * rim;
      const my = cy + Math.sin(angleM) * rim;
      if (i === 0) target.moveTo(x, y);
      else target.quadraticCurveTo(mx, my, x, y);
    }
    target.closePath();
  }

  // Chaque bulle garde la même forme toute sa vie : on la dessine une seule
  // fois dans un petit canvas, puis on se contente de la recopier à chaque frame.
  function renderSprite(r, pts, offsets, a) {
    const half = Math.ceil(r * 1.25) + 2;
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = half * 2;
    const sctx = sprite.getContext("2d");
    const c = half;

    const grad = sctx.createRadialGradient(
      c - r * 0.32,
      c - r * 0.32,
      r * 0.04,
      c,
      c,
      r,
    );
    grad.addColorStop(0, `rgba(255,255,255,${a})`);
    grad.addColorStop(0.35, `rgba(225,245,255,${a * 0.55})`);
    grad.addColorStop(1, `rgba(190,230,255,${a * 0.1})`);

    blobPath(sctx, c, c, r, pts, offsets);
    sctx.fillStyle = grad;
    sctx.fill();
    sctx.strokeStyle = `rgba(255,255,255,${a * 0.45})`;
    sctx.lineWidth = 0.35;
    sctx.stroke();

    return { sprite, half };
  }

  function spawnBubble(yRatio) {
    const src = sources[Math.floor(Math.random() * sources.length)];
    const r = rand(1, 6);
    const pts = Math.floor(rand(8, 15));
    // Contours plus ronds, tout en conservant une légère irrégularité organique.
    const offsets = Array.from({ length: pts }, () => rand(-0.2, 0.2));
    const opacity = rand(0.35, 0.82);
    const { sprite, half } = renderSprite(r, pts, offsets, opacity);
    bubbles.push({
      x: src.x + rand(-canvas.width * 0.14, canvas.width * 0.14),
      y: canvas.height * (yRatio !== undefined ? yRatio : rand(0.55, 1.08)),
      r,
      sprite,
      half,
      speedY: rand(0.5, 1.4),
      driftX: rand(-0.18, 0.18),
      wobbleFreq: rand(0.03, 0.08),
      wobbleAmp: rand(0.4, 1.2),
      phase: rand(0, Math.PI * 2),
      tick: rand(0, 300),
    });
  }

  // pré-remplissage — bulles réparties sur toute la hauteur dès le départ
  function prefill() {
    for (let i = 0; i < MIN_BUBBLES; i++) {
      spawnBubble(rand(0, 1.0));
    }
  }

  function drawBubble(b) {
    const cx = b.x + Math.sin(b.tick * b.wobbleFreq + b.phase) * b.wobbleAmp;
    ctx.drawImage(b.sprite, cx - b.half, b.y - b.half);
  }

  function paint() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < bubbles.length; i++) drawBubble(bubbles[i]);
  }

  function step() {
    // maintien du minimum — spawn groupé si trop peu
    const deficit = MIN_BUBBLES - bubbles.length;
    const toSpawn =
      deficit > 0
        ? Math.max(deficit, SPAWN_RATE)
        : bubbles.length < MAX_BUBBLES
          ? SPAWN_RATE
          : 0;
    for (let i = 0; i < toSpawn; i++) spawnBubble();

    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      b.tick++;
      b.y -= b.speedY;
      b.x += b.driftX;

      if (b.y + b.r < 0) bubbles.splice(i, 1);
    }
  }

  function loop() {
    step();
    paint();
    frame = requestAnimationFrame(loop);
  }

  // Mouvement réduit demandé par le système : on garde le décor, mais immobile.
  function start() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (reducedMotion.matches) paint();
    else loop();
  }

  resize();
  prefill();
  window.addEventListener("resize", () => {
    resize();
    if (reducedMotion.matches) paint();
  });
  reducedMotion.addEventListener("change", start);
  start();
})();

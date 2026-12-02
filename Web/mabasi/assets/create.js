/* =========================================================================
   MABASI — "Create your print" : configurateur de planches / produits
   Vanilla JS, aucune dépendance. Toutes les mesures internes sont en cm.
   -------------------------------------------------------------------------
   ► Pour modifier les produits, formats, couleurs ou prix : voir CONFIG ci-dessous.
   ========================================================================= */
(() => {
  "use strict";

  const tr = (k) => (window.i18n && window.i18n.t(k)) || k;

  /* ============================ CONFIG ============================ */
  const CONFIG = {
    endpoint: "planche.php",
    maxFileMB: 25, // taille max par fichier
    maxTotalMB: 60, // taille max de l'envoi complet (vérifier aussi post_max_size dans le Manager Infomaniak)
    maxFiles: 12,
    // Prix indicatifs : mettre show:true et adapter les montants pour les afficher aux clients
    pricing: {
      show: false,
      currency: "CHF",
      dtfPerMeter: 0, // prix par mètre de film DTF (largeur 56 cm)
      dtfMinimum: 0, // minimum de facturation
      stickerSheet: { A5: 0, A4: 0, A3: 0 },
    },
  };

  const COLORS = [
    ["White", "#ffffff"],
    ["Black", "#1b1b1b"],
    ["Heather grey", "#b9b9b9"],
    ["Navy", "#1f2a44"],
    ["Red", "#b3202a"],
    ["Royal blue", "#2a4fa8"],
    ["Bottle green", "#1f4d3a"],
    ["Sand", "#d9c9a3"],
  ];

  // Silhouettes (unités = mm, viewBox 600 × 760 → 60 × 76 cm)
  const SHAPES = {
    tshirtFront:
      '<path d="M205 30 Q300 95 395 30 L470 52 L590 160 L525 255 L462 215 L462 735 L138 735 L138 215 L75 255 L10 160 L130 52 Z"/>',
    tshirtBack:
      '<path d="M205 30 Q300 55 395 30 L470 52 L590 160 L525 255 L462 215 L462 735 L138 735 L138 215 L75 255 L10 160 L130 52 Z"/>',
    hoodieFront:
      '<path d="M215 62 Q215 -2 300 2 Q385 -2 385 62 Q300 140 215 62 Z" opacity=".85"/><path d="M215 62 Q300 125 385 62 L470 82 L585 330 L515 360 L462 255 L462 735 L138 735 L138 255 L85 360 L15 330 L130 82 Z"/><path d="M200 520 L400 520 L430 660 L170 660 Z" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="3"/><path d="M280 110 L282 210 M320 110 L318 210" stroke="rgba(0,0,0,.3)" stroke-width="3" fill="none"/>',
    hoodieBack:
      '<path d="M215 62 Q215 -10 300 -6 Q385 -10 385 62 L385 110 Q300 150 215 110 Z" opacity=".9"/><path d="M215 62 Q300 90 385 62 L470 82 L585 330 L515 360 L462 255 L462 735 L138 735 L138 255 L85 360 L15 330 L130 82 Z"/>',
    tote: '<path d="M190 255 V175 Q190 75 300 75 Q410 75 410 175 V255" fill="none" stroke="currentColor" stroke-width="22"/><path d="M110 250 H490 V715 H110 Z"/>',
  };

  const PRODUCTS = {
    dtf: {
      label: "DTF transfer sheet",
      kind: "sheet",
      gap: 0.5,
      icon: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="8" y="3" width="24" height="34"/><circle cx="15" cy="11" r="4"/><rect x="21" y="8" width="7" height="7"/><path d="M12 22h16M12 27h10"/></svg>',
      options: { width: 56, lengths: [50, 100, 150, 200, 300], length: 100 },
      note: "Printable width 56 cm. Ready-to-press DTF transfers for any textile.",
    },
    stickers: {
      label: "Sticker sheet",
      kind: "sheet",
      gap: 0.3,
      icon: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 4h24v22l-10 10H8z"/><path d="M32 26H22v10"/><circle cx="17" cy="15" r="5"/></svg>',
      options: {
        formats: { A5: [14.8, 21], A4: [21, 29.7], A3: [29.7, 42] },
        format: "A4",
        finishes: ["Glossy", "Matte", "Transparent"],
        finish: "Glossy",
        cuts: [
          "Kiss-cut (stickers stay on the sheet)",
          "Die-cut (single stickers)",
        ],
        cut: "Kiss-cut (stickers stay on the sheet)",
      },
      note: "Leave at least 3 mm between stickers for cutting.",
    },
    tshirt: {
      label: "T-shirt",
      kind: "garment",
      size: [60, 76],
      icon: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M14 4q6 4 12 0l5 2 7 7-4 6-4-3v20H10V16l-4 3-4-6 7-7z"/></svg>',
      sides: {
        front: { label: "Front", shape: "tshirtFront", zone: [16, 13, 28, 38] },
        back: { label: "Back", shape: "tshirtBack", zone: [16, 11, 28, 40] },
      },
      color: "#ffffff",
    },
    hoodie: {
      label: "Hoodie",
      kind: "garment",
      size: [60, 76],
      icon: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M15 6q5-5 10 0l6 2 6 14-4 2-3-6v18H10V18l-3 6-4-2 6-14z"/><path d="M15 6q5 6 10 0M14 28h12"/></svg>',
      sides: {
        front: { label: "Front", shape: "hoodieFront", zone: [18, 22, 24, 22] },
        back: { label: "Back", shape: "hoodieBack", zone: [16, 15, 28, 38] },
      },
      color: "#1b1b1b",
    },
    tote: {
      label: "Tote bag",
      kind: "garment",
      size: [60, 76],
      icon: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="7" y="14" width="26" height="23"/><path d="M14 14V9q0-5 6-5t6 5v5"/></svg>',
      sides: {
        front: { label: "Front", shape: "tote", zone: [15, 30, 30, 34] },
        back: { label: "Back", shape: "tote", zone: [15, 30, 30, 34] },
      },
      color: "#efe6d2",
      colors: [
        ["Natural", "#efe6d2"],
        ["Black", "#1b1b1b"],
        ["White", "#ffffff"],
        ["Navy", "#1f2a44"],
      ],
    },
  };

  /* ============================ ÉTAT ============================ */
  const S = {
    product: "dtf",
    side: "front",
    layouts: {}, // "dtf:front" -> [items]
    files: [], // fichiers importés
    sel: null, // id de l'élément sélectionné
    zoom: 1,
    ppc: 10, // pixels par cm (après zoom)
    lock: true,
    sent: false,
    opts: {}, // options par produit
  };
  let uid = 1;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const app = $("#cr-app");
  if (!app) return;
  const el = {
    products: $("#cr-products"),
    options: $("#cr-options"),
    drop: $("#cr-drop"),
    file: $("#cr-file"),
    files: $("#cr-files"),
    side: $("#cr-side"),
    viewport: $("#cr-viewport"),
    stage: $("#cr-stage"),
    mockup: $("#cr-mockup"),
    zone: $("#cr-zone"),
    zoneLabel: $("#cr-zone-label"),
    empty: $("#cr-empty"),
    status: $("#cr-status"),
    props: $("#cr-props"),
    pw: $("#p-w"),
    ph: $("#p-h"),
    pr: $("#p-r"),
    lock: $("#p-lock"),
    quality: $("#p-quality"),
    recap: $("#cr-recap"),
    warnings: $("#cr-warnings"),
    price: $("#cr-price"),
    form: $("#cr-form"),
    qty: $("#cr-qty"),
    send: $("#cr-send"),
    progress: $("#cr-progress"),
    msg: $("#cr-msg"),
  };
  const r1 = (n) => Math.round(n * 10) / 10;
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );

  // Options par défaut
  Object.entries(PRODUCTS).forEach(([k, p]) => {
    S.opts[k] =
      p.kind === "sheet"
        ? { ...p.options }
        : { color: p.color, technique: "Let Mabasi advise" };
  });

  /* ============================ GÉOMÉTRIE ============================ */
  const P = () => PRODUCTS[S.product];
  const sides = () =>
    P().kind === "garment" ? Object.keys(P().sides) : ["front"];
  const key = (prod = S.product, side = S.side) => `${prod}:${side}`;
  const items = (k = key()) => (S.layouts[k] ||= []);
  const fileOf = (it) => S.files.find((f) => f.id === it.file);

  // Zone imprimable [x, y, largeur, hauteur] en cm, et taille totale de la scène
  function zone() {
    const p = P(),
      o = S.opts[S.product];
    if (S.product === "dtf") return [0, 0, o.width, o.length];
    if (S.product === "stickers") {
      const [w, h] = o.formats[o.format];
      return [0, 0, w, h];
    }
    return p.sides[S.side].zone;
  }
  function stageSize() {
    const z = zone();
    return P().kind === "sheet" ? [z[2], z[3]] : P().size;
  }
  function aabb(it) {
    const a = (it.rot * Math.PI) / 180,
      c = Math.abs(Math.cos(a)),
      s = Math.abs(Math.sin(a));
    const W = it.w * c + it.h * s,
      H = it.w * s + it.h * c,
      cx = it.x + it.w / 2,
      cy = it.y + it.h / 2;
    return {
      x0: cx - W / 2,
      y0: cy - H / 2,
      x1: cx + W / 2,
      y1: cy + H / 2,
      W,
      H,
    };
  }
  const isOut = (it) => {
    const b = aabb(it),
      z = zone();
    return (
      b.x0 < -0.01 || b.y0 < -0.01 || b.x1 > z[2] + 0.01 || b.y1 > z[3] + 0.01
    );
  };
  const overlap = (a, b, gap = 0) =>
    a.x0 < b.x1 + gap &&
    b.x0 < a.x1 + gap &&
    a.y0 < b.y1 + gap &&
    b.y0 < a.y1 + gap;
  function dpi(it) {
    const f = fileOf(it);
    if (!f || f.vector) return Infinity;
    return Math.round(f.pxW / (it.w / 2.54));
  }
  const quality = (d) =>
    d === Infinity
      ? ["q-vec", "Vector"]
      : d >= 250
        ? ["q-good", `${d} dpi`]
        : d >= 150
          ? ["q-ok", `${d} dpi`]
          : ["q-bad", `${d} dpi`];

  /* ============================ RENDU ============================ */
  function fit() {
    const [W, H] = stageSize();
    const vw = el.viewport.clientWidth - 60,
      vh = el.viewport.clientHeight - 60;
    const base =
      P().kind === "sheet" && S.product === "dtf"
        ? vw / W
        : Math.min(vw / W, vh / H);
    S.base = Math.max(1, base);
    S.zoom = 1;
    apply();
  }
  function apply() {
    S.ppc = S.base * S.zoom;
    const [W, H] = stageSize(),
      z = zone(),
      ppc = S.ppc;
    el.stage.style.width = W * ppc + "px";
    el.stage.style.height = H * ppc + "px";
    Object.assign(el.zone.style, {
      left: z[0] * ppc + "px",
      top: z[1] * ppc + "px",
      width: z[2] * ppc + "px",
      height: z[3] * ppc + "px",
    });
    el.zone.classList.toggle("sheet", P().kind === "sheet");
    if (P().kind === "sheet") {
      const g1 = ppc,
        g10 = ppc * 10;
      el.zone.style.backgroundSize = `${g1}px ${g1}px, ${g1}px ${g1}px, ${g10}px ${g10}px, ${g10}px ${g10}px, 16px 16px`;
    } else el.zone.style.backgroundSize = "";
    el.zoneLabel.textContent =
      P().kind === "sheet"
        ? `${r1(z[2])} × ${r1(z[3])} cm`
        : `Print area ${z[2]} × ${z[3]} cm`;
    renderMockup();
    renderItems();
  }
  function renderMockup() {
    if (P().kind !== "garment") {
      el.mockup.innerHTML = "";
      return;
    }
    const p = P(),
      col = S.opts[S.product].color,
      dark = isDark(col);
    el.mockup.innerHTML = `<svg viewBox="0 0 600 760" style="color:${col}"><g fill="${col}" stroke="${dark ? "#000" : "#9a9a9a"}" stroke-width="3" stroke-linejoin="round">${SHAPES[p.sides[S.side].shape]}</g></svg>`;
    el.zone.style.outlineColor = dark
      ? "rgba(255,255,255,.6)"
      : "rgba(0,0,0,.45)";
    el.zoneLabel.style.color = dark ? "#eee" : "#555";
  }
  function isDark(hex) {
    const n = parseInt(hex.slice(1), 16),
      r = n >> 16,
      g = (n >> 8) & 255,
      b = n & 255;
    return 0.299 * r + 0.587 * g + 0.114 * b < 110;
  }
  function renderItems() {
    $$(".cr-item", el.zone).forEach((n) => n.remove());
    const list = items(),
      ppc = S.ppc;
    list.forEach((it) => {
      const f = fileOf(it);
      if (!f) return;
      const d = document.createElement("div");
      d.className =
        "cr-item" + (it.id === S.sel ? " sel" : "") + (isOut(it) ? " out" : "");
      d.dataset.id = it.id;
      Object.assign(d.style, {
        left: it.x * ppc + "px",
        top: it.y * ppc + "px",
        width: it.w * ppc + "px",
        height: it.h * ppc + "px",
        transform: `rotate(${it.rot}deg)`,
      });
      d.innerHTML = `<img src="${f.url}" alt="${esc(f.name)}"><span class="h h-resize" data-h="resize"></span><span class="h h-rotate" data-h="rotate"></span><span class="size-tag">${r1(it.w)} × ${r1(it.h)} cm</span>`;
      el.zone.appendChild(d);
    });
    el.empty.hidden = list.length > 0;
    updateProps();
    updateStatus();
    updateSummary();
  }
  function moveNode(it) {
    const n = $(`.cr-item[data-id="${it.id}"]`, el.zone);
    if (!n) return;
    const ppc = S.ppc;
    Object.assign(n.style, {
      left: it.x * ppc + "px",
      top: it.y * ppc + "px",
      width: it.w * ppc + "px",
      height: it.h * ppc + "px",
      transform: `rotate(${it.rot}deg)`,
    });
    n.classList.toggle("out", isOut(it));
    $(".size-tag", n).textContent = `${r1(it.w)} × ${r1(it.h)} cm`;
    updateProps();
    updateStatus();
  }

  /* ============================ PRODUITS & OPTIONS ============================ */
  function renderProducts() {
    el.products.innerHTML = Object.entries(PRODUCTS)
      .map(
        ([k, p]) =>
          `<button type="button" class="cr-product" role="radio" aria-checked="${k === S.product}" data-p="${k}">${p.icon}${p.label}</button>`,
      )
      .join("");
  }
  el.products.addEventListener("click", (e) => {
    const b = e.target.closest("[data-p]");
    if (!b || b.dataset.p === S.product) return;
    const prev = items();
    S.product = b.dataset.p;
    S.side = "front";
    S.sel = null;
    // On reprend les designs du produit précédent si le nouveau est vide
    if (!items().length && prev.length) {
      const seen = new Set(); // un seul exemplaire par fichier (pas les copies de la planche)
      prev
        .filter((it) => !seen.has(it.file) && seen.add(it.file))
        .forEach((it) => {
          const c = { ...it, id: uid++, rot: 0 };
          items().push(c);
          fitInside(c);
          if (P().kind === "garment") {
            // empilés et centrés dans la zone
            const z = zone(),
              y = items()
                .slice(0, -1)
                .reduce((m, o) => Math.max(m, o.y + o.h + 1), 2);
            c.x = (z[2] - c.w) / 2;
            c.y = y;
            fitInside(c);
          }
        });
      if (P().kind === "sheet") arrange(false);
    }
    renderProducts();
    renderOptions();
    renderSides();
    fit();
  });

  function renderOptions() {
    const p = P(),
      o = S.opts[S.product];
    let h = "";
    if (S.product === "dtf") {
      h += `<label>${tr("create.sheet_length")}<select data-o="length">${p.options.lengths.map((l) => `<option value="${l}"${l === o.length ? " selected" : ""}>56 × ${l} cm</option>`).join("")}</select></label>`;
    } else if (S.product === "stickers") {
      h += `<label>${tr("create.sum_format")}<select data-o="format">${Object.keys(o.formats)
        .map((f) => `<option${f === o.format ? " selected" : ""}>${f}</option>`)
        .join("")}</select></label>`;
      h += `<label>${tr("create.sum_finish")}<select data-o="finish">${o.finishes.map((f) => `<option${f === o.finish ? " selected" : ""}>${f}</option>`).join("")}</select></label>`;
      h += `<label>${tr("create.sum_cut")}<select data-o="cut">${o.cuts.map((f) => `<option${f === o.cut ? " selected" : ""}>${f}</option>`).join("")}</select></label>`;
    } else {
      const cols = p.colors || COLORS;
      h += `<div><span style="font-size:12px;font-weight:600">${tr("create.sum_colour")}: <span id="cr-colname">${(cols.find((c) => c[1] === o.color) || ["Custom"])[0]}</span></span>
        <div class="cr-swatches" role="radiogroup" aria-label="${tr("create.sum_colour")}">${cols.map(([n, c]) => `<button type="button" class="cr-swatch" role="radio" aria-checked="${c === o.color}" aria-label="${n}" title="${n}" data-color="${c}" style="background:${c}"></button>`).join("")}</div></div>`;
      h += `<label>${tr("create.sum_technique")}<select data-o="technique">${["Let Mabasi advise", "Screen printing", "DTF transfer", "Embroidery"].map((t) => `<option${t === o.technique ? " selected" : ""}>${t}</option>`).join("")}</select></label>`;
      h += `<small>${tr("create.garment_note")}</small>`;
    }
    if (p.note) h += `<small>${tr("create.dtf_note")}</small>`;
    el.options.innerHTML = h;
    renderQty();
  }
  el.options.addEventListener("change", (e) => {
    const s = e.target.closest("[data-o]");
    if (!s) return;
    const o = S.opts[S.product];
    o[s.dataset.o] = s.dataset.o === "length" ? +s.value : s.value;
    if (["length", "format"].includes(s.dataset.o)) fit();
    else updateSummary();
  });
  el.options.addEventListener("click", (e) => {
    const b = e.target.closest("[data-color]");
    if (!b) return;
    S.opts[S.product].color = b.dataset.color;
    $$(".cr-swatch", el.options).forEach((x) =>
      x.setAttribute("aria-checked", String(x === b)),
    );
    $("#cr-colname").textContent = b.title;
    renderMockup();
    updateSummary();
  });

  function renderSides() {
    const p = P();
    app.classList.toggle("is-sheet", p.kind === "sheet");
    el.side.innerHTML =
      p.kind === "garment"
        ? sides()
            .map(
              (s) =>
                `<button type="button" role="tab" aria-selected="${s === S.side}" data-side="${s}">${p.sides[s].label}${items(key(S.product, s)).length ? " •" : ""}</button>`,
            )
            .join("")
        : `<strong style="font-size:13px">${p.label}</strong>`;
  }
  el.side.addEventListener("click", (e) => {
    const b = e.target.closest("[data-side]");
    if (!b) return;
    S.side = b.dataset.side;
    S.sel = null;
    renderSides();
    apply();
  });

  function renderQty() {
    if (P().kind === "garment") {
      const sizes =
        S.product === "tote" ? null : ["XS", "S", "M", "L", "XL", "XXL"];
      el.qty.innerHTML = sizes
        ? `<label>${tr("create.qty_sizes")}</label><div class="cr-sizes">${sizes.map((s) => `<label>${s}<input type="number" min="0" step="1" name="qty_${s}" value="0"></label>`).join("")}</div>`
        : `<label>${tr("create.qty")}<input type="number" min="1" step="1" name="qty_total" value="10"></label>`;
    } else {
      el.qty.innerHTML = `<label>${tr("create.qty_sheets")}<input type="number" min="1" step="1" name="qty_total" value="1"></label>`;
    }
  }
  el.qty.addEventListener("input", updateSummary);

  /* ============================ FICHIERS ============================ */
  el.file.addEventListener("change", () => {
    addFiles(el.file.files);
    el.file.value = "";
  });
  ["dragenter", "dragover"].forEach((t) =>
    el.drop.addEventListener(t, (e) => {
      e.preventDefault();
      el.drop.classList.add("drag");
    }),
  );
  ["dragleave", "drop"].forEach((t) =>
    el.drop.addEventListener(t, (e) => {
      e.preventDefault();
      el.drop.classList.remove("drag");
    }),
  );
  el.drop.addEventListener("drop", (e) => addFiles(e.dataTransfer.files));
  // Glisser un fichier directement sur le plan de travail
  el.viewport.addEventListener("dragover", (e) => e.preventDefault());
  el.viewport.addEventListener("drop", (e) => {
    e.preventDefault();
    addFiles(e.dataTransfer.files);
  });
  // Coller une image (Ctrl+V)
  document.addEventListener("paste", (e) => {
    const imgs = [...(e.clipboardData?.files || [])].filter((f) =>
      f.type.startsWith("image/"),
    );
    if (imgs.length) addFiles(imgs);
  });

  async function addFiles(list) {
    for (const f of [...list]) {
      if (S.files.length >= CONFIG.maxFiles) {
        flash(`Maximum ${CONFIG.maxFiles} files.`, true);
        break;
      }
      if (f.size > CONFIG.maxFileMB * 1048576) {
        flash(`${f.name}: file too large (max ${CONFIG.maxFileMB} MB).`, true);
        continue;
      }
      const ext = (f.name.split(".").pop() || "").toLowerCase();
      const rec = {
        id: uid++,
        name: f.name,
        size: f.size,
        type: f.type,
        blob: f,
        placeable: false,
        vector: ext === "svg",
      };
      if (
        ["png", "jpg", "jpeg", "webp", "svg"].includes(ext) ||
        /^image\/(png|jpeg|webp|svg\+xml)$/.test(f.type)
      ) {
        try {
          rec.url = await readURL(f);
          const img = await loadImg(rec.url);
          rec.img = img;
          rec.pxW = img.naturalWidth || 1000;
          rec.pxH = img.naturalHeight || 1000;
          if (rec.vector && (!img.naturalWidth || !img.naturalHeight)) {
            const vb = await svgRatio(f);
            rec.pxW = 1000;
            rec.pxH = Math.round(1000 / vb);
          }
          rec.placeable = true;
          rec.hasWhite = !rec.vector && (await hasWhiteBackground(img));
        } catch {
          flash(`${f.name}: could not be read.`, true);
          continue;
        }
      }
      S.files.push(rec);
      if (rec.placeable) place(rec);
    }
    renderFiles();
    renderItems();
    renderSides();
  }
  const readURL = (f) =>
    new Promise((ok, ko) => {
      const r = new FileReader();
      r.onload = () => ok(r.result);
      r.onerror = ko;
      r.readAsDataURL(f);
    });
  const loadImg = (src) =>
    new Promise((ok, ko) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = ko;
      i.src = src;
    });
  async function svgRatio(f) {
    const t = await f.text(),
      m = t.match(
        /viewBox=["']\s*[\d.-]+[ ,]+[\d.-]+[ ,]+([\d.]+)[ ,]+([\d.]+)/i,
      );
    return m ? +m[1] / +m[2] : 1;
  }
  // Détecte un fond blanc opaque (coins blancs) → on propose de le retirer
  async function hasWhiteBackground(img) {
    const c = document.createElement("canvas"),
      w = (c.width = 40),
      h = (c.height = Math.max(
        1,
        Math.round((40 * img.naturalHeight) / img.naturalWidth),
      ));
    const x = c.getContext("2d");
    x.drawImage(img, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data,
      px = (i, j) => {
        const k = (j * w + i) * 4;
        return d[k + 3] > 250 && d[k] > 235 && d[k + 1] > 235 && d[k + 2] > 235;
      };
    return px(0, 0) && px(w - 1, 0) && px(0, h - 1) && px(w - 1, h - 1);
  }
  // Retire le blanc en partant des bords (remplissage), pour ne pas trouer l'intérieur du logo
  async function removeWhite(rec) {
    const c = document.createElement("canvas");
    c.width = rec.pxW;
    c.height = rec.pxH;
    const x = c.getContext("2d");
    x.drawImage(rec.img, 0, 0);
    const im = x.getImageData(0, 0, c.width, c.height),
      d = im.data,
      W = c.width,
      H = c.height;
    const seen = new Uint8Array(W * H),
      stack = [];
    const white = (p) =>
      d[p * 4 + 3] > 0 &&
      d[p * 4] > 225 &&
      d[p * 4 + 1] > 225 &&
      d[p * 4 + 2] > 225;
    for (let i = 0; i < W; i++) stack.push(i, (H - 1) * W + i);
    for (let j = 0; j < H; j++) stack.push(j * W, j * W + W - 1);
    while (stack.length) {
      const p = stack.pop();
      if (seen[p]) continue;
      seen[p] = 1;
      if (!white(p)) continue;
      const lum = (d[p * 4] + d[p * 4 + 1] + d[p * 4 + 2]) / 3;
      d[p * 4 + 3] = lum > 245 ? 0 : Math.round((255 * (245 - lum)) / 20); // bord adouci
      const i = p % W,
        j = (p / W) | 0;
      if (i > 0) stack.push(p - 1);
      if (i < W - 1) stack.push(p + 1);
      if (j > 0) stack.push(p - W);
      if (j < H - 1) stack.push(p + W);
    }
    x.putImageData(im, 0, 0);
    const blob = await new Promise((ok) => c.toBlob(ok, "image/png"));
    rec.original = rec.original || rec.blob;
    rec.blob = new File(
      [blob],
      rec.name.replace(/\.\w+$/, "") + "-transparent.png",
      { type: "image/png" },
    );
    rec.url = c.toDataURL("image/png");
    rec.img = await loadImg(rec.url);
    rec.hasWhite = false;
    rec.whiteRemoved = true;
    renderFiles();
    renderItems();
  }

  function renderFiles() {
    el.files.innerHTML = S.files
      .map((f) => {
        const used = Object.values(S.layouts)
          .flat()
          .filter((it) => it.file === f.id).length;
        const q = f.placeable
          ? f.vector
            ? '<span class="badge-q q-vec">Vector</span>'
            : `${f.pxW}×${f.pxH}px`
          : "Attachment (not previewed)";
        return `<li class="cr-file">
        ${f.placeable ? `<img class="thumb" src="${f.url}" alt="">` : '<span class="thumb" style="display:grid;place-items:center;font-size:10px">FILE</span>'}
        <span><span class="name" title="${esc(f.name)}">${esc(f.name)}</span><br><span class="meta">${q} · ${(f.size / 1048576).toFixed(1)} MB${used ? ` · used ${used}×` : ""}</span>
        ${f.hasWhite ? '<br><span class="meta" style="color:#b26a00">White background detected</span>' : ""}${f.whiteRemoved ? '<br><span class="meta" style="color:#2e7d32">White background removed</span>' : ""}</span>
        <span class="tools">
          ${f.placeable ? `<button type="button" data-f="add" data-id="${f.id}">+ Add</button>` : ""}
          ${f.hasWhite ? `<button type="button" data-f="white" data-id="${f.id}">Remove white</button>` : ""}
          <button type="button" data-f="rm" data-id="${f.id}" aria-label="Remove ${esc(f.name)}">✕</button>
        </span></li>`;
      })
      .join("");
  }
  el.files.addEventListener("click", (e) => {
    const b = e.target.closest("[data-f]");
    if (!b) return;
    const f = S.files.find((x) => x.id === +b.dataset.id);
    if (!f) return;
    if (b.dataset.f === "add") {
      place(f);
      renderFiles();
      renderItems();
      renderSides();
    }
    if (b.dataset.f === "white") {
      b.disabled = true;
      b.textContent = "…";
      removeWhite(f);
    }
    if (b.dataset.f === "rm") {
      S.files = S.files.filter((x) => x !== f);
      Object.keys(S.layouts).forEach(
        (k) => (S.layouts[k] = S.layouts[k].filter((it) => it.file !== f.id)),
      );
      S.sel = null;
      renderFiles();
      renderItems();
      renderSides();
    }
  });

  /* ============================ PLACEMENT ============================ */
  function place(f) {
    const z = zone(),
      ratio = f.pxH / f.pxW;
    let w =
      P().kind === "sheet"
        ? Math.min(10, z[2] * 0.8)
        : Math.min(z[2] * 0.8, 25);
    if (S.product === "stickers") w = Math.min(7, z[2] * 0.6);
    let h = w * ratio;
    if (h > z[3] * 0.8) {
      h = z[3] * 0.8;
      w = h / ratio;
    }
    const it = {
      id: uid++,
      file: f.id,
      x: 0,
      y: 0,
      w: r1(w),
      h: r1(h),
      rot: 0,
    };
    if (P().kind === "sheet") {
      const spot = freeSpot(it);
      if (spot) {
        it.x = spot.x;
        it.y = spot.y;
      } else {
        it.x = (z[2] - it.w) / 2;
        it.y = (z[3] - it.h) / 2;
        flash(
          "The sheet is full – choose a longer sheet or make designs smaller.",
        );
      }
    } else {
      it.x = (z[2] - it.w) / 2;
      it.y = Math.min(2, (z[3] - it.h) / 2);
    }
    items().push(it);
    S.sel = it.id;
  }
  // Cherche la première place libre (balayage tous les 0.5 cm)
  function freeSpot(it) {
    const z = zone(),
      g = P().gap || 0,
      others = items().map(aabb);
    for (let y = 0; y + it.h <= z[3] + 1e-6; y += 0.5)
      for (let x = 0; x + it.w <= z[2] + 1e-6; x += 0.5) {
        const b = { x0: x, y0: y, x1: x + it.w, y1: y + it.h };
        if (!others.some((o) => overlap(b, o, g - 1e-6))) return { x, y };
      }
    return null;
  }
  function fitInside(it) {
    const z = zone();
    const k = Math.min(1, (z[2] * 0.95) / it.w, (z[3] * 0.95) / it.h);
    it.w = r1(it.w * k);
    it.h = r1(it.h * k);
    const b = aabb(it);
    it.x += Math.max(0, -b.x0) - Math.max(0, b.x1 - z[2]);
    it.y += Math.max(0, -b.y0) - Math.max(0, b.y1 - z[3]);
  }
  // Rangement automatique en rangées (planche DTF / stickers)
  function arrange(notify = true) {
    const z = zone(),
      g = P().gap || 0,
      list = items();
    list.forEach((it) => {
      if (it.w > z[2] && it.h <= z[2]) it.rot = 90;
      else if (it.rot % 90) it.rot = 0;
    });
    const sorted = [...list].sort((a, b) => aabb(b).H - aabb(a).H);
    let x = 0,
      y = 0,
      rowH = 0;
    sorted.forEach((it) => {
      const b = aabb(it);
      if (x > 0 && x + b.W > z[2] + 1e-6) {
        x = 0;
        y += rowH + g;
        rowH = 0;
      }
      it.x = x + b.W / 2 - it.w / 2;
      it.y = y + b.H / 2 - it.h / 2;
      x += b.W + g;
      rowH = Math.max(rowH, b.H);
    });
    renderItems();
    if (notify)
      flash(
        usedLength() > z[3]
          ? "Some designs don't fit – choose a longer sheet."
          : "Designs arranged ✓",
      );
  }
  function usedLength() {
    return items().reduce((m, it) => Math.max(m, aabb(it).y1), 0);
  }

  /* ============================ INTERACTIONS ============================ */
  let drag = null;
  el.zone.addEventListener("pointerdown", (e) => {
    const n = e.target.closest(".cr-item");
    if (!n) return;
    e.preventDefault();
    const it = items().find((i) => i.id === +n.dataset.id);
    if (!it) return;
    if (S.sel !== it.id) {
      S.sel = it.id;
      $$(".cr-item", el.zone).forEach((x) =>
        x.classList.toggle("sel", x === n),
      );
      updateProps();
    }
    n.setPointerCapture(e.pointerId);
    const r = el.zone.getBoundingClientRect();
    drag = {
      it,
      n,
      mode: e.target.dataset.h || "move",
      sx: e.clientX,
      sy: e.clientY,
      o: { ...it },
      zr: r,
    };
  });
  el.zone.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const { it, o, mode } = drag,
      ppc = S.ppc;
    const dx = (e.clientX - drag.sx) / ppc,
      dy = (e.clientY - drag.sy) / ppc;
    if (mode === "move") {
      it.x = o.x + dx;
      it.y = o.y + dy;
      snapToZone(it);
    } else if (mode === "resize") {
      const a = (o.rot * Math.PI) / 180;
      const lx = dx * Math.cos(a) + dy * Math.sin(a),
        ly = -dx * Math.sin(a) + dy * Math.cos(a);
      let w = Math.max(0.5, o.w + lx),
        h = Math.max(0.5, o.h + ly);
      if (S.lock) {
        const k = Math.max(w / o.w, h / o.h);
        w = o.w * k;
        h = o.h * k;
      }
      // on garde le centre de l'ancien coin opposé
      const cx =
        o.x +
        o.w / 2 +
        ((w - o.w) / 2) * Math.cos(a) -
        ((h - o.h) / 2) * Math.sin(a);
      const cy =
        o.y +
        o.h / 2 +
        ((w - o.w) / 2) * Math.sin(a) +
        ((h - o.h) / 2) * Math.cos(a);
      it.w = w;
      it.h = h;
      it.x = cx - w / 2;
      it.y = cy - h / 2;
    } else if (mode === "rotate") {
      const cx = drag.zr.left + (o.x + o.w / 2) * ppc,
        cy = drag.zr.top + (o.y + o.h / 2) * ppc;
      let ang =
        (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI + 90;
      if (e.shiftKey) ang = Math.round(ang / 15) * 15;
      else {
        const m = Math.round(ang / 90) * 90;
        if (Math.abs(ang - m) < 4) ang = m;
      }
      it.rot = Math.round(((ang % 360) + 360) % 360);
    }
    moveNode(it);
  });
  const endDrag = () => {
    if (drag) {
      const it = drag.it;
      it.x = r1(it.x * 10) / 10;
      it.y = r1(it.y * 10) / 10;
      it.w = r1(it.w);
      it.h = r1(it.h);
      drag = null;
      renderItems();
    }
  };
  el.zone.addEventListener("pointerup", endDrag);
  el.zone.addEventListener("pointercancel", endDrag);
  // Aimantation aux bords et au centre de la zone (0.4 cm)
  function snapToZone(it) {
    const z = zone(),
      b = aabb(it),
      t = 0.4;
    const cx = (b.x0 + b.x1) / 2,
      cy = (b.y0 + b.y1) / 2;
    if (Math.abs(b.x0) < t) it.x -= b.x0;
    else if (Math.abs(b.x1 - z[2]) < t) it.x -= b.x1 - z[2];
    else if (Math.abs(cx - z[2] / 2) < t) it.x -= cx - z[2] / 2;
    if (Math.abs(b.y0) < t) it.y -= b.y0;
    else if (Math.abs(b.y1 - z[3]) < t) it.y -= b.y1 - z[3];
    else if (P().kind === "garment" && Math.abs(cy - z[3] / 2) < t)
      it.y -= cy - z[3] / 2;
  }
  // Clic dans le vide = désélection
  el.viewport.addEventListener("pointerdown", (e) => {
    if (!e.target.closest(".cr-item")) {
      S.sel = null;
      $$(".cr-item.sel", el.zone).forEach((x) => x.classList.remove("sel"));
      updateProps();
    }
  });

  // Clavier
  el.viewport.addEventListener("keydown", (e) => {
    const it = selected();
    if (!it) return;
    const step = e.shiftKey ? 1 : 0.1;
    const mv = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }[e.key];
    if (mv) {
      e.preventDefault();
      it.x = r1((it.x + mv[0]) * 10) / 10;
      it.y = r1((it.y + mv[1]) * 10) / 10;
      moveNode(it);
      updateSummary();
    }
    if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      act("del");
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d") {
      e.preventDefault();
      act("dup");
    }
  });

  // Zoom
  $$("[data-zoom]").forEach((b) =>
    b.addEventListener("click", () => {
      const z = +b.dataset.zoom;
      if (z === 0) fit();
      else {
        S.zoom = Math.min(8, Math.max(0.25, S.zoom * (z > 0 ? 1.25 : 0.8)));
        apply();
      }
    }),
  );
  el.viewport.addEventListener(
    "wheel",
    (e) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      S.zoom = Math.min(8, Math.max(0.25, S.zoom * (e.deltaY < 0 ? 1.1 : 0.9)));
      apply();
    },
    { passive: false },
  );
  let rz;
  addEventListener("resize", () => {
    clearTimeout(rz);
    rz = setTimeout(fit, 150);
  });

  /* ============================ PROPRIÉTÉS ============================ */
  const selected = () => items().find((i) => i.id === S.sel);
  function updateProps() {
    const it = selected();
    el.props.hidden = !it;
    if (!it) return;
    if (document.activeElement !== el.pw) el.pw.value = r1(it.w);
    if (document.activeElement !== el.ph) el.ph.value = r1(it.h);
    if (document.activeElement !== el.pr) el.pr.value = Math.round(it.rot);
    const d = dpi(it),
      [cls, txt] = quality(d);
    el.quality.innerHTML =
      `Print quality at this size: <span class="badge-q ${cls}">${txt}</span> ` +
      (d === Infinity
        ? "Perfect, vector files can be scaled freely."
        : d >= 250
          ? "Great."
          : d >= 150
            ? "OK – slight softness possible."
            : "Too low – the print will look blurry. Make it smaller or send a bigger file.") +
      (isOut(it)
        ? ' <strong style="color:#c62828">· Outside the print area!</strong>'
        : "");
  }
  el.lock.addEventListener("click", () => {
    S.lock = !S.lock;
    el.lock.setAttribute("aria-pressed", String(S.lock));
  });
  const onDim = (which) => () => {
    const it = selected();
    if (!it) return;
    const v = parseFloat((which === "w" ? el.pw : el.ph).value);
    if (!(v >= 0.5)) return;
    const cx = it.x + it.w / 2,
      cy = it.y + it.h / 2,
      ratio = it.h / it.w;
    if (which === "w") {
      it.w = v;
      if (S.lock) it.h = r1(v * ratio);
    } else {
      it.h = v;
      if (S.lock) it.w = r1(v / ratio);
    }
    it.x = cx - it.w / 2;
    it.y = cy - it.h / 2;
    moveNode(it);
    updateSummary();
  };
  el.pw.addEventListener("input", onDim("w"));
  el.ph.addEventListener("input", onDim("h"));
  el.pr.addEventListener("input", () => {
    const it = selected();
    if (!it) return;
    it.rot = ((+el.pr.value % 360) + 360) % 360;
    moveNode(it);
    updateSummary();
  });
  $$("[data-act]").forEach((b) =>
    b.addEventListener("click", () => act(b.dataset.act)),
  );

  function act(a) {
    const it = selected();
    if (!it) return;
    const list = items(),
      z = zone();
    if (a === "rot90") {
      it.rot = (it.rot + 90) % 360;
    }
    if (a === "center") {
      it.x = (z[2] - it.w) / 2;
      if (P().kind === "garment") it.y = Math.min(it.y, (z[3] - it.h) / 2);
      else it.y = (z[3] - it.h) / 2;
    }
    if (a === "dup") {
      const c = { ...it, id: uid++ };
      if (P().kind === "sheet") {
        const s = freeSpot(c);
        if (s) {
          c.x = s.x;
          c.y = s.y;
        } else {
          c.x += 1;
          c.y += 1;
          flash("No free space left on the sheet.");
        }
      } else {
        c.x += 1;
        c.y += 1;
      }
      list.push(c);
      S.sel = c.id;
    }
    if (a === "fill") {
      let n = 0;
      while (n < 400) {
        const c = { ...it, id: uid++ };
        const s = freeSpot(c);
        if (!s) break;
        c.x = s.x;
        c.y = s.y;
        list.push(c);
        n++;
      }
      flash(n ? `${n} copies added ✓` : "No free space left on the sheet.");
    }
    if (a === "front") {
      list.splice(list.indexOf(it), 1);
      list.push(it);
    }
    if (a === "del") {
      list.splice(list.indexOf(it), 1);
      S.sel = null;
    }
    renderItems();
    renderFiles();
    renderSides();
  }
  $("#cr-arrange").addEventListener("click", () => arrange(true));
  $("#cr-clear").addEventListener("click", () => {
    if (items().length && confirmClear()) {
      S.layouts[key()] = [];
      S.sel = null;
      renderItems();
      renderFiles();
    }
  });
  function confirmClear() {
    return window.confirm
      ? window.confirm("Remove all designs from this sheet?")
      : true;
  }

  /* ============================ STATUT & RÉCAP ============================ */
  function updateStatus() {
    const z = zone(),
      list = items();
    if (P().kind === "sheet") {
      const used = usedLength(),
        area = list.reduce((s, it) => s + it.w * it.h, 0);
      el.status.textContent = list.length
        ? `${list.length} design${list.length > 1 ? "s" : ""} · used length ${r1(used)} cm of ${r1(z[3])} cm · coverage ${Math.round((area / (z[2] * z[3])) * 100)}%`
        : "";
    } else
      el.status.textContent = list.length
        ? `${list.length} design${list.length > 1 ? "s" : ""} on the ${P().sides[S.side].label.toLowerCase()}`
        : "";
  }
  function allSides() {
    return sides()
      .map((s) => ({ side: s, items: items(key(S.product, s)) }))
      .filter((x) => x.items.length);
  }
  function warnings() {
    const w = [],
      prod = P();
    allSides().forEach(({ side, items: list }) => {
      const label =
        prod.kind === "garment"
          ? ` (${prod.sides[side].label.toLowerCase()})`
          : "";
      const out = list.filter(isOutSide(side)).length;
      if (out)
        w.push([
          "err",
          `${out} design${out > 1 ? "s are" : " is"} outside the print area${label}.`,
        ]);
      const low = list.filter((it) => dpi(it) < 150).length;
      if (low)
        w.push([
          "err",
          `${low} design${low > 1 ? "s have" : " has"} a low resolution${label} – it may print blurry.`,
        ]);
      const mid = list.filter((it) => dpi(it) >= 150 && dpi(it) < 250).length;
      if (mid)
        w.push([
          "",
          `${mid} design${mid > 1 ? "s are" : " is"} at medium resolution${label}.`,
        ]);
      if (prod.kind === "sheet") {
        const bs = list.map(aabb);
        let ov = 0;
        for (let i = 0; i < bs.length; i++)
          for (let j = i + 1; j < bs.length; j++)
            if (overlap(bs[i], bs[j], (prod.gap || 0) - 0.05)) ov++;
        if (ov)
          w.push([
            "",
            `Some designs are too close (keep ${prod.gap * 10} mm between them). Try “Auto-arrange”.`,
          ]);
      }
    });
    if (
      S.files.some(
        (f) =>
          f.hasWhite &&
          Object.values(S.layouts)
            .flat()
            .some((it) => it.file === f.id),
      )
    )
      w.push([
        "",
        "A file has a white background: it will be printed white. Use “Remove white” if it should be transparent.",
      ]);
    return w;
  }
  const isOutSide = (side) => (it) => {
    const keep = S.side;
    S.side = side;
    const r = isOut(it);
    S.side = keep;
    return r;
  };

  function updateSummary() {
    const p = P(),
      o = S.opts[S.product],
      z = zone();
    const rows = [[tr("create.sum_product"), p.label]];
    if (S.product === "dtf")
      rows.push(
        [tr("create.sum_sheet"), `56 × ${o.length} cm`],
        [tr("create.sum_used"), `${r1(usedLength())} cm`],
      );
    if (S.product === "stickers")
      rows.push(
        [tr("create.sum_format"), `${o.format} (${z[2]} × ${z[3]} cm)`],
        [tr("create.sum_finish"), o.finish],
        [tr("create.sum_cut"), o.cut.split(" (")[0]],
      );
    if (p.kind === "garment") {
      const cols = p.colors || COLORS;
      rows.push(
        [tr("create.sum_colour"), (cols.find((c) => c[1] === o.color) || ["Custom"])[0]],
        [tr("create.sum_technique"), o.technique],
        [
          tr("create.sum_sides"),
          allSides()
            .map((s) => p.sides[s.side].label)
            .join(" + ") || "–",
        ],
      );
    }
    rows.push([
      tr("create.sum_designs"),
      String(allSides().reduce((n, s) => n + s.items.length, 0)),
    ]);
    const q = qty();
    rows.push([tr("create.sum_qty"), q ? String(q) : "–"]);
    el.recap.innerHTML = rows
      .map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`)
      .join("");
    const w = warnings();
    el.warnings.innerHTML = w.length
      ? w.map(([c, t]) => `<li class="${c}">${t}</li>`).join("")
      : allSides().length
        ? '<li class="ok">Looks good! We check every file before printing.</li>'
        : "";
    el.price.innerHTML = priceText(q);
  }
  function qty() {
    if (P().kind === "garment" && S.product !== "tote")
      return $$('input[name^="qty_"]', el.qty).reduce(
        (s, i) => s + (+i.value || 0),
        0,
      );
    return +($('input[name="qty_total"]', el.qty)?.value || 0);
  }
  function priceText(q) {
    const pr = CONFIG.pricing;
    if (!pr.show)
      return `${tr("create.price_label")}: <strong>${tr("create.price_on_quote")}</strong><br><small>${tr("create.price_quote_note")}</small>`;
    let total = null;
    if (S.product === "dtf")
      total =
        Math.max(pr.dtfMinimum, (S.opts.dtf.length / 100) * pr.dtfPerMeter) *
        (q || 1);
    if (S.product === "stickers")
      total = (pr.stickerSheet[S.opts.stickers.format] || 0) * (q || 1);
    if (total === null) return `${tr("create.price_label")}: <strong>${tr("create.price_on_quote")}</strong>`;
    return `${tr("create.price_estimated")}: <strong>${pr.currency} ${total.toFixed(2)}</strong><br><small>${tr("create.price_vat_note")}</small>`;
  }

  /* ============================ EXPORT ============================ */
  // Aperçu PNG (pour l'e-mail) d'une face
  async function previewPNG(side) {
    const keep = S.side;
    S.side = side;
    const [W, H] = stageSize(),
      z = zone(),
      k = Math.min(1600 / W, 1600 / H),
      c = document.createElement("canvas");
    c.width = Math.round(W * k);
    c.height = Math.round(H * k);
    const x = c.getContext("2d");
    x.fillStyle = "#fff";
    x.fillRect(0, 0, c.width, c.height);
    if (P().kind === "garment") {
      const col = S.opts[S.product].color;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 760" width="${c.width}" height="${c.height}" style="color:${col}"><g fill="${col}" stroke="${isDark(col) ? "#000" : "#9a9a9a"}" stroke-width="3">${SHAPES[P().sides[side].shape]}</g></svg>`;
      x.drawImage(
        await loadImg(
          "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg),
        ),
        0,
        0,
        c.width,
        c.height,
      );
      x.setLineDash([8, 6]);
      x.strokeStyle = isDark(col) ? "#ddd" : "#777";
      x.strokeRect(z[0] * k, z[1] * k, z[2] * k, z[3] * k);
      x.setLineDash([]);
    } else {
      x.strokeStyle = "#999";
      x.strokeRect(0.5, 0.5, c.width - 1, c.height - 1);
    }
    for (const it of items(key(S.product, side))) {
      const f = fileOf(it);
      if (!f) continue;
      x.save();
      x.translate((z[0] + it.x + it.w / 2) * k, (z[1] + it.y + it.h / 2) * k);
      x.rotate((it.rot * Math.PI) / 180);
      x.drawImage(f.img, (-it.w / 2) * k, (-it.h / 2) * k, it.w * k, it.h * k);
      x.restore();
    }
    S.side = keep;
    return new Promise((ok) => c.toBlob(ok, "image/png"));
  }
  // Fichier de production SVG à l'échelle réelle (mm), images originales intégrées
  function productionSVG(side) {
    const keep = S.side;
    S.side = side;
    const z = zone(),
      list = items(key(S.product, side));
    // chaque image n'est intégrée qu'une fois (<defs>), puis réutilisée avec <use>
    const used = [...new Set(list.map((it) => it.file))];
    const defs = used
      .map(
        (id) =>
          `<image id="f${id}" href="${S.files.find((f) => f.id === id).url}" width="1" height="1" preserveAspectRatio="none"/>`,
      )
      .join("\n    ");
    const imgs = list
      .map((it) => {
        const f = fileOf(it),
          x = it.x * 10,
          y = it.y * 10,
          w = it.w * 10,
          h = it.h * 10;
        return `<use href="#f${f.id}" transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${it.rot} ${(w / 2).toFixed(2)} ${(h / 2).toFixed(2)}) scale(${w.toFixed(2)} ${h.toFixed(2)})"><title>${esc(f.name)}</title></use>`;
      })
      .join("\n  ");
    S.side = keep;
    return new Blob(
      [
        `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${z[2] * 10}mm" height="${z[3] * 10}mm" viewBox="0 0 ${z[2] * 10} ${z[3] * 10}">
  <!-- Mabasi – ${esc(P().label)} – ${side} – zone ${z[2]} x ${z[3]} cm – généré par mabasi.com/create -->
  <defs>
    ${defs}
  </defs>
  ${imgs}
</svg>`,
      ],
      { type: "image/svg+xml" },
    );
  }

  /* ============================ ENVOI ============================ */
  el.form.addEventListener("submit", async (e) => {
    e.preventDefault();
    el.msg.className = "cr-msg";
    el.msg.textContent = "";
    const fd = new FormData(el.form);
    const errs = [];
    if (!allSides().length && !S.files.some((f) => !f.placeable))
      errs.push("add at least one design");
    if (!fd.get("name")) errs.push("your name");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(fd.get("email") || ""))
      errs.push("a valid email");
    if (!qty()) errs.push("a quantity");
    if (!fd.get("terms")) errs.push("accept the terms & conditions");
    if (errs.length) {
      el.msg.className = "cr-msg err";
      el.msg.textContent = "Please " + errs.join(", ") + ".";
      return;
    }
    if (
      warnings().some(([c]) => c === "err") &&
      !window.confirm(
        "Some designs have problems (see the summary). Send anyway? We will contact you.",
      )
    )
      return;

    el.send.disabled = true;
    el.send.textContent = "Preparing files…";
    try {
      const p = P(),
        o = S.opts[S.product];
      const order = {
        product: S.product,
        productLabel: p.label,
        options:
          S.product === "dtf"
            ? { sheet: `56 x ${o.length} cm`, usedLength: r1(usedLength()) }
            : S.product === "stickers"
              ? {
                  format: o.format,
                  size: zone().slice(2).join(" x ") + " cm",
                  finish: o.finish,
                  cut: o.cut,
                }
              : {
                  colour:
                    ((p.colors || COLORS).find((c) => c[1] === o.color) || [
                      "Custom",
                    ])[0] + ` (${o.color})`,
                  technique: o.technique,
                },
        quantity: qty(),
        sizes: Object.fromEntries(
          $$('input[name^="qty_"]', el.qty).map((i) => [
            i.name.replace("qty_", ""),
            +i.value || 0,
          ]),
        ),
        sides: allSides().map(({ side, items: list }) => {
          const keep = S.side;
          S.side = side;
          const z = zone();
          S.side = keep;
          return {
            side,
            area: `${z[2]} x ${z[3]} cm`,
            items: list.map((it) => ({
              file: fileOf(it).name,
              x_cm: r1(it.x),
              y_cm: r1(it.y),
              width_cm: r1(it.w),
              height_cm: r1(it.h),
              rotation: it.rot,
              dpi: dpi(it) === Infinity ? "vector" : dpi(it),
            })),
          };
        }),
        warnings: warnings().map((w) => w[1]),
        files: S.files.map((f) => ({
          name: f.blob.name,
          original: f.original ? f.original.name : null,
          whiteRemoved: !!f.whiteRemoved,
        })),
      };
      fd.append("order", JSON.stringify(order));
      let total = 0;
      for (const f of S.files) {
        fd.append("files[]", f.blob, f.blob.name);
        total += f.blob.size;
        if (f.original) {
          fd.append("files[]", f.original, f.original.name);
          total += f.original.size;
        }
      }
      for (const { side } of allSides()) {
        const png = await previewPNG(side);
        fd.append("previews[]", png, `preview-${side}.png`);
        const svg = productionSVG(side);
        fd.append("layouts[]", svg, `layout-${side}.svg`);
        total += png.size + svg.size;
      }
      if (total > CONFIG.maxTotalMB * 1048576)
        throw new Error(
          `Your files are too big to be sent together (${(total / 1048576).toFixed(0)} MB, max ${CONFIG.maxTotalMB} MB). Remove some files or send them by email to info@mabasi.com.`,
        );

      el.send.textContent = "Sending…";
      el.progress.hidden = false;
      const res = await upload(fd);
      if (!res.ok) throw new Error(res.error || "Server error");
      S.sent = true;
      el.msg.className = "cr-msg ok";
      el.msg.textContent = `Thank you! Your request ${res.ref} has been sent. A confirmation has been emailed to you – we'll get back to you within 1 working day.`;
      el.send.textContent = "Sent ✓";
    } catch (err) {
      el.msg.className = "cr-msg err";
      el.msg.innerHTML =
        esc(err.message || "Sending failed.") +
        ' If the problem persists, email your files to <a href="mailto:info@mabasi.com">info@mabasi.com</a>.';
      el.send.disabled = false;
      el.send.textContent = "Send my request";
    } finally {
      el.progress.hidden = true;
    }
  });
  function upload(fd) {
    return new Promise((ok) => {
      const x = new XMLHttpRequest();
      x.open("POST", CONFIG.endpoint);
      x.setRequestHeader("Accept", "application/json");
      x.upload.onprogress = (e) => {
        if (e.lengthComputable)
          $("span", el.progress).style.width = (e.loaded / e.total) * 100 + "%";
      };
      x.onload = () => {
        try {
          ok({
            ...JSON.parse(x.responseText),
            ok: x.status < 300 && JSON.parse(x.responseText).ok,
          });
        } catch {
          ok({
            ok: false,
            error:
              x.status === 413
                ? "Files too large for the server."
                : "Server error (" + x.status + ").",
          });
        }
      };
      x.onerror = () => ok({ ok: false, error: "Network error." });
      x.send(fd);
    });
  }
  addEventListener("beforeunload", (e) => {
    if (!S.sent && Object.values(S.layouts).some((l) => l.length)) {
      e.preventDefault();
      e.returnValue = "";
    }
  });

  /* ============================ DIVERS ============================ */
  let ft;
  function flash(t, bad) {
    el.status.textContent = t;
    el.status.style.color = bad ? "#c62828" : "";
    clearTimeout(ft);
    ft = setTimeout(() => {
      el.status.style.color = "";
      updateStatus();
    }, 3500);
  }

  // Lien direct vers un produit : create.html?product=tshirt
  const qp = new URLSearchParams(location.search).get("product");
  if (qp && PRODUCTS[qp]) S.product = qp;

  renderProducts();
  renderOptions();
  renderSides();
  fit();
  updateSummary();

  document.addEventListener("langchange", () => {
    renderProducts();
    renderOptions();
    renderSides();
    renderQty();
    updateSummary();
  });
})();

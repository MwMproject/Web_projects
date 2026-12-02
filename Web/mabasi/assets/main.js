/* MABASI — scripts communs (menu, carrousel, galerie, formulaire, Instagram) */
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- Menu mobile ---------- */
  const toggle = $(".menu-toggle"),
    nav = $(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  /* ---------- Navbar sticky (scroll vers le haut) ---------- */
  const hdr = $(".site-header");
  if (hdr) {
    let lastY = 0, ticking = false;
    const onScroll = () => {
      const y = window.scrollY;
      if (y > hdr.offsetHeight) {
        if (y < lastY) hdr.classList.add("header--sticky");
        else hdr.classList.remove("header--sticky");
      } else {
        hdr.classList.remove("header--sticky");
      }
      lastY = y;
      ticking = false;
    };
    window.addEventListener("scroll", () => {
      if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
    }, { passive: true });
  }

  /* ---------- Apparition au scroll ---------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -60px 0px" },
    );
    reveals.forEach((el) => io.observe(el));
  } else reveals.forEach((el) => el.classList.add("visible"));

  /* ---------- Vidéo d'accueil : pas d'autoplay si l'utilisateur réduit les animations ---------- */
  const heroVideo = $(".hero--home video");
  if (heroVideo && matchMedia("(prefers-reduced-motion: reduce)").matches)
    heroVideo.pause();

  /* ---------- Carrousel ---------- */
  $$("[data-carousel]").forEach((root) => {
    const slides = $(".carousel-slides", root),
      items = $$(".carousel-slide", root),
      dots = $(".carousel-dots", root);
    let i = 0,
      timer;
    items.forEach((_, n) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", `Logo ${n + 1}`);
      b.addEventListener("click", () => go(n, true));
      dots.appendChild(b);
    });
    const go = (n, user) => {
      i = (n + items.length) % items.length;
      slides.style.transform = `translateX(${-100 * i}%)`;
      $$("button", dots).forEach((d, k) =>
        d.setAttribute("aria-current", String(k === i)),
      );
      items.forEach((it, k) => it.setAttribute("aria-hidden", String(k !== i)));
      if (user) restart();
    };
    const restart = () => {
      clearInterval(timer);
      timer = setInterval(() => go(i + 1), 4000);
    };
    $(".prev", root).addEventListener("click", () => go(i - 1, true));
    $(".next", root).addEventListener("click", () => go(i + 1, true));
    root.addEventListener("mouseenter", () => clearInterval(timer));
    root.addEventListener("mouseleave", restart);
    go(0);
    restart();
  });

  /* ---------- Lightbox des galeries ---------- */
  const lb = $(".lightbox");
  if (lb) {
    const img = $("img", lb),
      count = $(".lb-count", lb);
    let list = [],
      idx = 0,
      lastFocus;
    const show = (n) => {
      idx = (n + list.length) % list.length;
      img.src = list[idx].dataset.full;
      img.alt = list[idx].querySelector("img").alt;
      count.textContent = `${idx + 1} / ${list.length}`;
    };
    $$(".gallery-grid").forEach((grid) => {
      const btns = $$("button", grid);
      btns.forEach((b, n) =>
        b.addEventListener("click", () => {
          list = btns;
          lastFocus = b;
          show(n);
          lb.classList.add("open");
          lb.setAttribute("aria-hidden", "false");
          $(".lb-close", lb).focus();
          document.body.style.overflow = "hidden";
        }),
      );
    });
    const close = () => {
      lb.classList.remove("open");
      lb.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      img.src = "";
      lastFocus && lastFocus.focus();
    };
    $(".lb-close", lb).addEventListener("click", close);
    $(".lb-prev", lb).addEventListener("click", () => show(idx - 1));
    $(".lb-next", lb).addEventListener("click", () => show(idx + 1));
    lb.addEventListener("click", (e) => {
      if (e.target === lb) close();
    });
    document.addEventListener("keydown", (e) => {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(idx - 1);
      if (e.key === "ArrowRight") show(idx + 1);
    });
    let x0 = null;
    lb.addEventListener(
      "touchstart",
      (e) => {
        x0 = e.touches[0].clientX;
      },
      { passive: true },
    );
    lb.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }

  /* ---------- Formulaire de contact (envoi via contact.php) ---------- */
  $$(".contact-form").forEach((form) => {
    const status = $(".form-status", form);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = $("button", form);
      const tr = (k) => (window.i18n && window.i18n.t(k)) || k;
      btn.disabled = true;
      status.textContent = tr("form.sending");
      try {
        const res = await fetch("contact.php", {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.error || "error");
        form.reset();
        status.textContent = tr("form.thanks");
      } catch (err) {
        // Secours : si le serveur ne peut pas envoyer, on ouvre le logiciel de messagerie
        const d = new FormData(form);
        status.innerHTML =
          tr("form.error") +
          ' <a href="mailto:info@mabasi.com?subject=' +
          encodeURIComponent("Website enquiry from " + (d.get("first") || "")) +
          "&body=" +
          encodeURIComponent(
            (d.get("message") || "") +
              "\n\n" +
              (d.get("first") || "") +
              " " +
              (d.get("last") || "") +
              "\n" +
              (d.get("email") || "") +
              "\n" +
              (d.get("phone") || ""),
          ) +
          '">' +
          tr("form.email_fallback") +
          "</a>.";
      } finally {
        btn.disabled = false;
      }
    });
  });

  /* ---------- Fil Instagram (via instagram/feed.php) ---------- */
  const feed = $("#insta-feed");
  if (feed) {
    const more = $("#insta-more");
    const PAGE = 8;
    let posts = [],
      shown = 0;
    const esc = (s) =>
      String(s || "").replace(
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
    const videoIcon =
      '<svg class="badge" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
    const albumIcon =
      '<svg class="badge" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 4h12v12H4zM8 20h12V8h-2v10H8z"/></svg>';
    const render = () => {
      const slice = posts.slice(shown, shown + PAGE);
      feed.insertAdjacentHTML(
        "beforeend",
        slice
          .map((p) => {
            const cap = (p.caption || "").split("\n")[0].slice(0, 180);
            const src =
              p.media_type === "VIDEO" ? p.thumbnail_url : p.media_url;
            return `<a class="insta-item" href="${esc(p.permalink)}" target="_blank" rel="noopener">
          <img src="${esc(src)}" alt="${esc(cap || "Instagram post by Mabasi")}" loading="lazy">
          ${p.media_type === "VIDEO" ? videoIcon : p.media_type === "CAROUSEL_ALBUM" ? albumIcon : ""}
          <span class="insta-caption">${esc(cap)}</span></a>`;
          })
          .join(""),
      );
      shown += slice.length;
      if (more) more.hidden = shown >= posts.length;
    };
    fetch("instagram/feed.php", { headers: { Accept: "application/json" } })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) => {
        posts = (data.posts || []).filter(
          (p) => p.media_url || p.thumbnail_url,
        );
        if (!posts.length) return;
        feed.innerHTML = "";
        shown = 0;
        render();
      })
      .catch(() => {
        /* on garde les images de secours déjà présentes dans le HTML */ if (
          more
        )
          more.hidden = true;
      });
    if (more) more.addEventListener("click", render);
  }
})();

// Nav mobile
const navToggle = document.getElementById('nav-toggle');
const mainNav = document.getElementById('main-nav');

navToggle.addEventListener('click', () => {
  const isOpen = mainNav.classList.toggle('is-open');
  navToggle.classList.toggle('is-active', isOpen);
  navToggle.setAttribute('aria-expanded', isOpen);
  navToggle.setAttribute('aria-label', isOpen ? 'Fermer le menu' : 'Ouvrir le menu');
});

mainNav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    mainNav.classList.remove('is-open');
    navToggle.classList.remove('is-active');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Ouvrir le menu');
  });
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !mainNav.classList.contains('is-open')) return;
  mainNav.classList.remove('is-open');
  navToggle.classList.remove('is-active');
  navToggle.setAttribute('aria-expanded', 'false');
  navToggle.setAttribute('aria-label', 'Ouvrir le menu');
  navToggle.focus();
});

// Vidéo du hero : mobile uniquement, chargée seulement si utile
const heroMedia = document.querySelector('.hero-media');
const heroVideo = heroMedia?.querySelector('.hero-video');

if (heroVideo) {
  const videoQuery = window.matchMedia('(max-width: 780px) and (prefers-reduced-motion: no-preference)');
  const saveData = navigator.connection?.saveData === true;
  let videoLoaded = false;

  const syncHeroVideo = () => {
    if (!videoQuery.matches || saveData) {
      heroMedia.classList.remove('has-video');
      heroVideo.pause();
      return;
    }
    if (!videoLoaded) {
      heroVideo.poster = heroVideo.dataset.poster;
      heroVideo.querySelectorAll('source[data-src]').forEach((source) => {
        source.src = source.dataset.src;
      });
      heroVideo.preload = 'auto';
      heroVideo.load();
      videoLoaded = true;
    }
    heroMedia.classList.add('has-video');
    heroVideo.play().catch(() => {
      // Lecture auto refusée (mode économie d'énergie...) : on garde la photo
      heroMedia.classList.remove('has-video');
    });
  };

  syncHeroVideo();
  videoQuery.addEventListener('change', syncHeroVideo);
}

// Toggle mensuel / annuel dans les tarifs
const toggleButtons = document.querySelectorAll('.toggle-btn');
const priceAmounts = document.querySelectorAll('.price .amount[data-mois]');
const priceUnits = document.querySelectorAll('.price .unit[data-mois]');
const monthlyOnlyCards = document.querySelectorAll('[data-monthly-only]');

toggleButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const period = btn.dataset.period;

    toggleButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
    toggleButtons.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));

    priceAmounts.forEach((el) => {
      el.textContent = el.dataset[period];
    });
    priceUnits.forEach((el) => {
      el.textContent = el.dataset[period];
    });
    monthlyOnlyCards.forEach((card) => {
      card.style.display = period === 'annee' ? 'none' : '';
    });
  });
});

// Carte Google : l'iframe n'est créée qu'au clic du visiteur
const contactMap = document.querySelector('.contact-map[data-map-src]');
contactMap?.querySelector('[data-map-load]')?.addEventListener('click', () => {
  const iframe = document.createElement('iframe');
  iframe.src = contactMap.dataset.mapSrc;
  iframe.title = 'Prana Gym Yverdon sur la carte';
  iframe.allowFullscreen = true;
  contactMap.replaceChildren(iframe);
  // Le bouton a disparu : on garde le focus clavier dans la zone
  iframe.focus();
});

// Année du footer
document.getElementById('year').textContent = new Date().getFullYear();

// Navbar : mise en évidence de la section visible (scrollspy)
const navLinks = [...document.querySelectorAll('.nav-link')];

const setCurrentLink = (current) => {
  navLinks.forEach((link) => {
    // aria-current informe les lecteurs d'écran du lien actif
    if (link === current) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
};

if (CSS.supports('scroll-target-group: auto')) {
  // Le CSS (:target-current) gère l'affichage ; on recopie l'état pour l'accessibilité
  // :target-current n'est recalculé qu'au rendu suivant : on attend deux frames
  const syncAriaCurrent = () => requestAnimationFrame(() => requestAnimationFrame(() => {
    setCurrentLink(document.querySelector('.nav-link:target-current'));
  }));
  window.addEventListener('load', syncAriaCurrent);
  document.addEventListener('scrollend', syncAriaCurrent);
} else {
  // Secours pour Firefox / Safari : IntersectionObserver
  const navTargets = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const current = navLinks.find((link) => link.getAttribute('href') === `#${entry.target.id}`);
      navLinks.forEach((link) => link.classList.toggle('is-active', link === current));
      setCurrentLink(current);
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  navTargets.forEach((section) => sectionObserver.observe(section));
}

// Bouton retour en haut
const backToTop = document.getElementById('back-to-top');

window.addEventListener('scroll', () => {
  backToTop.classList.toggle('is-visible', window.scrollY > 600);
});

backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Avis : carrousel à défilement natif (scroll-snap).
// 3 avis visibles sur ordinateur, 2 sur tablette, 1 sur mobile (géré en CSS).
const reviewCarousel = document.querySelector('.review-carousel');

if (reviewCarousel) {
  const track = reviewCarousel.querySelector('.review-track');
  const slides = [...track.querySelectorAll('[data-review-slide]')];
  const prevBtn = reviewCarousel.querySelector('[data-review-prev]');
  const nextBtn = reviewCarousel.querySelector('[data-review-next]');
  const pauseBtn = reviewCarousel.querySelector('[data-review-pause]');
  const dotsBox = reviewCarousel.querySelector('.review-dots');
  const status = reviewCarousel.querySelector('[data-review-status]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const AUTOPLAY_DELAY = 6000;

  let perView = 0;
  let pages = 0;
  let currentPage = 0;
  let pendingPage = null; // page visée par un clic, tant que le défilement n'est pas terminé
  let lastAnnounced = 0;
  let autoAdvancing = false;
  let userPaused = false;
  let hoverPaused = false;
  let timer;

  const slideStep = () => slides[1].offsetLeft - slides[0].offsetLeft;
  const countPerView = () => Math.max(1, Math.round((track.clientWidth + 24) / slideStep()));
  const firstSlideOf = (page) => Math.min(page * perView, slides.length - perView);

  const pageFromScroll = () => {
    const maxScroll = track.scrollWidth - track.clientWidth;
    if (track.scrollLeft >= maxScroll - 2) return pages - 1;
    return Math.round(track.scrollLeft / slideStep() / perView);
  };

  const setActiveDot = (page) => {
    [...dotsBox.children].forEach((dot, i) => {
      dot.classList.toggle('is-active', i === page);
      if (i === page) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  };

  const goToPage = (page) => {
    pendingPage = (page + pages) % pages;
    setActiveDot(pendingPage);
    track.scrollTo({ left: slides[firstSlideOf(pendingPage)].offsetLeft });
  };

  const buildDots = () => {
    perView = countPerView();
    pages = Math.ceil(slides.length / perView);
    dotsBox.replaceChildren();
    for (let i = 0; i < pages; i += 1) {
      const first = firstSlideOf(i) + 1;
      const last = Math.min(first + perView - 1, slides.length);
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'review-dot';
      dot.setAttribute('aria-label', first === last ? `Afficher l'avis ${first}` : `Afficher les avis ${first} à ${last}`);
      dot.addEventListener('click', () => { goToPage(i); restart(); });
      dotsBox.append(dot);
    }
    currentPage = pageFromScroll();
    setActiveDot(currentPage);
  };

  // Mise à jour finale une fois le défilement arrêté
  const onSettled = () => {
    pendingPage = null;
    currentPage = pageFromScroll();
    setActiveDot(currentPage);
    // Pas d'annonce pendant le défilement automatique (évite de couper la lecture d'écran)
    if (!autoAdvancing && currentPage !== lastAnnounced) {
      const first = firstSlideOf(currentPage) + 1;
      const last = Math.min(first + perView - 1, slides.length);
      status.textContent = first === last
        ? `Avis ${first} sur ${slides.length}`
        : `Avis ${first} à ${last} sur ${slides.length}`;
    }
    lastAnnounced = currentPage;
    autoAdvancing = false;
  };

  // Points mis à jour en direct pendant un swipe (une fois par frame)
  let rafId = 0;
  let settleTimer;
  track.addEventListener('scroll', () => {
    if (pendingPage === null && !rafId) {
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const page = pageFromScroll();
        if (page !== currentPage) { currentPage = page; setActiveDot(page); }
      });
    }
    if (!('onscrollend' in window)) {
      clearTimeout(settleTimer);
      settleTimer = setTimeout(onSettled, 120);
    }
  }, { passive: true });
  if ('onscrollend' in window) track.addEventListener('scrollend', onSettled);

  const nav = (delta) => {
    goToPage((pendingPage ?? currentPage) + delta);
    restart();
  };
  prevBtn.addEventListener('click', () => nav(-1));
  nextBtn.addEventListener('click', () => nav(1));

  // Défilement automatique : jamais si l'utilisateur préfère réduire les animations
  const canAutoplay = () => !reducedMotion.matches && pages > 1 && !userPaused && !hoverPaused;
  const stop = () => clearInterval(timer);
  const start = () => {
    stop();
    if (!canAutoplay()) return;
    timer = setInterval(() => {
      autoAdvancing = true;
      goToPage(currentPage + 1);
    }, AUTOPLAY_DELAY);
  };
  function restart() { start(); }

  const syncPauseButton = () => {
    pauseBtn.hidden = reducedMotion.matches || pages < 2;
    pauseBtn.querySelector('span').textContent = userPaused ? '▶' : '❚❚';
    pauseBtn.setAttribute('aria-label', userPaused
      ? 'Reprendre le défilement automatique'
      : 'Mettre en pause le défilement automatique');
  };

  pauseBtn.addEventListener('click', () => {
    userPaused = !userPaused;
    syncPauseButton();
    start();
  });

  // Pause au survol et quand le focus est dans le carrousel
  const pauseFor = (paused) => () => { hoverPaused = paused; start(); };
  reviewCarousel.addEventListener('mouseenter', pauseFor(true));
  reviewCarousel.addEventListener('mouseleave', pauseFor(false));
  reviewCarousel.addEventListener('focusin', pauseFor(true));
  reviewCarousel.addEventListener('focusout', (event) => {
    if (!reviewCarousel.contains(event.relatedTarget)) pauseFor(false)();
  });
  // Un swipe tactile arrête aussi le défilement automatique un moment
  track.addEventListener('pointerdown', restart, { passive: true });

  reducedMotion.addEventListener('change', () => { syncPauseButton(); start(); });

  // Ne reconstruit les points que si le nombre d'avis visibles change
  new ResizeObserver(() => {
    if (countPerView() === perView) return;
    buildDots();
    syncPauseButton();
    start();
  }).observe(track);

  buildDots();
  lastAnnounced = currentPage;
  syncPauseButton();
  start();
}

// MENU MOBILE
const burger = document.querySelector(".burger");
const nav = document.querySelector(".nav-links");

burger?.addEventListener("click", () => {
  const isOpen = nav?.classList.toggle("active");

  burger.classList.toggle("active", Boolean(isOpen));
  burger.setAttribute("aria-expanded", Boolean(isOpen));
});

nav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("active");
    burger?.classList.remove("active");
    burger?.setAttribute("aria-expanded", "false");
  });
});

// SOUS-MENUS (Formations, Guide du permis)
// Mobile : liste repliée sous le lien ; ordinateur : liste flottante (aussi au survol, en CSS)
const narrowNav = window.matchMedia("(max-width: 900px)");

document.querySelectorAll(".sub-toggle").forEach((toggle) => {
  const subMenu = document.getElementById(toggle.getAttribute("aria-controls"));
  const item = toggle.closest(".has-sub");
  if (!subMenu || !item) return;

  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    subMenu.hidden = narrowNav.matches && !open;
  };

  toggle.addEventListener("click", () =>
    setOpen(toggle.getAttribute("aria-expanded") !== "true"),
  );

  // Ordinateur : se ferme quand le focus quitte la rubrique, avec Échap ou un clic ailleurs
  item.addEventListener("focusout", (event) => {
    if (!narrowNav.matches && event.relatedTarget && !item.contains(event.relatedTarget)) {
      setOpen(false);
    }
  });
  item.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (!narrowNav.matches && !item.contains(event.target)) setOpen(false);
  });

  narrowNav.addEventListener("change", () => setOpen(false));
  setOpen(false);
});

// MODAL SERVICES
// <dialog> natif : le navigateur gère le focus, Échap et le retour du focus
const modal = document.querySelector("#service-modal");
const modalTitle = document.querySelector("#service-modal-title");
const modalBody = document.querySelector(".modal-body");
const closeBtn = document.querySelector(".modal-close");

document.querySelectorAll(".service-item").forEach((item) => {
  const trigger = item.querySelector(".service-name");
  const details = item.querySelector(".card-details");
  if (!trigger || !details || !modal) return;

  // Le ::after du bouton couvre toute la carte : un clic n'importe où l'active
  trigger.addEventListener("click", () => {
    modalTitle.textContent = trigger.textContent.trim();
    modalBody.replaceChildren(...details.cloneNode(true).childNodes);
    modal.showModal();
  });
});

closeBtn?.addEventListener("click", () => modal.close());

// Repli pour la fermeture au clic extérieur (closedby="any" absent sur Safari)
if (modal && !("closedBy" in HTMLDialogElement.prototype)) {
  const isOutside = (e) => {
    const r = modal.getBoundingClientRect();
    return (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    );
  };
  let pressedOutside = false;
  modal.addEventListener("pointerdown", (e) => {
    pressedOutside = isOutside(e);
  });
  modal.addEventListener("pointerup", (e) => {
    if (pressedOutside && isOutside(e)) modal.close();
  });
}

// DATES SENSIBILISATION
function getTodayStart() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

function parseCourseDate(value) {
  if (!value) return null;
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatCourseDate(value) {
  const date = parseCourseDate(value);
  if (!date) return "";

  return new Intl.DateTimeFormat("fr-CH", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function getCourseLabel(course) {
  return course.label || formatCourseDate(course.date);
}

function renderSensibilisationDates() {
  const containers = document.querySelectorAll("[data-sensi-dates]");
  const sourceDates = Array.isArray(window.sensibilisationDates)
    ? window.sensibilisationDates
    : [];
  const today = getTodayStart();
  const upcomingDates = sourceDates
    .filter((course) => course && typeof course === "object")
    .map((course) => ({
      ...course,
      parsedDate: parseCourseDate(course.date),
      parsedEndDate: parseCourseDate(course.endDate || course.date),
    }))
    .filter((course) => course.parsedDate && course.parsedEndDate >= today)
    .sort((a, b) => a.parsedDate - b.parsedDate);

  containers.forEach((container) => {
    // Garde le niveau de titre prévu dans le HTML (h3 ou h4 selon la page)
    const headingTag =
      container.querySelector("h2, h3, h4, h5")?.tagName.toLowerCase() || "h4";
    container.innerHTML = "";

    const title = document.createElement(headingTag);
    title.textContent = "Prochaines dates";
    container.append(title);

    if (!upcomingDates.length) {
      const empty = document.createElement("p");
      empty.className = "sensi-dates-empty";
      empty.textContent = "Dates à venir prochainement.";
      container.append(empty);
      return;
    }

    const list = document.createElement("ul");
    list.className = "sensi-dates-list";

    upcomingDates.forEach((course) => {
      const item = document.createElement("li");
      const date = document.createElement("strong");
      date.textContent = getCourseLabel(course);
      item.append(date);

      if (course.time) {
        const time = document.createElement("span");
        time.textContent = course.time;
        item.append(time);
      }

      if (course.note) {
        const note = document.createElement("small");
        note.textContent = course.note;
        item.append(note);
      }

      list.append(item);
    });

    container.append(list);
  });
}

renderSensibilisationDates();

// AVIS GOOGLE CAROUSEL
const reviewCards = document.querySelectorAll(".review-card");
const reviewPrev = document.querySelector(".review-prev");
const reviewNext = document.querySelector(".review-next");
const reviewsCarousel = document.querySelector(".reviews-carousel");
const reviewIndicators = document.createElement("div");
const reviewStatus = document.createElement("p");
let reviewIndex = 0;
let reviewAutoplay = null;
let reviewPausedByUser = false;
const reviewToggle = document.createElement("button");
const reviewDelay = 6500;
const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

function updateReviews() {
  reviewCards.forEach((card, i) => {
    const isActive = i === reviewIndex;
    card.classList.toggle("active", isActive);
    card.setAttribute("aria-hidden", String(!isActive));
  });

  reviewIndicators.querySelectorAll("button").forEach((indicator, i) => {
    const isActive = i === reviewIndex;
    indicator.classList.toggle("active", isActive);
    indicator.setAttribute("aria-current", isActive ? "true" : "false");
  });
}

// Annonce l'avis affiché, seulement après une action de l'utilisateur (pas en lecture auto)
function announceReview() {
  reviewStatus.textContent = `Avis ${reviewIndex + 1} sur ${reviewCards.length}`;
}

function stopReviewAutoplay() {
  if (!reviewAutoplay) return;
  window.clearInterval(reviewAutoplay);
  reviewAutoplay = null;
}

function startReviewAutoplay() {
  stopReviewAutoplay();
  if (
    reviewPausedByUser ||
    prefersReducedMotion ||
    reviewCards.length < 2 ||
    document.hidden
  )
    return;

  reviewAutoplay = window.setInterval(() => {
    reviewIndex = (reviewIndex + 1) % reviewCards.length;
    updateReviews();
  }, reviewDelay);
}

function restartReviewAutoplay() {
  stopReviewAutoplay();
  startReviewAutoplay();
}

if (reviewCards.length) {
  reviewIndicators.className = "review-indicators";
  reviewIndicators.setAttribute("aria-label", "Choisir un avis");

  reviewCards.forEach((_, i) => {
    const indicator = document.createElement("button");
    indicator.type = "button";
    indicator.setAttribute("aria-label", `Afficher l'avis ${i + 1}`);
    indicator.addEventListener("click", () => {
      reviewIndex = i;
      updateReviews();
      announceReview();
      restartReviewAutoplay();
    });
    reviewIndicators.append(indicator);
  });

  // Bouton pause / lecture du défilement automatique (WCAG 2.2.2)
  if (!prefersReducedMotion && reviewCards.length > 1) {
    reviewToggle.type = "button";
    reviewToggle.className = "review-toggle";
    const updateToggle = () => {
      reviewToggle.setAttribute(
        "aria-label",
        reviewPausedByUser
          ? "Reprendre le défilement des avis"
          : "Mettre en pause le défilement des avis",
      );
      reviewToggle.dataset.state = reviewPausedByUser ? "paused" : "playing";
    };
    reviewToggle.addEventListener("click", () => {
      reviewPausedByUser = !reviewPausedByUser;
      updateToggle();
      if (reviewPausedByUser) stopReviewAutoplay();
    });
    updateToggle();
    reviewIndicators.prepend(reviewToggle);
  }

  reviewStatus.className = "visually-hidden";
  reviewStatus.setAttribute("role", "status");
  reviewsCarousel?.append(reviewIndicators, reviewStatus);

  reviewNext?.addEventListener("click", () => {
    reviewIndex = (reviewIndex + 1) % reviewCards.length;
    updateReviews();
    announceReview();
    restartReviewAutoplay();
  });

  reviewPrev?.addEventListener("click", () => {
    reviewIndex = (reviewIndex - 1 + reviewCards.length) % reviewCards.length;
    updateReviews();
    announceReview();
    restartReviewAutoplay();
  });

  reviewsCarousel?.addEventListener("mouseenter", stopReviewAutoplay);
  reviewsCarousel?.addEventListener("mouseleave", startReviewAutoplay);
  reviewsCarousel?.addEventListener("focusin", stopReviewAutoplay);
  reviewsCarousel?.addEventListener("focusout", startReviewAutoplay);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopReviewAutoplay();
    else startReviewAutoplay();
  });

  updateReviews();
  startReviewAutoplay();
}

// NAVIGATION — SECTION ACTIVE
const navSectionLinks = [
  ...document.querySelectorAll('.nav-links a[href^="#"]'),
];
const observedSections = navSectionLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

function setActiveSection(sectionId) {
  navSectionLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === `#${sectionId}`;
    link.classList.toggle("active", isActive);
    if (isActive) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

if ("IntersectionObserver" in window && observedSections.length) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const visibleSection = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (visibleSection) setActiveSection(visibleSection.target.id);
    },
    { rootMargin: "-25% 0px -60%", threshold: [0, 0.1, 0.25, 0.5] },
  );

  observedSections.forEach((section) => sectionObserver.observe(section));
}

// ANIMATION LÉGÈRE AU SCROLL
const revealItems = document.querySelectorAll(
  ".about-container, .service-item, .instagram-card, .step, .contact-info-bar, .contact-form",
);

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 },
  );

  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}
// Signale au <head> que les animations sont prises en charge (sinon tout reste visible)
window.npRevealReady = true;

// FORMULAIRE CONTACT + RESERVATION
const form = document.querySelector(".contact-form");
const formError = document.querySelector(".form-error");
const serviceSelect = document.querySelector("#service");
const bookingFields = document.querySelector(".booking-fields");
const dateCours = document.querySelector("#date-cours");
const heureCours = document.querySelector("#heure-cours");
const formStarted = document.querySelector("#form_started");

if (formStarted) {
  formStarted.value = Math.floor(Date.now() / 1000);
}

const formErrorType = new URLSearchParams(window.location.search).get("erreur");
if (formError && formErrorType) {
  formError.textContent =
    formErrorType === "envoi"
      ? "L’envoi a échoué. Merci de réessayer ou de nous contacter par téléphone."
      : "Certains champs sont invalides. Merci de vérifier le formulaire.";
  formError.hidden = false;
}

const servicesAvecCreneau = [
  "Cours Cat B",
  "Cours Cat BE",
  "Reprise de confiance",
  "Permis étranger",
  "Aide théorie",
  "Pack 5 cours",
  "Pack 10 cours",
];

function formatDateForInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function updateBookingVisibility() {
  const needsBooking = servicesAvecCreneau.includes(serviceSelect?.value);
  if (!bookingFields) return;
  bookingFields.hidden = !needsBooking;
  if (dateCours && heureCours) {
    dateCours.required = needsBooking;
    heureCours.required = needsBooking;
    if (!needsBooking) {
      dateCours.value = "";
      heureCours.value = "";
      dateCours.setCustomValidity("");
    }
  }
}

function isWeekend(value) {
  if (!value) return false;
  const date = new Date(`${value}T12:00:00`);
  const day = date.getDay();
  return day === 0 || day === 6;
}

// Message de validation natif (affiché près du champ, lu par les lecteurs d'écran)
function checkWeekday() {
  dateCours.setCustomValidity(
    isWeekend(dateCours.value)
      ? "Merci de choisir une date du lundi au vendredi."
      : "",
  );
}

if (dateCours) {
  dateCours.min = formatDateForInput(new Date());
  dateCours.addEventListener("input", () => dateCours.setCustomValidity(""));
  dateCours.addEventListener("change", () => {
    checkWeekday();
    dateCours.reportValidity();
  });
}

// Service présélectionné depuis un lien « Réserver » (ex. contact.html?service=Cours+Cat+B)
const requestedService = new URLSearchParams(window.location.search).get("service");
if (
  serviceSelect &&
  requestedService &&
  [...serviceSelect.options].some((option) => option.value === requestedService)
) {
  serviceSelect.value = requestedService;
}

serviceSelect?.addEventListener("change", updateBookingVisibility);
updateBookingVisibility();

// Email submit — native form POST to contact.php
// La validation native bloque l'envoi si la date tombe un week-end (checkWeekday)
form?.addEventListener("submit", () => {
  // Évite les doubles envois une fois le formulaire valide
  form.querySelector('[type="submit"]')?.setAttribute("disabled", "");
});

// Retour arrière depuis la page de remerciement : réactive le bouton
window.addEventListener("pageshow", () => {
  form?.querySelector('[type="submit"]')?.removeAttribute("disabled");
});

// WHATSAPP FLOTTANT — masquer sur section contact
const waFloat = document.querySelector(".whatsapp-float");
const contactSection = document.querySelector("#contact");

if (waFloat && contactSection) {
  const waObserver = new IntersectionObserver(
    ([entry]) => {
      waFloat.classList.toggle("hidden", entry.isIntersecting);
    },
    { threshold: 0.2 }
  );
  waObserver.observe(contactSection);
}

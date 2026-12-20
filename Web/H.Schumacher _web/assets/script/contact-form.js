const contactForm = document.querySelector(".contact-form");

if (contactForm) {
  const tokenInput = contactForm.querySelector('[name="csrf_token"]');
  const submitButton = contactForm.querySelector('button[type="submit"]');
  const status = contactForm.querySelector(".form-security-status");

  async function prepareContactForm() {
    submitButton.disabled = true;

    try {
      const response = await fetch("contact.php?action=token", {
        credentials: "same-origin",
        headers: { Accept: "application/json" },
        cache: "no-store",
      });

      if (!response.ok) throw new Error("Token indisponible");
      const data = await response.json();
      if (!data.token) throw new Error("Token invalide");

      tokenInput.value = data.token;
      submitButton.disabled = false;
      status.textContent = "";
    } catch (_error) {
      status.textContent =
        "Le formulaire est momentanément indisponible. Vous pouvez nous écrire à h2o@hschumacher.ch.";
    }
  }

  prepareContactForm();
}

/* =========================================================
   ERREURS DU FORMULAIRE — accessibilité
   Le style rouge vient de :user-invalid (CSS). Ce script garde
   aria-invalid et aria-describedby en phase avec ce style, et
   annonce l'erreur aux lecteurs d'écran quand on quitte le champ.
========================================================= */

if (contactForm) {
  // Le message d'erreur (id dans data-error) n'est relié au champ
  // que lorsqu'il est affiché : un texte relié est lu même s'il est masqué.
  const linkError = (field, shown) => {
    const errorId = field.dataset.error;
    if (!errorId) return;
    const ids = (field.getAttribute("aria-describedby") || "")
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) field.setAttribute("aria-describedby", ids.join(" "));
    else field.removeAttribute("aria-describedby");
  };

  // Une seule zone d'annonce pour la page
  const announcer = document.createElement("div");
  announcer.setAttribute("aria-live", "polite");
  announcer.classList.add("visually-hidden");
  document.body.append(announcer);
  let announceTimer;
  let announcedField;

  // Texte tel qu'un lecteur d'écran le lit (sans les éléments aria-hidden)
  const spokenText = (node) => {
    const copy = node.cloneNode(true);
    copy
      .querySelectorAll('[aria-hidden="true"]')
      .forEach((item) => item.remove());
    copy.querySelectorAll("input, textarea").forEach((item) => item.remove());
    return copy.textContent.replace(/\s+/g, " ").trim();
  };

  const announceError = (field) => {
    const error = document.getElementById(field.dataset.error);
    if (!error) return;
    const label = field.labels?.[0] ? `${spokenText(field.labels[0])} : ` : "";
    clearTimeout(announceTimer);
    announcer.textContent = "";
    announcedField = field;
    // Laisser le lecteur d'écran annoncer d'abord le champ suivant
    announceTimer = setTimeout(() => {
      announcer.textContent = label + error.textContent.trim();
    }, 500);
  };

  const flagged = new WeakSet();
  const announced = new WeakSet();

  const syncAria = (field, announce = false) => {
    if (!field.matches?.("input[data-error], textarea[data-error]")) return;
    const invalid = field.matches(":user-invalid");
    if (invalid) {
      if (announce && !announced.has(field)) {
        announceError(field);
        announced.add(field);
      }
      field.setAttribute("aria-invalid", "true");
      linkError(field, true);
      flagged.add(field);
    } else if (
      flagged.has(field) ||
      field.getAttribute("aria-invalid") !== "true"
    ) {
      field.setAttribute("aria-invalid", "false");
      linkError(field, false);
      flagged.delete(field);
      announced.delete(field);
      if (announcedField === field) {
        clearTimeout(announceTimer);
        announcer.textContent = "";
      }
    }
  };

  contactForm
    .querySelectorAll("input[data-error], textarea[data-error]")
    .forEach((field) => syncAria(field));

  // Quitter le champ : afficher et annoncer l'erreur ; taper : l'effacer
  contactForm.addEventListener("blur", (e) => syncAria(e.target, true), true);
  contactForm.addEventListener("input", (e) => {
    if (e.target.hasAttribute("aria-invalid")) syncAria(e.target);
  });
  contactForm.addEventListener(
    "change",
    (e) => syncAria(e.target, true),
    true,
  );
  // Envoi refusé : le navigateur place le focus sur le premier champ en
  // erreur, qui est alors lu avec son message ; pas d'annonce en plus.
  contactForm.addEventListener(
    "invalid",
    (e) => {
      announced.add(e.target);
      syncAria(e.target);
    },
    true,
  );
}

<?php
/* ==========================================================================
   MABASI — configuration serveur (PHP)
   Ce dossier est protégé (voir includes/.htaccess) : il n'est pas accessible
   depuis le web. Ne jamais mettre ce fichier dans un dépôt public.
   ========================================================================== */

// Adresse qui reçoit les messages du formulaire et les demandes de planches
const MAIL_TO = 'info@mabasi.com';

// Adresse d'expédition : doit être une adresse du domaine hébergé chez Infomaniak
// (sinon les e-mails risquent d'arriver en spam).
const MAIL_FROM = 'noreply@mabasi.com';
const MAIL_FROM_NAME = 'Mabasi website';

// Envoyer une confirmation au client après une demande de planche
const SEND_CUSTOMER_CONFIRMATION = true;

// Pièces jointes : au-delà de cette taille totale, les fichiers restent sur le
// serveur (dossier /commandes/) et l'e-mail ne contient que l'aperçu.
const MAX_ATTACH_MB = 15;

/* --------------------------------------------------------------------------
   INSTAGRAM (fil automatique sur la page d'accueil)
   1. Compte Instagram @mabasi_lab en mode "professionnel" (Business ou Creator)
   2. developers.facebook.com → créer une app → produit "Instagram"
      → "API setup with Instagram login" → ajouter le compte → "Generate token"
   3. Coller le jeton ci-dessous. Il est ensuite renouvelé automatiquement
      (copie mise à jour dans instagram/data/token.json).
   -------------------------------------------------------------------------- */
const INSTAGRAM_TOKEN = '';
const INSTAGRAM_CACHE_MINUTES = 30;   // fréquence de mise à jour du fil
const INSTAGRAM_POSTS = 24;           // nombre de publications récupérées

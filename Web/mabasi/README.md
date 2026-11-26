# Site Mabasi – migration Wix → Infomaniak

Site statique (HTML / CSS / JS) + 3 petits scripts PHP (formulaire de contact, demandes de planches, fil Instagram).
Aucune base de données, rien à installer.

## 0. À faire une seule fois AVANT de résilier Wix

Double-cliquer sur `outils/telecharger-images-wix.bat`.
Le script récupère depuis Wix : les 48 photos des galeries (+ miniatures), la vidéo d'accueil,
les 4 photos des services et les logos (dont le vrai logo Parabôle). Tout arrive dans `assets/`.

## 1. Mise en ligne avec WinSCP

Copier dans le dossier web du site chez Infomaniak (souvent `/web/` ou `/sites/mabasi.com/`) :

```
.htaccess  404.html  index.html  galleries.html  suppliers.html  partners.html
about.html  contact.html  create.html  terms.html  privacy.html
contact.php  planche.php  robots.txt  sitemap.xml
assets/  includes/  instagram/  commandes/
```

**Ne pas envoyer** : `_sources/`, `outils/`, `README.md` (ils sont de toute façon bloqués par le `.htaccess`).
Dans WinSCP, activer l'affichage des fichiers cachés (Ctrl+Alt+H) pour voir les `.htaccess`.

## 2. Réglages Infomaniak

| Quoi | Où | Valeur |
|---|---|---|
| Version PHP | Manager → Hébergement → Site → PHP | 8.1 ou plus |
| Taille des envois (page /create) | Manager → Site → PHP → `upload_max_filesize` / `post_max_size` | 64M / 64M |
| Adresse d'envoi des e-mails | Manager → Service Mail | créer `noreply@mabasi.com` (ou changer `MAIL_FROM` dans `includes/config.php`) |
| SSL | Manager → Site → Certificat SSL | Let's Encrypt, actif sur mabasi.com, www, mabasi.ch |
| Domaines | Manager → Site → Domaines liés | ajouter `mabasi.ch` et `www.mabasi.ch` comme alias |

Domaine principal : **www.mabasi.com** (c'est celui que Google connaît aujourd'hui, mabasi.ch y redirige déjà).
Pour passer sur mabasi.ch : modifier `.htaccess` (bloc 2), `sitemap.xml`, `robots.txt` et `SITE` dans `_sources/build.py`.

## 3. Fil Instagram automatique

1. Le compte **@mabasi_lab** doit être un compte *professionnel* (Instagram → Paramètres → Type de compte).
2. Sur https://developers.facebook.com → *Créer une app* → ajouter le produit **Instagram** →
   *API setup with Instagram login* → ajouter le compte @mabasi_lab → **Generate token**.
3. Coller ce jeton dans `includes/config.php` → `INSTAGRAM_TOKEN`.
4. Envoyer le fichier par WinSCP. C'est tout : chaque nouvelle publication apparaît sur le site
   (mise à jour toutes les 30 min), le jeton se renouvelle tout seul.

Tant que le jeton n'est pas configuré, la section affiche 8 photos des galeries (mode secours).

## 4. Page « Create » (/create)

- Fichiers de la page : `create.html`, `assets/create.js`, `assets/create.css`, `planche.php`.
- Produits, formats, couleurs, prix : tout en haut de `assets/create.js` (objet `CONFIG` et `PRODUCTS`).
  Les prix sont masqués (`show: false`) → le client voit « prix sur devis ».
- Chaque demande crée un dossier `commandes/MB-AAMMJJ-XXXX/` sur le serveur (récupérable avec WinSCP) contenant :
  `commande.json`, les fichiers du client, `previews-preview-front.png` (aperçu) et
  `layouts-layout-front.svg` (fichier de production à l'échelle réelle en mm, à ouvrir dans Illustrator/Inkscape).
- Un e-mail part à `info@mabasi.com` (avec les fichiers en pièces jointes jusqu'à 15 Mo) et une confirmation au client.
- Lien direct vers un produit : `create.html?product=tshirt` (`dtf`, `stickers`, `tshirt`, `hoodie`, `tote`).

## 5. Modifier le site

Les pages HTML se modifient directement. Si tu préfères garder header/footer identiques partout,
`_sources/build.py` régénère toutes les pages d'un coup (`python _sources/build.py`, chemins à adapter en haut du fichier).

| Page | Fichier |
|---|---|
| Accueil | `index.html` |
| Galleries | `galleries.html` |
| Suppliers | `suppliers.html` |
| Partners | `partners.html` |
| About | `about.html` |
| Contact | `contact.html` |
| Create | `create.html` |
| Terms & conditions | `terms.html` |
| Privacy policy | `privacy.html` |

Les liens sont relatifs : le site s'ouvre aussi en local par double-clic sur `index.html`
(sauf formulaire, Instagram et envoi des planches, qui ont besoin du PHP d'Infomaniak).

Les anciennes adresses Wix (`/services-4`, `/copy-of-…`, `/about-us`) redirigent automatiquement
vers les nouvelles pages (301) : rien n'est perdu sur Google.

## 6. Après la mise en ligne

- Tester le formulaire de contact et une demande sur /create.
- Google Search Console : envoyer `https://www.mabasi.com/sitemap.xml`.
- Vérifier la vitesse sur https://pagespeed.web.dev

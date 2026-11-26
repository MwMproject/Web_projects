#!/usr/bin/env python3
"""Génère les pages HTML du site Mabasi (header/footer communs)."""
import html, json, pathlib

OUT = pathlib.Path(__file__).resolve().parent.parent   # dossier racine du site
PARTIALS = pathlib.Path(__file__).resolve().parent / "partials"
SITE = "https://www.mabasi.com"
VER = "20261119"

NAV = [("index.html", "HOME"), ("galleries.html", "GALLERIES"), ("suppliers.html", "SUPPLIERS"),
       ("partners.html", "PARTNERS"), ("about.html", "ABOUT"), ("contact.html", "CONTACT")]

FB = '<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.5c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.2h2.8V22h3.4z"/></svg>'
IG = '<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none"/></svg>'
IG_URL = "https://www.instagram.com/mabasi_lab"
FB_URL = "https://www.facebook.com/MabasiLab/"


def head(title, desc, path, extra_css=""):
    url = SITE + ("/" if path == "index.html" else "/" + path)
    base = '\n<base href="/">' if path == "404.html" else ""
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">{base}
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Mabasi">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}assets/img/og-image.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#181818">
<link rel="icon" type="image/png" href="assets/img/logo.png">
<link rel="apple-touch-icon" href="assets/img/logo.png">
<link rel="preload" href="assets/fonts/bai-jamjuree-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/style.css?v={VER}">{extra_css}
</head>"""


def header(path):
    links = "".join(
        f'<a href="{h}"{" aria-current=\"page\"" if h == path else ""}>{label}</a>' for h, label in NAV)
    cta = f'<a class="nav-cta" href="create.html"{" aria-current=\"page\"" if path == "create.html" else ""}>CREATE</a>'
    return f"""
<a class="skip" href="#main">Skip to main content</a>
<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="index.html" aria-label="Mabasi – home"><img src="assets/img/logo.png" alt="MABASI Logo" width="129" height="129"></a>
    <button class="menu-toggle" type="button" aria-label="Menu" aria-expanded="false" aria-controls="main-nav"><span></span><span></span><span></span></button>
    <nav class="nav" id="main-nav" aria-label="Main navigation">{links}{cta}</nav>
  </div>
</header>"""


def footer(scripts=""):
    return f"""
<footer class="site-footer">
  <div class="container footer-inner">
    <div class="footer-about">
      <p>Mabasi is your one stop shop for all print needs, from screen printing to embroidery our 20 years of experience will bring all your projects to life.</p>
      <nav class="footer-links" aria-label="Footer">
        <a href="about.html">About</a>
        <a href="contact.html">Contact</a>
        <a href="terms.html">Terms &amp; conditions</a>
        <a href="privacy.html">Privacy policy</a>
        <a href="mailto:info@mabasi.com?subject=Newsletter">Newsletter</a>
      </nav>
      <div class="footer-social">
        <a href="{FB_URL}" target="_blank" rel="noopener" aria-label="Mabasi Facebook">{FB.format(s=26)}</a>
        <a href="{IG_URL}" target="_blank" rel="noopener" aria-label="Mabasi Instagram">{IG.format(s=26)}</a>
      </div>
    </div>
    <form class="contact-form" action="contact.php" method="post" novalidate>
      <h2>Contact Us</h2>
      <label>First Name *<input name="first" autocomplete="given-name" required></label>
      <label>Last Name<input name="last" autocomplete="family-name"></label>
      <label class="full">Email *<input name="email" type="email" autocomplete="email" required></label>
      <label class="full">Write a message *<textarea name="message" required></textarea></label>
      <label class="full">Phone<input name="phone" type="tel" autocomplete="tel"></label>
      <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
      <input type="hidden" name="t" value="">
      <button type="submit">Submit</button>
      <p class="form-status" role="status" aria-live="polite"></p>
    </form>
  </div>
</footer>
<script>document.querySelectorAll('.contact-form input[name=t]').forEach(i=>i.value=Date.now())</script>
<script src="assets/main.js?v={VER}" defer></script>{scripts}
</body>
</html>
"""


def page(fname, path, title, desc, body, hero=True, extra_css="", scripts=""):
    cls = "" if hero else ' class="no-hero"'
    doc = head(title, desc, path, extra_css) + f"\n<body{cls}>" + header(path) + \
        f'\n<main id="main">{body}\n</main>' + footer(scripts)
    (OUT / fname).write_text(doc, encoding="utf-8")


def hero(img, alt):
    return f'\n<div class="hero"><img src="assets/img/{img}" alt="{html.escape(alt)}" fetchpriority="high"></div>'


# ------------------------------------------------------------------ HOME
SERVICES = [
    ("screen-printing", "SCREEN PRINTING", "service-screen.jpg",
     "WE PRINT on all textile and promotional items. Paper, cardboard, stickers, posters, metal, plastics and more..."),
    ("pad-printing", "PAD PRINTING", "service-pad.jpg",
     "WE PAD-PRINT, up to 4 colors prints, on all circular, small or flat objects. It includes: glasses, bottles, cosmetics vials, carpenter meters, corkscrews, knifes and more..."),
    ("transfers", "TRANSFERS", "service-transfer.jpg",
     "WE PRINT &amp; PRESS on all sport, promotionnal and fashion textiles. May it be using screenprinted or DTF digital transfers, these are all made in-house!"),
    ("embroidery", "EMBROIDERY", "service-embroidery.jpg",
     "WE EMBROIDER on all heavy weigth textiles, including: polos, sweatshirts, softshells, bags, caps and more. Accessories - such as patches - can also be provided."),
]
GALLERY_COUNT = 12

cards = "".join(f"""
    <article class="service reveal">
      <a class="service-img" href="galleries.html#{slug}" tabindex="-1" aria-hidden="true"><img src="assets/img/{img}" alt="" width="900" height="900" loading="lazy"></a>
      <h2>{name}</h2>
      <p>{text}</p>
      <a class="more" href="galleries.html#{slug}" aria-label="See more {name.lower()}">see more</a>
    </article>""" for slug, name, img, text in SERVICES)

SUPPLY = [("stanley.png", "Stanley Stella", "https://www.stanleystella.com/fr-be/public-home"),
          ("gildan.png", "Gildan", "https://www.gildan.com/eu/fr"),
          ("continental.png", "Continental", "https://www.continentalclothing.com/?lng=fr"),
          ("clique.png", "Clique", "https://www.nwgroup.ch/fr-CH/nos-marques/clique/")]
slides = "".join(f'<div class="carousel-slide"><a href="{u}" target="_blank" rel="noopener"><img src="assets/img/{f}" alt="{a}" loading="lazy"></a></div>' for f, a, u in SUPPLY)

# images de secours si le fil Instagram n'est pas encore configuré
fallback = "".join(
    f'<a class="insta-item" href="{IG_URL}" target="_blank" rel="noopener"><img src="assets/img/gallery/{s}-{n:02d}-thumb.jpg" alt="Mabasi {name.lower()}" loading="lazy"></a>'
    for (s, name, *_), n in [(SERVICES[0], 1), (SERVICES[2], 1), (SERVICES[1], 1), (SERVICES[3], 1),
                             (SERVICES[0], 5), (SERVICES[2], 4), (SERVICES[3], 3), (SERVICES[0], 9)])

home = f"""
<section class="hero hero--home" aria-label="Mabasi workshop">
  <div class="hero-media">
    <video autoplay muted loop playsinline preload="metadata" poster="assets/img/hero-poster.jpg" aria-hidden="true">
      <source src="assets/video/hero.mp4" type="video/mp4">
    </video>
  </div>
  <a class="hero-box" href="#services">
    <h1 class="title">SERVICES</h1>
    <svg width="26" height="14" viewBox="0 0 26 14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M1 1l12 11L25 1"/></svg>
  </a>
</section>
<section class="section" id="services" aria-label="Services">
  <div class="services">{cards}
  </div>
</section>
<section class="section" aria-labelledby="supply-title">
  <h2 class="title" id="supply-title">WE ALSO SUPPLY</h2>
  <div class="carousel" data-carousel>
    <div class="carousel-track"><div class="carousel-slides">{slides}</div></div>
    <button class="carousel-btn prev" type="button" aria-label="Previous"><svg width="16" height="30" viewBox="0 0 16 30" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M15 1L1 15l14 14"/></svg></button>
    <button class="carousel-btn next" type="button" aria-label="Next"><svg width="16" height="30" viewBox="0 0 16 30" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 1l14 14L1 29"/></svg></button>
    <div class="carousel-dots"></div>
  </div>
</section>
<section class="section" aria-labelledby="insta-title">
  <h2 class="title" id="insta-title">INSTAGRAM</h2>
  <div class="insta-grid" id="insta-feed">{fallback}</div>
  <div class="insta-actions">
    <button class="btn" type="button" id="insta-more" hidden>Load more</button>
    <a class="btn" href="{IG_URL}" target="_blank" rel="noopener">{IG.format(s=16)} @mabasi_lab</a>
  </div>
</section>"""
page("index.html", "index.html", "MABASI | WE PRINT | CHAMPAGNE SWITZERLAND",
     "Mabasi is your one stop shop for all print needs, from screen printing to embroidery our 20 years of experience will bring all your projects to life.",
     home)

# ------------------------------------------------------------------ GALLERIES
TIPS = {
    "screen-printing": "Screen printing on all textiles and promotional items: paper, cardboard, stickers, posters, metal, plastics and more. Ideal for runs with strong, durable colours.",
    "pad-printing": "Pad printing, up to 4 colours, on circular, small or flat objects: glasses, bottles, cosmetics vials, carpenter meters, corkscrews, knives and more.",
    "transfers": "Screenprinted or DTF digital transfers, made in-house and pressed on sport, promotional and fashion textiles.",
    "embroidery": "Embroidery on heavy weight textiles: polos, sweatshirts, softshells, bags, caps… Patches can also be provided.",
}
blocks = []
for slug, name, _, _ in SERVICES:
    items = "".join(
        f'<button type="button" data-full="assets/img/gallery/{slug}-{n:02d}.jpg" aria-label="Open {name.lower()} picture {n}"><img src="assets/img/gallery/{slug}-{n:02d}-thumb.jpg" alt="{name.title()} by Mabasi – {n}" loading="lazy" width="600" height="600"></button>'
        for n in range(1, GALLERY_COUNT + 1))
    blocks.append(f"""
<section class="gallery-section" id="{slug}" aria-labelledby="{slug}-t">
  <div class="gallery-head">
    <h{'1' if slug == 'screen-printing' else '2'} class="title" id="{slug}-t">{name}</h{'1' if slug == 'screen-printing' else '2'}>
    <span class="info"><button type="button" aria-label="About {name.lower()}">i</button><span class="tip" role="tooltip">{TIPS[slug]}</span></span>
  </div>
  <div class="gallery-grid">{items}</div>
</section>""")
lightbox = """
<div class="lightbox" role="dialog" aria-modal="true" aria-label="Picture viewer" aria-hidden="true">
  <img alt="">
  <button class="lb-close" type="button" aria-label="Close"><svg width="22" height="22" viewBox="0 0 22 22" stroke="currentColor" stroke-width="2"><path d="M2 2l18 18M20 2L2 20"/></svg></button>
  <button class="lb-prev" type="button" aria-label="Previous"><svg width="16" height="30" viewBox="0 0 16 30" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M15 1L1 15l14 14"/></svg></button>
  <button class="lb-next" type="button" aria-label="Next"><svg width="16" height="30" viewBox="0 0 16 30" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 1l14 14L1 29"/></svg></button>
  <p class="lb-count"></p>
</div>"""
page("galleries.html", "galleries.html", "GALLERIES | Mabasi",
     "Screen printing, pad printing, transfers and embroidery made by Mabasi in Champagne, Switzerland.",
     hero("galleries-hero.jpg", "Screen printing press at Mabasi") + "".join(blocks) + lightbox)

# ------------------------------------------------------------------ SUPPLIERS
best = "".join(f'<a href="{u}" target="_blank" rel="noopener"><img src="assets/img/{f}" alt="{a}" loading="lazy"></a>' for f, a, u in SUPPLY)
CATS = [
    ("PROMOTIONAL ITEMS", ["J.Harvest &amp; Frost", "Cutter &amp; Buck", "Just hoods", "Cottover", "Anvil", "FDM", "Switcher",
                           "Stedman", "Clique", "Stanley / Stella", "Gildan", "Continental", "Printer active wear", "James Harvest",
                           "Fruit of the Loom", "Slazenger", "Bella + Canvas", "B&amp;C Collection", "Stormtech Performance",
                           "Los Angeles Apparel", "American Apparel", "Tee Jays"]),
    ("SPORTS", ["Maxim Athletic", "Scott", "Mammut", "Nike", "Erima", "Adidas", "Puma", "Russel", "Craft"]),
    ("WORKWEAR", ["Karlowsky", "Bargear", "Yoko", "Pro Job", "Dickies", "Snickers", "Mascot", "Engelbert Strauss"]),
    ("KIDS", ["Baby Bugz"]),
    ("HATS &amp; ACCESSORIES", ["Atlantis", "Beechfield", "Yupong", "Result headwear", "Flexfit", "Bags by Jassz", "Westford Mill",
                                 "Bag Base", "Dakine", "Quadra", "Shogun", "Stabila", "Hultafors"]),
    ("PAPER", ["Antalis", "Papyrus", "Fischer Papier"]),
]
cats = "".join(
    f'<div class="supplier-block"><h3>{c}</h3><ul{" style=\"columns:1\"" if len(l) == 1 else ""}>' + "".join(f"<li>{x}</li>" for x in l) + "</ul></div>"
    for c, l in CATS)
page("suppliers.html", "suppliers.html", "SUPPLIERS | Mabasi",
     "Textile and promotional brands supplied and printed by Mabasi: Stanley/Stella, Gildan, Continental, Clique and many more.",
     hero("suppliers-hero.jpg", "Mabasi suppliers") + f"""
<section class="section">
  <h1 class="title">BEST SELLERS</h1>
  <div class="container"><div class="brand-grid">{best}</div></div>
</section>
<section class="section section--tight" aria-labelledby="all-t">
  <h2 class="title" id="all-t">ALL SUPPLIERS</h2>
  {cats}
</section>""")

# ------------------------------------------------------------------ PARTNERS
PARTNERS = [("festineuch.png", "Festineuch", "https://festineuch.ch/"),
            ("parabole.png", "Parabôle", "https://www.parabolefestival.ch/"),
            ("festipiousse.png", "Festipiousse", "https://piousse.ch/"),
            ("swisskicks.png", "Swisskicks", "http://www.swisskicks.ch/"),
            ("porte-bonheur.png", "Porte-Bonheur", "https://www.porte-bonheur.ch/"),
            ("ochsner.png", "Ochsner Sport", "https://www.ochsnersport.ch/fr/shop/")]
plist = "".join(f'<a class="reveal" href="{u}" target="_blank" rel="noopener"><img src="assets/img/{f}" alt="{a}" loading="lazy"></a>' for f, a, u in PARTNERS)
page("partners.html", "partners.html", "PARTNERS | Mabasi",
     "Festivals, shops and brands that trust Mabasi for their prints.",
     hero("partners-hero.jpg", "Mabasi workshop") + f"""
<section class="section">
  <h1 class="title">PARTNERS</h1>
  <div class="partner-list">{plist}</div>
</section>""")

# ------------------------------------------------------------------ ABOUT
page("about.html", "about.html", "ABOUT | Mabasi",
     "Established in 2004 in Lausanne, Mabasi is a screen printing, pad printing, transfer and embroidery workshop located in Champagne (VD), Switzerland.",
     hero("about-hero.jpg", "Screen printing machine") + """
<section class="section">
  <div class="container about">
    <h1 class="title title--left">HISTORY</h1>
    <div class="copy">
      <p>Established in March 2004, in Lausanne Switzerland, Mabasi originaly was designing and producing skateboard Swiss made accessories. In April 2006, Mabasi took over a wellknown screenprinting workshop located in Champagne (CH). In October 2019, Mabasi again took a turn, by introducing Pad-printing and circular printing machinery. We take great pride in supplying short terms delivery production, with high end quality and durable prints…and locally printed!</p>
      <p>In 2024, we’ve celebrated our 20 years in this business! Taking this opportunity, we are stoked to present you our new company identity!</p>
      <p>We are looking forward to the next 20 years together!</p>
    </div>
    <img class="reveal" src="assets/img/about-team.jpg" alt="The Mabasi team in front of the workshop" width="1400" height="1400" loading="lazy">
  </div>
</section>""")

# ------------------------------------------------------------------ CONTACT
page("contact.html", "contact.html", "CONTACT | Mabasi",
     "Mabasi – Chemin de la Plantaz 7, 1424 Champagne, Switzerland. +41 24 436 12 34 – info@mabasi.com",
     f"""
<section class="section section--tight">
  <div class="container">
    <h1 class="title">CONTACT US</h1>
    <div class="contact-cols">
      <div><h3>Address</h3><p><a href="https://maps.google.com/?q=Chemin+de+la+Plantaz+7,+1424+Champagne" target="_blank" rel="noopener">Chemin de la Plantaz 7<br>1424 Champagne Switzerland</a></p></div>
      <div><h3>Contact</h3><p><a href="tel:+41244361234">+41 24 436 1234</a><br><a href="mailto:info@mabasi.com">info@mabasi.com</a></p></div>
      <div><h3>Opening Hours</h3><div class="hours"><span>Mon - Thu</span><span>8:30 - 12:00 | 13:30 - 17:00</span><span>Friday</span><span>8:30 - 12:00 | 13:30 - 16:00</span></div></div>
    </div>
    <div class="social">
      <a href="{FB_URL}" target="_blank" rel="noopener" aria-label="Mabasi Facebook">{FB.format(s=16)}</a>
      <a href="{IG_URL}" target="_blank" rel="noopener" aria-label="Mabasi Instagram">{IG.format(s=16)}</a>
    </div>
  </div>
</section>
<script type="application/ld+json">{json.dumps({
    "@context": "https://schema.org", "@type": "LocalBusiness", "name": "Mabasi", "url": SITE,
    "image": SITE + "assets/img/og-image.jpg", "telephone": "+41244361234", "email": "info@mabasi.com",
    "address": {"@type": "PostalAddress", "streetAddress": "Chemin de la Plantaz 7", "postalCode": "1424",
                "addressLocality": "Champagne", "addressRegion": "VD", "addressCountry": "CH"},
    "openingHoursSpecification": [
        {"@type": "OpeningHoursSpecification", "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday"], "opens": "08:30", "closes": "12:00"},
        {"@type": "OpeningHoursSpecification", "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday"], "opens": "13:30", "closes": "17:00"},
        {"@type": "OpeningHoursSpecification", "dayOfWeek": "Friday", "opens": "08:30", "closes": "12:00"},
        {"@type": "OpeningHoursSpecification", "dayOfWeek": "Friday", "opens": "13:30", "closes": "16:00"}],
    "sameAs": [FB_URL, IG_URL]}, ensure_ascii=False)}</script>""", hero=False)

# ------------------------------------------------------------------ TERMS
page("terms.html", "terms.html", "TERMS & CONDITION | Mabasi",
     "Mabasi general terms and conditions.",
     """
<section class="section section--tight legal-center">
  <h1 class="title">TERMS &amp; CONDITIONS</h1>
  <a class="btn btn--gold" href="assets/terms-and-conditions.pdf" target="_blank" rel="noopener" download>Download terms &amp; conditions
    <svg width="14" height="16" viewBox="0 0 14 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M7 1v11M2 7l5 5 5-5M1 15h12"/></svg></a>
</section>""", hero=False)

# ------------------------------------------------------------------ PRIVACY
privacy = (PARTIALS / "privacy.html").read_text(encoding="utf-8")
page("privacy.html", "privacy.html", "PRIVACY POLICY | Mabasi",
     "How Mabasi Lab handles your data when visiting mabasi.com.", privacy, hero=False)

# ------------------------------------------------------------------ 404
page("404.html", "404.html", "Page not found | Mabasi", "This page does not exist.", """
<section class="section legal-center">
  <h1 class="title">PAGE NOT FOUND</h1>
  <p>Sorry, this page doesn’t exist (anymore).</p>
  <p style="margin-top:30px"><a class="btn" href="index.html">Back to home</a></p>
</section>""", hero=False)

# ------------------------------------------------------------------ CREATE (configurateur)
create_body = (PARTIALS / "create.html").read_text(encoding="utf-8")
page("create.html", "create.html", "CREATE YOUR PRINT | Mabasi",
     "Design your own DTF transfer sheet, stickers, t-shirt or tote bag online: upload your logo, place it, and get a quote from Mabasi.",
     create_body, hero=False,
     extra_css=f'\n<link rel="stylesheet" href="assets/create.css?v={VER}">',
     scripts=f'\n<script src="assets/create.js?v={VER}" defer></script>')
print("ok")

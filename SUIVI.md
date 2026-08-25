# SUIVI DU PROJET — SITE ZE ARCHITECTURE

> Dernière mise à jour : 25 août 2026
> Ce fichier sert de mémoire. Le lire en début de session pour reprendre où on en est.

---

## 0 quater. CORRECTIFS D'AUDIT — HYGIÈNE, SEO, PERF, I18N (25 août 2026)

Audit complet lecture-seule puis correctifs « chirurgicaux » appliqués :

- **Git** : `.chrome-tmp/` (634 fichiers de profil Chrome, ~160 Mo) sorti du dépôt
  (`git rm -r --cached`) et ajouté au `.gitignore`. ⚠️ Il reste dans l'HISTORIQUE Git
  (pack ~64 Mo) — si besoin un jour : filtrage d'historique (`git filter-repo`), sinon on ignore.
- **Domaine** : `zearchitecture.fr` / `www` ne résolvent pas (DNS inexistant). Tous les
  canonicals, og:url, twitter:image, sitemap.xml (21 URLs), robots.txt ET le champ
  `_next` du formulaire pointent désormais vers **https://zearchitecture.vercel.app**.
  🔁 **Quand le domaine sera branché** : find/replace global
  `zearchitecture.vercel.app` → `www.zearchitecture.fr` dans *.html, sitemap.xml, robots.txt.
- **og:image** : nouveau `assets/images/og-image.jpg` 1200×630 (181 Ko, recadrée de la
  villa Mansbay via sips). Remplace `hero.svg` (SVG non supporté par FB/X/WhatsApp)
  sur index, projets, a-propos, contact. Les fiches projet gardent leur propre photo.
- **Images** : PNG brut portrait 2,3 Mo supprimé (0 référence ; l'optimisé reste).
  7 photos > 420 Ko converties en **WebP q72** (cwebp) : 3,5 Mo → 2,0 Mo environ,
  ex cafe-ontario-1 548→329 Ko. Références .jpg→.webp mises à jour dans 6 HTML.
  Reste une piste : convertir TOUT le catalogue en WebP (grosse marge de gain).
- **i18n formulaire** : messages de validation traduits FR/EN — nouvelles clés
  `form.error.name/email/message`, `form.sending`, `err404.*` (300 clés FR = 300 EN).
  `main.js` : helper `t(key, fallback)` qui lit `I18N[lang]`.
- **Apostrophes** : défauts HTML normalisés en apostrophe typographique
  (`d.intérieur` → `d’intérieur`, etc.) — plus de points visibles au flash/no-JS.
- **Page 404.html** créée (header/logo/langue réutilisés, noindex, clés err404).
  Servie automatiquement par Vercel sur les URLs inconnues.
- **Minification RÉELLE** : csso-cli + terser (npx) au lieu des simples copies.
  main.min.js 13,7 Ko → 7,5 Ko. Syntaxe vérifiée (node --check).
- **Auth Git réparée** : le trousseau macOS contenait un `x-access-token` (créé par la
  CLI Vercel pour un autre compte) sans droits sur phonelab26-collab/ZEARCHITECTURE,
  utilisé en priorité par git → effacé. `gh auth setup-git` branché (compte
  phonelab26-collab). Le push HTTPS restant bloqué après upload (interception TLS
  locale probable) → bascule en **SSH** : clé ed25519 générée + enregistrée via
  `gh ssh-key add`, push via git@github.com (voir ~/.ssh/config).

---

## 0 bis. ÉTAT ANTÉRIEUR (résumés)

## 0. REFONTE ESTHÉTIQUE « ZAHA » (24 août 2026)

Refonte du langage visuel inspirée du site zha.com (inspiration design uniquement —
aucun texte/image/logo ZHA copié). Zineb est fan de Zaha Hadid.

- **Hero manifeste** : titre en 3 lignes géantes empilées (jusqu'à 11vw),
  révélation ligne par ligne au chargement (`line-inner` + keyframes `lineUp`).
- **Palette monochrome durcie** : `--color-ink: #000`, `--color-dark: #000`,
  gris neutres froids, hairlines `#e6e6e6`.
- **Section Journal** (nouvelle, home) : carrousel horizontal scroll-snap avec
  compteur « 01 / 03 », flèches rondes, barre de progression fine.
  Alimentée par les 3 projets réels (statuts « En cours »).
- **Numérotation éditoriale** des sections home : 01 Journal · 02 Travaux choisis
  · 03 Expertises · 04 Le cabinet (corrige l'ancien ordre incohérent).
- **Cartes projets** : la pastille flottante `.project-index` est remplacée par un
  en-tête `.project-head` (catégorie à gauche, numéro à droite, filet dessous)
  AU-DESSUS de l'image, façon grille ZHA.
- **Page Projets** : compteur de résultats dans la barre de filtres
  (`#visible-count` + suffixe FR/EN, mis à jour au filtrage et au changement de langue).
- **i18n** : nouvelles clés `home.journal.*` et `proj.count.one/many` (FR/EN).
  Nouvel événement DOM `lang:applied` émis par `applyLang()` pour resynchroniser
  les compteurs.
- **Minifiés** : `style.min.css` / `main.min.js` / `i18n.min.js` régénérés
  (copie des sources — pas d'outillage minification dispo hors workspace).

Fichiers touchés : `css/style.css(+min)`, `index.html`, `projets.html`,
`js/main.js(+min)`, `js/i18n.js(+min)`.

---

## 0 ter. INTÉGRATION DU CATALOGUE RÉEL (25 août 2026)

Achraf a déposé `~/Downloads/SITE WEB ZE ARCHITECTURE /` (141 fichiers, 158 Mo) :
photos réelles de projets + logo. Tout est intégré :

- **115 photos optimisées** via `sips` (max 1600px, qualité 68) → 34 Mo au total.
  Dossiers sources à noms avec espaces parasites → import scripté avec résolution
  insensible aux espaces (script dans /tmp, non versionné).
- **17 projets au catalogue** (14 nouvelles fiches + 3 mises à jour), navigation
  circulaire prev/next sur toute la chaîne. Ordre : Villa Mansbay · Grain de Café ·
  Resto La Bohème · Café Ontario · Café La Zone · Cabinet ORL · Kitchen Mansouria ·
  Airbnb Marius Boyer · Sport et Loisirs · Villa Harhoura · Villa Garden Paradise ·
  Immeuble R+2 Ben Slimane · Immeuble R+4 Bouskoura · Villa Almaz · Villa David ·
  Centre Estivage El Jadida · Groupe Scolaire.
- **Statuts** : Livré (photos réelles), En cours (Grain de Café, Sport et Loisirs),
  En étude (rendus 3D).
- **Grain de Café** : lieu corrigé en « Orchidées Mansiman, Mohammedia » (validé Achraf).
- **Logo Zineb** (`logo-transparent-noire`) : header de toutes les pages (inversé en
  blanc sur le hero sombre via CSS filter) + favicon PNG partout.
- **Accueil** : Journal = Grain de Café / Sport et Loisirs / Villa Mansbay ;
  Travaux choisis = Mansbay (large) / Grain de Café / La Zone ; les 4 images des
  Expertises utilisent désormais de vraies photos (plus aucun SVG placeholder là).
- **i18n** : 292 clés FR = 292 EN, zéro manquante. Nouvelles clés proj.4→proj.17.
- **projets.html** : grille de 17 cartes, filtres inchangés
  (housing/cultural/tertiary/interior), compteur initial 17.
- **sitemap.xml** : 21 URLs, lastmod 2026-08-25.
- ⚠️ Lieux non précisés par Achraf : Cabinet ORL et Groupe Scolaire affichés « Maroc ».
- Les .skp (SketchUp) des dossiers sources ne sont pas utilisables web — ignorés.

Fichiers touchés : 14 nouvelles pages `projets/*.html`, 3 pages projets régénérées,
`index.html`, `projets.html`, `a-propos.html`, `contact.html`, `js/i18n.js(+min)`,
`css/style.css(+min)`, `sitemap.xml`, `assets/images/projets/**`, `assets/images/logo.png`.

---

## 0 bis. FINITION VISUELLE (24 août 2026)

Passe de polissage après la refonte Zaha :

- **Home** : sections réordonnées pour que la numérotation éditoriale soit
  séquentielle à l'écran — 01 Journal · 02 Travaux choisis · 03 Expertises
  · 04 Le cabinet (le teaser « Le cabinet » était affiché avant « Expertises »).
- **Révélation « rideau » des médias** : les images projets/journal/expertises
  se dévoilent par le haut via `clip-path` (cohérent avec l'effet rideau de la
  navigation), piloté par les classes `.reveal` existantes.
- **Boutons `.btn`** : survol façon rideau (`clip-path`, `--btn-fill`) au lieu
  du simple changement de fond — même langage que la navigation.
- **Marquee footer** : pause de l'animation au survol.
- **Indicateur « Défiler »** (hero) : micro-animation de pulsation verticale.
- **Minifiés régénérés avec les vrais outils** : `csso-cli` (style.min.css
  34,4 Ko → 24,7 Ko) et `terser` (main.min.js 11,6 Ko → 6,2 Ko,
  i18n.min.js 19,3 Ko → 16,3 Ko).
- **Hygiène** : `.gitignore` exclut désormais `.env*` ; suppression de
  `opencode.json` du dépôt (contenait une clé API — ⚠️ clé toujours présente
  dans l'historique git, à révoquer/régénérer côté fournisseur).
- **sitemap.xml** : lastmod → 2026-08-24.

Fichiers touchés : `index.html`, `css/style.css(+min)`, `js/main.min.js`,
`js/i18n.min.js`, `sitemap.xml`, `.gitignore`, `opencode.json` (supprimé).


### Cache-busting (25 août 2026)
- Toutes les pages chargent `style.min.css?v=20260825`, `main.min.js?v=…`, `i18n.min.js?v=…`.
- ⚠️ À CHAQUE modification de style.css / main.js / i18n.js : incrémenter `v=` dans
  les 21 pages HTML (sinon les visiteurs voient l'ancienne version en cache).

---

## 1. ÉTAT ACTUEL DU SITE

### Coordonnées en ligne (vérifiées)
| Élément | Valeur |
|---------|--------|
| 🏢 Nom du cabinet | ZE Architecture |
| 👩🏼‍💼 Fondatrice | **Zineb El Mabrouki** |
| ✉️ Email | **ze.architecture13@gmail.com** |
| 📱 Tél. mobile | **+212 (0) 665 115 230** |
| ☎️ Tél. fixe | **+212 (0) 521 093 536** |
| 📍 Adresse | Angle Bd Gherb et Chenguite, Imm Mezzour RDC, **Mohammedia, Maroc** |
| 🌍 Localisation | Mohammedia (Maroc) — +1 mobile, +1 fixe |

### Stack technique
- HTML / CSS / Vanilla JS statique (aucun framework)
- i18n FR/EN maison (`js/i18n.js` → minifié)
- FormSubmit.io pour le formulaire de contact
- Google Fonts : Archivo

### Structure des fichiers
```
site archi zineb/
├── index.html          (Accueil)
├── projets.html        (Galerie projets + filtres)
├── a-propos.html       (Cabinet)
├── contact.html        (Contact + formulaire FormSubmit)
├── projets/            (7 fiches projets)
│   ├── villa-horizon.html
│   ├── maison-linea.html
│   ├── atelier-lumiere.html
│   ├── tour-serena.html
│   ├── residence-artistes.html
│   ├── pavillon-mineral.html
│   └── appartement-lumina.html
├── css/                (style.css + style.min.css)
├── js/                 (main.js + main.min.js, i18n.js + i18n.min.js)
├── assets/images/      (hero, about, project-1 à 7 en SVG)
├── sitemap.xml         (11 URLs, lastmod 2026-08-07)
├── robots.txt
├── SUIVI.md            ← ce fichier
└── Animalo/            (AUTRE projet Flutter — ne pas mélanger)
```

---

## 2. HISTORIQUE DES MODIFICATIONS

### 7 août 2026 — Audit + corrections majeures
- [x] **Audit complet** réalisé → `AUDIT_RAPPORT.md`, `SOLUTIONS_TECHNIQUES.md`, `PROMPT_TRAVAIL.md`
- [x] **Formulaire de contact fonctionnel** : envoi réel vers `ze.architecture13@gmail.com` via **FormSubmit**
  - Sujet + template table + honeypot anti-spam
  - Redirection `?sent=1` → message de succès
- [x] **Validation formulaire** : nom/email/message au blur + au submit, erreurs inline, scroll vers le 1er champ
- [x] **Sitemap** mis à jour (lastmod → 2026-08-07)
- [x] **Minification** : style.min.css (-29%), main.min.js (-31%), i18n.min.js (-15%)
- [x] Les 11 pages HTML pointent vers les versions `.min` (originaux conservés)
- [x] **Découverte** : les 7 pages projets existaient déjà (audit initial était erroné sur ce point)

### 15 août 2026 — Mise à jour coordonnées
- [x] **Email** : `studio@zearchitecture.fr` → `ze.architecture13@gmail.com` (13 occurrences, + endpoint FormSubmit + fichiers .md)
- [x] **Téléphones** : +212 (0) 665 115 230 et +212 (0) 521 093 536 (footers + page contact, liens cliquables)
- [x] **Adresse** : Angle Bd Gherb et Chenguite, Imm Mezzour RDC, Mohammedia, Maroc
- [x] **Cabinet → Mohammedia** : hero (« Basé à Mohammedia »), tags footer, marquees, meta descriptions, carte SVG du contact, footer « Mohammedia — Maroc » (FR + EN)
- [x] **Nom fondatrice** : Zineb El Amrani → **Zineb El Mabrouki** (a-propos + i18n FR/EN + alt image)

### 17 août 2026 — Projets réels + Déploiement
- [x] **Drive architecte récupéré** : 2 zips (Aménagements Cafés, Sport & Loisirs)
- [x] **13 photos importées** dans `assets/images/projets/` (grain-de-cafe ×8, sport-et-loisirs ×5)
- [x] **7 projets fictifs remplacés** par les vrais (anciennes pages archivées dans `projets/_ancien/`)
  - Grain de Café — Mansouria, Mohammedia (Intérieur, 8 photos)
  - Sport et Loisirs — Casablanca (Tertiaire, 5 photos)
  - Café La Zone — Bernoussi, Casablanca (Intérieur, **pas de photo** — placeholder hero.svg)
- [x] **3 pages détail créées** : grain-de-cafe.html, sport-et-loisirs.html, cafe-la-zone.html
- [x] `i18n.js` nettoyé (blocs proj.4-7 supprimés), 130 clés FR = EN
- [x] `projets.html`, `index.html`, `sitemap.xml` mis à jour
- [x] **Git init + dépôt GitHub** : https://github.com/phonelab26-collab/ZEARCHITECTURE
  - `.gitignore` + `.vercelignore` excluent **Animalo/** (projet séparé, non touché)
- [x] **Déploiement Vercel** : https://zearchitecture.vercel.app (200 OK sur toutes les pages)

### Fichiers modifiés depuis (11 et 14 août — fait hors session, à vérifier)
- `index.html`, `projets.html`, `sitemap.xml` ont été modifiés le 11 août
- `.DS_Store` le 14 août
- Un dossier `Animalo/` (projet Flutter) est apparu — **projet séparé, ne pas confondre**

---

## 3. CE QUI RESTE À FAIRE

### ⚠️ En attente de votre apport (bloquant pour projets)
- [ ] **Lieux réels des 7 projets** : vous devez me donner chaque projet avec son emplacement
  - Villes annoncées : Casa Ben Slimane, Ain Sebaa, Casablanca (+ Mohammedia)
  - Actuellement encore : Villa Horizon (Saint-Jean-Cap-Ferrat), Maison Linéa (Bordeaux), Atelier Lumière (Paris), Tour Séréna (Lyon), Résidence d'artistes (Marseille), Pavillon Minéral (Annecy), Appartement Lumina (Paris)
- [ ] **Photos réelles des projets** : remplacer les SVG placeholder par les vraies photos
  - Images actuelles : `assets/images/project-1.svg` → `project-7.svg`

### 🟠 À faire
- [ ] Mettre à jour les descriptions de projets (textes FR/EN dans `i18n.js` si les projets changent)
- [ ] Vérifier le `sitemap.xml` une fois les lieux mis à jour
- [ ] Tester l'envoi réel du formulaire (valider la confirmation FormSubmit → activation)
- [ ] Google Analytics (optionnel)
- [ ] Déploiement en ligne (pas encore fait — le site tourne en local uniquement)

### 🟢 Bonus / plus tard
- [ ] Git + versionning
- [ ] Vraies photos du cabinet / portrait de Zineb
- [ ] Open Graph images dédiées (1200×630)
- [ ] Pense-bête : fichier `AGENTS.md` pour automatiser le suivi

---

## 4. COMMANDES UTILES

### Lancer le site en local
```bash
cd "/Users/zineb/Documents/site archi zineb"
python3 -m http.server 8090
# puis ouvrir : http://localhost:8090/
```

### Arrêter le serveur
```bash
kill $(lsof -ti:8090)
```

### Régénérer les fichiers minifiés (après modification de style.css / main.js / i18n.js)
```bash
npx --yes csso-cli css/style.css --output css/style.min.css
npx --yes terser js/main.js --output js/main.min.js
npx --yes terser js/i18n.js --output js/i18n.min.js
```

### Vérifier qu'aucune info obsolète ne traîne
```bash
grep -rn "El Amrani\|studio@zearchitecture\|33100000000\|12 rue des Architectes" .
```

---

## 5. PENSER À NOTER À CHAQUE SESSION
1. ✅ Ce qui a été fait (date + description)
2. 📍 Où on en est (état d'avancement)
3. ⏭️ Prochaine étape
4. ⚠️ Points bloquants (ex: en attente des lieux/photos projets)

---

## 6. CONTEXTE SUPPLEMENTAIRE
- **FormSubmit** : à la 1ère soumission réelle, un email de confirmation sera envoyé à `ze.architecture13@gmail.com` — cliquer une fois pour activer la réception.
- **i18n** : 174 clés FR = 174 clés EN (vérifié, aucune clé manquante).
- **Navigation projets** : chaîne circulaire fonctionnelle (villa-horizon → atelier-lumière → tour-serena → residence-artistes → pavillon-mineral → maison-linea → appartement-lumina → villa-horizon).
- Les documents `AUDIT_RAPPORT.md`, `SOLUTIONS_TECHNIQUES.md`, `PROMPT_TRAVAIL.md` restent disponibles pour référence.

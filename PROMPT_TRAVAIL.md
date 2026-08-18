# PROMPT DE TRAVAIL - ZE ARCHITECTURE
## Tâches à réaliser pour la mise en production

---

## 🔴 PHASE 1: CRITIQUE (URGENT - À faire immédiatement)

### TÂCHE 1.1: Configurer le formulaire de contact fonctionnel
**Priorité:** CRITIQUE | **Temps estimé:** 15 minutes | **Impact:** Très haut

**Objectif:**
Remplacer le formulaire de contact actuel (qui ne fait que afficher un message) par une solution fonctionnelle permettant aux clients de vraiment vous envoyer des messages.

**Ce qu'il faut faire:**

1. **Choisir une solution:**
   - Option A (Recommandée): Formspree.io - Gratuit, simple, 0 serveur nécessaire
   - Option B: EmailJS - Plus de contrôle, UI plus avancée
   - Option C: Backend maison - Plus complexe, plus cher

2. **Si Formspree:**
   - Créer compte gratuit sur https://formspree.io
   - Créer un nouveau formulaire → copier l'ID (ex: `f/abc123xyz`)
   - Modifier `contact.html` ligne 112: ajouter `action="https://formspree.io/f/VOTRE_ID"` et `method="POST"`
   - Ajouter champ caché pour redirection: `<input type="hidden" name="_next" value="https://www.zearchitecture.fr/contact.html?success=true" />`
   - Supprimer/commenter le code demo dans `main.js` lignes 186-198
   - Tester: Soumettre le formulaire → vous devez recevoir un email

**Fichiers à modifier:**
- `contact.html` (ligne 112)
- `main.js` (lignes 186-198)

**Critères de succès:**
- ✅ Formulaire soumis → email reçu avec les données
- ✅ Confirmation "Merci" affichée à l'utilisateur
- ✅ Utilisateur redirigé après soumission

---

### TÂCHE 1.2: Corriger les données de contact
**Priorité:** CRITIQUE | **Temps estimé:** 5 minutes | **Impact:** Haute

**Objectif:**
Remplacer les coordonnées fictives par les vraies coordonnées du cabinet.

**Ce qu'il faut faire:**

1. Identifier les vraies coordonnées:
   - Adresse réelle du cabinet
   - Téléphone réel (actuellement: +33 1 00 00 00 00 → FAUX)
   - Email (ze.architecture13@gmail.com ✅)
   - Horaires de bureau

2. Mettre à jour tous les fichiers:
   - `contact.html` lignes 94, 98, 102, 106
   - `projets.html` lignes 195, 198, 210-211
   - `a-propos.html` lignes 190, 193, 197, 198
   - `index.html` lignes 249-255
   - `i18n.js` lignes 195, 413

3. Tester: Vérifier que les données s'affichent correctement sur chaque page

**Fichiers à modifier:**
- `contact.html`
- `projets.html`
- `a-propos.html`
- `index.html`
- `i18n.js`

**Critères de succès:**
- ✅ Adresse affichée correctement
- ✅ Téléphone cliquable (lien tel:)
- ✅ Email cliquable (lien mailto:)

---

### TÂCHE 1.3: Mettre à jour le sitemap.xml
**Priorité:** CRITIQUE | **Temps estimé:** 2 minutes | **Impact:** Moyenne

**Objectif:**
Corriger la date de dernière modification du sitemap pour indiquer à Google que le site a été mis à jour.

**Ce qu'il faut faire:**

1. Ouvrir `sitemap.xml`
2. Remplacer toutes les occurrences de `<lastmod>2026-08-06</lastmod>` par `<lastmod>2026-08-07</lastmod>`
3. Vérifier que le sitemap est valide en ligne: https://www.xml-sitemaps.com/validate-xml-sitemap.html

**Fichiers à modifier:**
- `sitemap.xml` (lignes 5, 11, 17, 23, 29, 35, 41, 47, 53, 59, 65)

**Critères de succès:**
- ✅ Sitemap valide (pas d'erreur XML)
- ✅ Dates à jour

---

## 🟠 PHASE 2: HAUTE PRIORITÉ (Semaine 1)

### TÂCHE 2.1: Créer les 7 pages détail des projets
**Priorité:** HAUTE | **Temps estimé:** 3-4 heures | **Impact:** Très haut

**Objectif:**
Le sitemap référence 7 pages de projets qui n'existent pas. Ces pages sont des points d'entrée SEO importants. Les créer pour que les utilisateurs puissent voir les détails de chaque projet.

**Ce qu'il faut faire:**

1. **Créer le dossier `projets/` s'il n'existe pas déjà**

2. **Créer 7 fichiers HTML:**
   - `projets/villa-horizon.html`
   - `projets/maison-linea.html`
   - `projets/atelier-lumiere.html`
   - `projets/tour-serena.html`
   - `projets/residence-artistes.html`
   - `projets/pavillon-mineral.html`
   - `projets/appartement-lumina.html`

3. **Pour chaque fichier:**
   - Copier la structure du template fourni dans SOLUTIONS_TECHNIQUES.md
   - Remplacer les placeholders:
     - `PROJET_NOM` → ex: "Villa Horizon"
     - `PROJET_ID` → ex: "villa-horizon"
     - `NUM` → numéro du projet (1-7)
     - `PROJET_IMAGE` → ex: "project-1.svg"
     - `PROJET_DESCRIPTION` → texte du i18n.js
   - Les traductions existent déjà dans `i18n.js` (ne pas créer de nouvelles clés)

4. **Tester:**
   - Vérifier que chaque page s'affiche correctement
   - Vérifier les liens de navigation précédent/suivant
   - Vérifier multilingue FR/EN
   - Vérifier responsive (mobile/desktop)

**Fichiers à créer:**
- `projets/villa-horizon.html`
- `projets/maison-linea.html`
- `projets/atelier-lumiere.html`
- `projets/tour-serena.html`
- `projets/residence-artistes.html`
- `projets/pavillon-mineral.html`
- `projets/appartement-lumina.html`

**Critères de succès:**
- ✅ Les 7 pages existent et retournent 200 OK (pas de 404)
- ✅ Chaque page affiche les bonnes données (nom, description, specs)
- ✅ Les liens précédent/suivant fonctionnent
- ✅ Multilingue fonctionne (FR/EN)
- ✅ Responsive sur mobile et desktop
- ✅ Aucun lien cassé (toutes les images chargent)

---

### TÂCHE 2.2: Ajouter validation du formulaire de contact
**Priorité:** HAUTE | **Temps estimé:** 45 minutes | **Impact:** Moyenne

**Objectif:**
Améliorer l'UX du formulaire en validant les données avant l'envoi et affichant des messages d'erreur clairs.

**Ce qu'il faut faire:**

1. **Remplacer le code du formulaire dans `main.js` lignes 186-198** par le code complet fourni dans SOLUTIONS_TECHNIQUES.md Solution 4

2. **Ajouter les styles CSS pour les erreurs** à la fin de `style.css`

3. **Tester:**
   - Essayer d'envoyer le formulaire vide → erreurs affichées
   - Essayer avec un email invalide → erreur
   - Essayer avec données valides → soumis correctement
   - Vérifier messages d'erreur en temps réel (au blur/submit)
   - Tester sur mobile et desktop

**Fichiers à modifier:**
- `main.js`
- `css/style.css`
- `contact.html` (ajouter structure pour messages d'erreur si besoin)

**Critères de succès:**
- ✅ Messages d'erreur affichés pour champ vide
- ✅ Erreur si email invalide
- ✅ Validation en temps réel (blur)
- ✅ Validation au submit
- ✅ Aucun formulaire envoyé incomplet
- ✅ Responsive sur mobile

---

### TÂCHE 2.3: Minifier CSS et JavaScript
**Priorité:** HAUTE | **Temps estimé:** 20 minutes | **Impact:** Moyenne

**Objectif:**
Réduire la taille des fichiers CSS/JS de 40-50% pour améliorer la performance du site.

**Ce qu'il faut faire:**

1. **Minifier le CSS:**
   - Copier contenu de `css/style.css`
   - Aller sur https://cssnano.co/
   - Coller et copier le résultat minifié
   - Créer `css/style.min.css` avec le contenu minifié

2. **Minifier le JavaScript:**
   - Copier contenu de `js/main.js`
   - Aller sur https://www.toptal.com/developers/javascript-minifier
   - Coller et copier le résultat minifié
   - Créer `js/main.min.js` avec le contenu minifié
   - Idem pour `js/i18n.js` → `js/i18n.min.js`

3. **Mettre à jour tous les fichiers HTML:**
   - Remplacer les références des CSS/JS par les versions .min
   - `<link rel="stylesheet" href="css/style.min.css" />`
   - `<script src="js/i18n.min.js"></script>`
   - `<script src="js/main.min.js"></script>`

4. **Tester:**
   - Vérifier que le site fonctionne correctement
   - Vérifier animations toujours lisses
   - Vérifier multilingue fonctionne
   - Vérifier formulaire fonctionne
   - Mesurer performance Lighthouse

**Fichiers à modifier/créer:**
- Créer `css/style.min.css`
- Créer `js/main.min.js`
- Créer `js/i18n.min.js`
- Modifier tous les fichiers HTML (index, projets, contact, a-propos, et les 7 pages projets)

**Critères de succès:**
- ✅ style.min.css réduit de 40%+ (de ~50KB à ~30KB)
- ✅ main.min.js réduit de 40%+
- ✅ Toutes les fonctionnalités encore opérationnelles
- ✅ Performance Lighthouse CSS/JS > 90

---

## 🟡 PHASE 3: MOYENNE PRIORITÉ (Semaine 2)

### TÂCHE 3.1: Ajouter Open Graph meta tags pour réseaux sociaux
**Priorité:** MOYENNE | **Temps estimé:** 30 minutes | **Impact:** Basse-Moyenne

**Objectif:**
Améliorer l'affichage du site quand il est partagé sur Facebook, LinkedIn, Twitter en ajoutant images et descriptions optimisées.

**Ce qu'il faut faire:**

1. **Pour chaque page détail projet**, ajouter après la ligne 17:
   ```html
   <meta property="og:image" content="https://www.zearchitecture.fr/assets/images/project-NUM-og.jpg" />
   <meta property="og:image:width" content="1200" />
   <meta property="og:image:height" content="630" />
   <meta name="twitter:card" content="summary_large_image" />
   ```

2. **Créer des images OG optimisées:**
   - 1200x630px pour chaque projet
   - Exporter à partir des assets existants

3. **Tester:**
   - Utiliser https://www.opengraph.xyz/
   - Vérifier que les images s'affichent correctement
   - Vérifier les descriptions
   - Tester sur Twitter, Facebook

**Fichiers à modifier:**
- Les 7 pages projets (lignes 17-20)

**Critères de succès:**
- ✅ Partage sur réseaux sociaux affiche image + titre + description
- ✅ Images optimisées 1200x630px

---

### TÂCHE 3.2: Ajouter Google Analytics
**Priorité:** MOYENNE | **Temps estimé:** 15 minutes | **Impact:** Basse-Moyenne

**Objectif:**
Suivre les visiteurs, les pages visitées, les conversions (formulaire).

**Ce qu'il faut faire:**

1. **Créer un compte Google Analytics:**
   - Aller sur https://analytics.google.com
   - Créer une propriété pour votre site
   - Copier l'ID de suivi (format: G-XXXXXXXXXX)

2. **Ajouter le code tracking** avant `</head>` dans TOUS les fichiers HTML:
   ```html
   <script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
   <script>
     window.dataLayer = window.dataLayer || [];
     function gtag(){dataLayer.push(arguments);}
     gtag('js', new Date());
     gtag('config', 'G-XXXXXXXXXX');
   </script>
   ```

3. **Remplacer** `G-XXXXXXXXXX` par votre ID réel

4. **Tester:**
   - Ouvrir le site en mode incognito
   - Naviguer quelques pages
   - Voir les données en temps réel sur Google Analytics

**Fichiers à modifier:**
- `index.html`
- `projets.html`
- `contact.html`
- `a-propos.html`
- Les 7 pages projets

**Critères de succès:**
- ✅ Google Analytics reçoit des données
- ✅ Pages vues comptabilisées
- ✅ Clics formulaire trackés (si config GA4 events)

---

### TÂCHE 3.3: Vérifier accessibilité WCAG
**Priorité:** MOYENNE | **Temps estimé:** 1 heure | **Impact:** Moyenne

**Objectif:**
S'assurer que le site est accessible aux personnes en situation de handicap.

**Ce qu'il faut faire:**

1. **Test Lighthouse:**
   - Ouvrir site en Chrome
   - Devtools → Lighthouse
   - Exécuter audit Accessibility
   - Noter les problèmes (objectif: > 90)

2. **Test clavier:**
   - Naviguer au clavier uniquement (Tab, Entrée, Échap)
   - Vérifier que tous les boutons/liens sont accessibles
   - Vérifier que les focus sont visibles

3. **Test screenreader (optionnel mais recommandé):**
   - Télécharger NVDA (gratuit) ou utiliser VoiceOver (macOS)
   - Tester la lecture du contenu
   - Vérifier que les images ont des alt texts
   - Vérifier que les boutons ont des aria-labels

4. **Vérifier contraste:**
   - Aller sur https://www.tpgi.com/color-contrast-checker/
   - Vérifier que texte/fond ont bon contraste (ratio > 4.5:1)

**Fichiers à tester:**
- Tous

**Critères de succès:**
- ✅ Lighthouse Accessibility > 90
- ✅ Navigation au clavier complète
- ✅ Focus visible sur tous les éléments
- ✅ Alt texts sur toutes les images
- ✅ ARIA labels sur boutons/formulaires
- ✅ Contraste texte/fond > 4.5:1

---

## 🟢 PHASE 4: BASSE PRIORITÉ (Q2 2027)

### TÂCHE 4.1: Mettre en place Git et versionning
**Priorité:** BASSE | **Temps estimé:** 30 minutes | **Impact:** Maintenance future

**Ce qu'il faut faire:**
- Initialiser repository Git: `git init`
- Créer `.gitignore` (exclure node_modules, .env, etc.)
- Commit initial: `git add . && git commit -m "Initial commit"`
- Créer compte GitHub/GitLab
- Pousser le code

---

### TÂCHE 4.2: Configurer CI/CD
**Priorité:** BASSE | **Temps estimé:** 2-3 heures | **Impact:** Maintenance future

**Ce qu'il faut faire:**
- GitHub Actions / GitLab CI pour tester automatiquement
- Déploiement automatique sur staging/production
- Tests Lighthouse automatiques

---

## 📋 CHECKLIST FINALE AVANT LANCEMENT

```
□ Formulaire de contact fonctionnel (emails reçus)
□ Données de contact mises à jour (vraies coordonnées)
□ Sitemap.xml mis à jour (dates)
□ 7 pages projets créées (pas de 404)
□ Tous les liens testés (aucun cassé)
□ Validation formulaire implémentée
□ CSS/JS minifiés
□ Open Graph meta tags ajoutés (réseaux sociaux)
□ Google Analytics implémenté
□ Tests d'accessibilité (Lighthouse > 90)
□ Test mobile (iPhone, Android)
□ Test desktop (Chrome, Firefox, Safari)
□ SSL/HTTPS activé
□ Sitemap soumis à Google Search Console
□ Robots.txt configuré
□ Performance Lighthouse globale > 85
□ Pas d'erreurs console (F12)
□ Multilingue testé (FR/EN)
```

---

## 🚀 DÉPLOIEMENT

Quand tout est prêt:

1. Faire un dernier commit: `git commit -m "Pre-launch: all fixes applied"`
2. Merger dans main/master
3. Déployer sur production
4. Vérifier site en live
5. Soumettre sitemap à Google Search Console
6. Soumettre URL à Bing Webmaster Tools
7. Vérifier dans Google Search Console après 24-48h

---

## 📞 SUPPORT & QUESTIONS

Si bloqué sur une tâche:
- Consulter SOLUTIONS_TECHNIQUES.md pour les codes
- Consulter AUDIT_RAPPORT.md pour plus de contexte
- Tester sur environnement local avant de déployer

**Bon courage! 🎉**

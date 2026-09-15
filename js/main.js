/* ============================================================
   ZE ARCHITECTURE — Interactions & animations
   ============================================================ */

(function () {
  'use strict';

  /* ---------- Language management ---------- */
  const STORAGE_KEY = 'ze-architecture-lang';
  const html = document.documentElement;
  const supported = ['fr', 'en'];

  function currentLang() {
    try {
      let lang = localStorage.getItem(STORAGE_KEY);
      if (!supported.includes(lang)) lang = 'fr';
      return lang;
    } catch (e) {
      return 'fr';
    }
  }

  function applyLang(lang) {
    html.lang = lang;
    const dict = I18N[lang] || I18N.fr;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      if (dict[key]) el.innerHTML = dict[key];
    });

    document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
      const items = el.dataset.i18nAttr.split(',');
      items.forEach((item) => {
        const [attr, key] = item.split(':');
        if (dict[key]) el.setAttribute(attr, dict[key]);
      });
    });

    document.querySelectorAll('.lang-switch button').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.lang === lang);
    });

    document.querySelectorAll('[data-filter-key]').forEach((btn) => {
      const key = btn.dataset.filterKey;
      if (dict[key]) btn.textContent = dict[key];
    });

    // Notifie les modules (compteurs, carrousel) que la langue a changé
    document.dispatchEvent(new CustomEvent('lang:applied', { detail: { lang } }));
  }

  function setLang(lang) {
    if (!supported.includes(lang)) return;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      // localStorage indisponible (mode privé)
    }
    applyLang(lang);
  }

  document.querySelectorAll('.lang-switch button').forEach((btn) => {
    btn.addEventListener('click', () => setLang(btn.dataset.lang));
  });

  applyLang(currentLang());

  /* ---------- Header scroll state ---------- */
  const header = document.querySelector('.site-header');

  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-solid', window.scrollY > 40);
  }

  if (header) {
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Lien actif dans la navigation ---------- */
  const navLinks = Array.from(document.querySelectorAll('.main-nav a.nav-link'));

  function currentPage() {
    return window.location.pathname.endsWith('/')
      ? 'index.html'
      : window.location.pathname.split('/').pop();
  }

  function setActiveNav(hash) {
    const page = currentPage();
    navLinks.forEach((link) => {
      const url = new URL(link.href, window.location.origin);
      const samePage =
        (url.pathname.endsWith('/') ? 'index.html' : url.pathname.split('/').pop()) === page;
      const isMatch = samePage && url.hash === (hash || '');
      // Sur une même page sans ancre, le lien simple (sans #) reste actif
      const fallback =
        !hash && samePage && !url.hash;
      link.classList.toggle('is-active', Boolean(isMatch || fallback));
    });
  }

  if (navLinks.length) {
    setActiveNav(window.location.hash);

    // Scrollspy : surligne la section correspondante pendant le défilement
    const spyTargets = Array.from(
      new Set(
        navLinks
          .map((link) => new URL(link.href, window.location.origin).hash)
          .filter(Boolean)
      )
    )
      .map((h) => document.getElementById(h.slice(1)))
      .filter(Boolean);

    if ('IntersectionObserver' in window && spyTargets.length) {
      const visible = new Map();

      const spy = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => visible.set(entry.target.id, entry.isIntersecting));

          const currentId = Array.from(visible.entries()).find(([, v]) => v);
          if (currentId) {
            const id = '#' + currentId[0];
            if (window.location.hash !== id) {
              history.replaceState(null, '', id);
            }
            setActiveNav(id);
          } else if (window.scrollY < window.innerHeight * 0.5) {
            history.replaceState(null, '', window.location.pathname);
            setActiveNav('');
          }
        },
        { rootMargin: '-35% 0px -55% 0px' }
      );

      spyTargets.forEach((t) => spy.observe(t));
    }
  }

  /* ---------- Mobile navigation ---------- */
  const burger = document.querySelector('.burger');
  const mobileNav = document.querySelector('.mobile-nav');

  function closeMobileNav() {
    if (!burger || !mobileNav) return;
    burger.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    mobileNav.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  if (burger && mobileNav) {
    burger.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('is-open');
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileNav);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mobileNav.classList.contains('is-open')) {
        closeMobileNav();
        burger.focus();
      }
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Animated counters ---------- */
  function animateCount(el) {
    const target = parseInt(el.dataset.count, 10);
    if (isNaN(target)) return;
    const duration = 1600;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const counters = document.querySelectorAll('.stat .number[data-count]');
  if (counters.length) {
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCount(entry.target);
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.4 }
      );
      counters.forEach((c) => io.observe(c));
    } else {
      counters.forEach(animateCount);
    }
  }

  /* ---------- Project filtering (Projets page) ---------- */
  const filterBar = document.querySelector('.filter-bar');
  if (filterBar) {
    const buttons = filterBar.querySelectorAll('button');
    const cards = document.querySelectorAll('.project-card');

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');

        const filter = btn.dataset.filter;
        cards.forEach((card) => {
          const show = filter === 'all' || card.dataset.cat === filter;
          card.style.display = show ? '' : 'none';
        });

        cards.forEach((card) => {
          if (card.style.display !== 'none') {
            card.classList.remove('is-visible');
            card.offsetHeight;
            card.classList.add('is-visible');
          }
        });
      });
    });
  }

  /* ---------- Helper ---------- */
  function pad(n) {
    return String(n).padStart(2, '0');
  }

  /* ---------- Journal carousel (accueil) ---------- */
  const journalTrack = document.querySelector('.journal-track');
  if (journalTrack) {
    const cards = Array.from(journalTrack.querySelectorAll('.journal-card'));
    const prevBtn = document.querySelector('[data-journal-prev]');
    const nextBtn = document.querySelector('[data-journal-next]');
    const currentEl = document.querySelector('[data-journal-current]');
    const barEl = document.querySelector('.journal-progress .bar');

    function updateJournal() {
      const max = journalTrack.scrollWidth - journalTrack.clientWidth;
      const ratio = max > 0 ? journalTrack.scrollLeft / max : 1;
      const idx = Math.round(ratio * (cards.length - 1));

      if (currentEl) currentEl.textContent = pad(idx + 1);
      if (barEl) barEl.style.transform = 'scaleX(' + (max > 0 ? ratio : 1) + ')';
      if (prevBtn) prevBtn.disabled = journalTrack.scrollLeft <= 2;
      if (nextBtn) nextBtn.disabled = journalTrack.scrollLeft >= max - 2;
    }

    function step(dir) {
      const first = journalTrack.querySelector('.journal-card');
      if (!first) return;
      const gap = parseFloat(getComputedStyle(journalTrack).columnGap) || 0;
      journalTrack.scrollBy({
        left: dir * (first.getBoundingClientRect().width + gap),
        behavior: 'smooth'
      });
    }

    if (prevBtn) prevBtn.addEventListener('click', () => step(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => step(1));
    journalTrack.addEventListener('scroll', () => requestAnimationFrame(updateJournal), { passive: true });
    window.addEventListener('resize', updateJournal);
    updateJournal();
  }

  /* ---------- Compteur de projets visibles (page Projets) ---------- */
  const visibleCountEl = document.getElementById('visible-count');
  if (visibleCountEl) {
    const suffixEl = document.getElementById('visible-suffix');

    function countVisible() {
      return Array.from(document.querySelectorAll('.project-card'))
        .filter((card) => card.style.display !== 'none').length;
    }

    function renderVisibleCount() {
      const n = countVisible();
      visibleCountEl.textContent = pad(n);
      if (suffixEl) {
        const lang = ['fr', 'en'].includes(html.lang) ? html.lang : 'fr';
        const dict = I18N[lang] || I18N.fr;
        suffixEl.textContent = n > 1 ? dict['proj.count.many'] : dict['proj.count.one'];
      }
    }

    document.querySelectorAll('.filter-bar button').forEach((btn) => {
      btn.addEventListener('click', () => setTimeout(renderVisibleCount, 0));
    });

    document.addEventListener('lang:applied', renderVisibleCount);
    renderVisibleCount();
  }

  /* ---------- Contact form (validation + envoi FormSubmit) ---------- */
  const form = document.querySelector('.contact-form');
  if (form) {
    const nameInput = form.querySelector('#name');
    const emailInput = form.querySelector('#email');
    const messageInput = form.querySelector('#message');
    const submitBtn = form.querySelector('button[type="submit"]');
    const successMsg = form.querySelector('.form-success');

    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Message localisé : lit I18N[lang] (const globale du script i18n.js), retombe sur le FR
    function t(key, fallback) {
      const lang = ['fr', 'en'].includes(html.lang) ? html.lang : 'fr';
      const dict = typeof I18N !== 'undefined' ? (I18N[lang] || I18N.fr) : {};
      return dict[key] || fallback;
    }

    function showError(input, msg) {
      input.classList.add('has-error');
      let err = input.parentElement.querySelector('.error-message');
      if (!err) {
        err = document.createElement('span');
        err.className = 'error-message';
        input.parentElement.appendChild(err);
      }
      err.textContent = msg;
    }

    function clearError(input) {
      input.classList.remove('has-error');
      const err = input.parentElement.querySelector('.error-message');
      if (err) err.remove();
    }

    function validateField(input, rule, msg) {
      if (!rule(input.value)) {
        showError(input, msg);
        return false;
      }
      clearError(input);
      return true;
    }

    [nameInput, emailInput, messageInput].forEach((input) => {
      if (!input) return;
      input.addEventListener('blur', () => {
        const rules = {
          name: () => input.value.trim() !== '',
          email: () => input.value.trim() !== '' && emailRe.test(input.value.trim()),
          message: () => input.value.trim() !== ''
        };
        const msgs = {
          name: t('form.error.name', 'Veuillez entrer votre nom.'),
          email: t('form.error.email', 'Veuillez entrer une adresse email valide.'),
          message: t('form.error.message', 'Veuillez entrer un message.')
        };
        validateField(input, rules[input.id], msgs[input.id]);
      });
    });

    form.addEventListener('submit', (e) => {
      const ok =
        validateField(nameInput, (v) => v.trim() !== '', t('form.error.name', 'Veuillez entrer votre nom.')) &&
        validateField(emailInput, (v) => v.trim() !== '' && emailRe.test(v.trim()), t('form.error.email', 'Veuillez entrer une adresse email valide.')) &&
        validateField(messageInput, (v) => v.trim() !== '', t('form.error.message', 'Veuillez entrer un message.'));

      if (!ok) {
        e.preventDefault();
        const firstError = form.querySelector('.has-error');
        if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = t('form.sending', 'Envoi…');
      }
      if (successMsg) {
        successMsg.classList.add('is-visible');
      }
    });
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Success message on return from form ---------- */
  if (/[?&]sent=1/.test(window.location.search)) {
    const successMsg = document.querySelector('.form-success');
    if (successMsg) {
      successMsg.classList.add('is-visible');
      successMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
      history.replaceState(null, '', window.location.pathname);
    }
  }
})();

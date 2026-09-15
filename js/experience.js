/* Cinematic pacing, depth and small interaction layers for the homepage. */
(function () {
  'use strict';

  const body = document.body;
  if (!body.classList.contains('home-atelier')) return;

  const hero = document.querySelector('.hero--atelier');
  const skip = document.getElementById('intro-skip');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const hoverCapable = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const chapters = [...document.querySelectorAll('[data-chapter]')];
  const journeyLinks = [...document.querySelectorAll('.journey-nav a')];
  const progress = document.querySelector('.journey-progress');
  const projectCards = [...document.querySelectorAll('.project-card')];
  let raf = 0;
  let introTimer = 0;

  body.classList.add('has-experience');

  function text(key, fallback) {
    const lang = document.documentElement.lang === 'en' ? 'en' : 'fr';
    return typeof I18N !== 'undefined' ? (I18N[lang]?.[key] || fallback) : fallback;
  }

  function completeIntro() {
    clearTimeout(introTimer);
    body.classList.remove('is-intro', 'is-intro-active');
    if (skip) skip.hidden = true;
    try { sessionStorage.setItem('ze-architecture-intro', 'seen'); } catch { /* Private mode. */ }
  }

  function startIntro() {
    let seen = false;
    try { seen = sessionStorage.getItem('ze-architecture-intro') === 'seen'; } catch { /* Private mode. */ }
    if (seen || reducedMotion.matches) {
      completeIntro();
      return;
    }
    body.classList.add('is-intro');
    if (skip) skip.hidden = false;
    requestAnimationFrame(() => body.classList.add('is-intro-active'));
    introTimer = window.setTimeout(completeIntro, 3600);
  }

  skip?.addEventListener('click', completeIntro);
  startIntro();

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function renderDepth() {
    raf = 0;
    const viewport = window.innerHeight || 1;
    const documentHeight = Math.max(1, document.documentElement.scrollHeight - viewport);
    const scrollProgress = clamp(window.scrollY / documentHeight, 0, 1);
    if (progress) progress.style.setProperty('--journey-progress', `${scrollProgress * 100}%`);

    if (hero) {
      const heroProgress = clamp(window.scrollY / Math.max(1, hero.offsetHeight), 0, 1);
      hero.style.setProperty('--stage-shift', `${heroProgress * -18}px`);
      hero.style.setProperty('--stage-scale', `${1 + heroProgress * .025}`);
    }

    for (const chapter of chapters) {
      const rect = chapter.getBoundingClientRect();
      const distance = (rect.top + rect.height * .5 - viewport * .5) / viewport;
      chapter.style.setProperty('--chapter-shift', `${clamp(-distance * 9, -12, 12)}px`);
      chapter.style.setProperty('--chapter-tilt', `${clamp(distance * .18, -.25, .25)}deg`);
    }
  }

  function requestDepth() {
    if (!raf) raf = requestAnimationFrame(renderDepth);
  }

  window.addEventListener('scroll', requestDepth, { passive: true });
  window.addEventListener('resize', requestDepth, { passive: true });
  requestDepth();

  if ('IntersectionObserver' in window) {
    const chapterObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.target.classList.toggle('is-current', entry.isIntersecting));
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
    chapters.forEach((chapter) => chapterObserver.observe(chapter));

    const journeyObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        journeyLinks.forEach((link) => link.classList.toggle('is-active', link.hash === `#${entry.target.id}`));
      });
    }, { rootMargin: '-32% 0px -58% 0px', threshold: 0 });
    chapters.forEach((chapter) => journeyObserver.observe(chapter));
  }

  if (hoverCapable && !reducedMotion.matches) {
    projectCards.forEach((card) => {
      const media = card.querySelector('.project-media');
      if (!media) return;
      card.addEventListener('pointermove', (event) => {
        const rect = media.getBoundingClientRect();
        media.style.setProperty('--light-x', `${((event.clientX - rect.left) / rect.width) * 100}%`);
        media.style.setProperty('--light-y', `${((event.clientY - rect.top) / rect.height) * 100}%`);
        card.classList.add('is-hovered');
      }, { passive: true });
      card.addEventListener('pointerleave', () => card.classList.remove('is-hovered'));
      card.addEventListener('focusin', () => card.classList.add('is-hovered'));
      card.addEventListener('focusout', () => card.classList.remove('is-hovered'));
    });
  }

  function markMissingImage(image) {
    if (!image.closest('.project-media, .journal-media, .expertise-media, .about-teaser .media')) return;
    const holder = image.parentElement;
    holder.classList.add('media-missing');
    if (!holder.querySelector('.media-missing-label')) {
      const label = document.createElement('span');
      label.className = 'media-missing-label';
      label.textContent = text('home.media.unavailable', 'Photographie non fournie');
      holder.appendChild(label);
    }
  }

  document.querySelectorAll('img').forEach((image) => {
    image.addEventListener('error', () => markMissingImage(image), { once: true });
    if (image.complete && !image.naturalWidth) markMissingImage(image);
  });

  document.addEventListener('lang:applied', () => {
    document.querySelectorAll('.media-missing-label').forEach((label) => {
      label.textContent = text('home.media.unavailable', 'Photographie non fournie');
    });
  });

  window.addEventListener('pagehide', () => {
    clearTimeout(introTimer);
    cancelAnimationFrame(raf);
  }, { once: true });
})();

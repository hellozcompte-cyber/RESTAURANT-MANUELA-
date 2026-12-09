/* =========================================
   MANUELA — Interactions et animations
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Écran de chargement ---------- */
  const loader = document.getElementById('loader');
  const hideLoader = () => {
    loader.classList.add('hidden');
    // Déclenche l'animation du hero après le chargement
    document.querySelectorAll('.hero .reveal').forEach(el => el.classList.add('visible'));
  };
  window.addEventListener('load', () => setTimeout(hideLoader, 400));
  setTimeout(hideLoader, 2500); // sécurité si une image tarde

  /* ---------- Année du footer ---------- */
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- Header : fond au défilement + masquage en descendant ---------- */
  const header = document.getElementById('header');
  const backToTop = document.getElementById('backToTop');
  const heroBg = document.getElementById('heroBg');
  let lastScroll = 0;
  let ticking = false;

  const onScroll = () => {
    const y = window.scrollY;

    header.classList.toggle('scrolled', y > 50);
    // Masque le header quand on descend, le réaffiche quand on remonte
    header.classList.toggle('hide', y > lastScroll && y > 400 && !navLinks.classList.contains('open'));
    document.body.classList.toggle('header-hidden', header.classList.contains('hide'));
    backToTop.classList.toggle('show', y > 600);

    // Effet parallaxe léger sur l'image d'accueil
    if (y < window.innerHeight) {
      heroBg.style.transform = `translateY(${y * 0.35}px)`;
    }

    lastScroll = y;
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });

  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- Menu mobile ---------- */
  const burger = document.getElementById('burger');
  const navLinks = document.getElementById('navLinks');

  const toggleMenu = (force) => {
    const open = typeof force === 'boolean' ? force : !navLinks.classList.contains('open');
    navLinks.classList.toggle('open', open);
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    document.body.classList.toggle('no-scroll', open);
  };

  burger.addEventListener('click', () => toggleMenu());
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggleMenu(false)));

  /* ---------- Lien actif selon la section visible ---------- */
  const sections = document.querySelectorAll('section[id]');
  const links = document.querySelectorAll('.nav-link');

  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
        });
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  sections.forEach(s => sectionObserver.observe(s));

  /* ---------- Apparition des éléments au défilement ---------- */
  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach((el, i) => {
    if (el.closest('.hero')) return; // le hero est géré par le loader
    // Petit décalage en cascade pour les éléments d'une même grille
    if (el.parentElement.classList.contains('gallery-grid') || el.parentElement.classList.contains('contact-grid')) {
      el.style.transitionDelay = `${Array.from(el.parentElement.children).indexOf(el) * 0.1}s`;
    }
    revealObserver.observe(el);
  });

  /* ---------- Compteurs animés ---------- */
  const animateCounter = (el) => {
    const target = +el.dataset.target;
    const duration = 2000;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ralentit à la fin
      el.textContent = Math.floor(eased * target).toLocaleString('fr-FR');
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target.toLocaleString('fr-FR') + (target >= 1000 ? '+' : '');
    };
    requestAnimationFrame(step);
  };

  const counterObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });

  document.querySelectorAll('.counter').forEach(c => counterObserver.observe(c));

  /* ---------- Carte : barre des rubriques (Nos sauces, Nos grillades...) ---------- */
  const menuNav = document.querySelector('.menu-nav');
  const chips = Array.from(document.querySelectorAll('.menu-chip'));
  const menuSections = document.querySelectorAll('.menu-section');

  const setActiveChip = (id) => {
    chips.forEach(chip => {
      const on = chip.getAttribute('href') === `#${id}`;
      chip.classList.toggle('active', on);
      if (on && menuNav) {
        // Sur téléphone, la barre défile pour garder la rubrique active visible
        const left = chip.offsetLeft - (menuNav.clientWidth - chip.offsetWidth) / 2;
        menuNav.scrollTo({ left, behavior: 'smooth' });
      }
    });
  };

  const menuSectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => { if (entry.isIntersecting) setActiveChip(entry.target.id); });
  }, { rootMargin: '-35% 0px -60% 0px' });
  menuSections.forEach(s => menuSectionObserver.observe(s));

  chips.forEach(chip => chip.addEventListener('click', () => setActiveChip(chip.getAttribute('href').slice(1))));

  /* ---------- Photos des plats en grand (lightbox) ---------- */
  const allDishImgs = Array.from(document.querySelectorAll('.dish-media img'));
  let galleryImgs = allDishImgs;
  const visibleDishImgs = () => allDishImgs;
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  let currentIndex = 0;

  const showImage = (index) => {
    if (!galleryImgs.length) return;
    currentIndex = (index + galleryImgs.length) % galleryImgs.length;
    const img = galleryImgs[currentIndex];
    lightboxImg.style.opacity = 0;
    setTimeout(() => {
      lightboxImg.onload = () => (lightboxImg.style.opacity = 1);
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      if (lightboxImg.complete) lightboxImg.style.opacity = 1;
    }, 150);
  };

  const openLightbox = (clickedImg) => {
    galleryImgs = visibleDishImgs();
    showImage(Math.max(0, galleryImgs.indexOf(clickedImg)));
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  };

  const closeLightbox = () => {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
  };

  allDishImgs.forEach(img => img.parentElement.addEventListener('click', () => openLightbox(img)));
  document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
  document.getElementById('lightboxPrev').addEventListener('click', e => { e.stopPropagation(); showImage(currentIndex - 1); });
  document.getElementById('lightboxNext').addEventListener('click', e => { e.stopPropagation(); showImage(currentIndex + 1); });
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) toggleMenu(false);
      return;
    }
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showImage(currentIndex - 1);
    if (e.key === 'ArrowRight') showImage(currentIndex + 1);
  });

  /* ---------- Carrousel des avis ---------- */
  const slides = document.getElementById('slides');
  const slideCount = slides.children.length;
  const dotsContainer = document.getElementById('sliderDots');
  let slideIndex = 0;
  let autoplay;

  for (let i = 0; i < slideCount; i++) {
    const dot = document.createElement('button');
    dot.setAttribute('aria-label', `Avis ${i + 1}`);
    dot.addEventListener('click', () => { goToSlide(i); restartAutoplay(); });
    dotsContainer.appendChild(dot);
  }

  const goToSlide = (i) => {
    slideIndex = (i + slideCount) % slideCount;
    slides.style.transform = `translateX(-${slideIndex * 100}%)`;
    dotsContainer.querySelectorAll('button').forEach((d, j) => d.classList.toggle('active', j === slideIndex));
  };

  const restartAutoplay = () => {
    clearInterval(autoplay);
    autoplay = setInterval(() => goToSlide(slideIndex + 1), 5000);
  };

  // Glisser au doigt sur mobile
  let touchStartX = 0;
  slides.addEventListener('touchstart', e => (touchStartX = e.touches[0].clientX), { passive: true });
  slides.addEventListener('touchend', e => {
    const diff = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(diff) > 50) {
      goToSlide(slideIndex + (diff < 0 ? 1 : -1));
      restartAutoplay();
    }
  });

  goToSlide(0);
  restartAutoplay();

  /* ---------- Formulaire de réservation ---------- */
  const form = document.getElementById('reservationForm');
  const success = document.getElementById('formSuccess');
  const dateInput = document.getElementById('date');

  // Interdit les dates passées
  const today = new Date();
  dateInput.min = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().split('T')[0];

  const rules = {
    nom: v => v.trim().length >= 2 || 'Veuillez indiquer votre nom.',
    tel: v => /^[0-9 +().-]{8,}$/.test(v.trim()) || 'Numéro de téléphone invalide.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || 'Adresse email invalide.',
    date: v => {
      if (!v) return 'Choisissez une date.';
      if (new Date(v + 'T00:00').getDay() === 1) return 'Nous sommes fermés le lundi.';
      return true;
    },
    heure: v => !!v || 'Choisissez une heure.',
    personnes: v => !!v || 'Nombre de personnes ?'
  };

  const validateField = (input) => {
    const rule = rules[input.name];
    if (!rule) return true;
    const result = rule(input.value);
    const field = input.closest('.field');
    const error = field.querySelector('.error');
    if (result === true) {
      field.classList.remove('invalid');
      error.textContent = '';
      return true;
    }
    field.classList.remove('invalid');
    void field.offsetWidth; // relance l'animation
    field.classList.add('invalid');
    error.textContent = result;
    return false;
  };

  form.querySelectorAll('input, select').forEach(input => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      if (input.closest('.field').classList.contains('invalid')) validateField(input);
    });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const inputs = Array.from(form.querySelectorAll('input, select'));
    const allValid = inputs.map(validateField).every(Boolean);
    if (!allValid) return;

    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Envoi en cours...';

    // Simulation d'envoi (à brancher sur un vrai service plus tard)
    setTimeout(() => {
      const data = Object.fromEntries(new FormData(form));
      const dateFr = new Date(data.date + 'T00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
      success.textContent = `Merci ${data.nom} ! Votre demande pour ${data.personnes} personne(s) le ${dateFr} à ${data.heure} a bien été envoyée.`;
      success.classList.add('show');
      form.reset();
      btn.disabled = false;
      btn.textContent = 'Confirmer la réservation';
      setTimeout(() => success.classList.remove('show'), 7000);
    }, 1200);
  });

  /* ---------- Favoris (cœurs sur les plats), gardés en mémoire ---------- */
  const FAV_KEY = 'manuela-favoris';
  let favoris = [];
  try { favoris = JSON.parse(localStorage.getItem(FAV_KEY)) || []; } catch (e) { favoris = []; }

  document.querySelectorAll('.dish-card').forEach(card => {
    const btn = card.querySelector('.fav');
    const name = card.querySelector('h4').textContent.trim();
    if (!btn) return;
    const setState = (on) => {
      btn.setAttribute('aria-pressed', on);
      btn.setAttribute('aria-label', `${on ? 'Retirer' : 'Ajouter'} ${name} ${on ? 'des' : 'aux'} favoris`);
    };
    setState(favoris.includes(name));

    btn.addEventListener('click', () => {
      const on = btn.getAttribute('aria-pressed') !== 'true';
      favoris = on ? [...favoris, name] : favoris.filter(f => f !== name);
      try { localStorage.setItem(FAV_KEY, JSON.stringify(favoris)); } catch (e) { /* mémoire indisponible */ }
      setState(on);
      btn.classList.remove('pop');
      void btn.offsetWidth;
      btn.classList.add('pop');
    });
  });
});

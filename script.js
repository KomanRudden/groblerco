/* ============================================================
   GROBLER & CO — script.js
   ============================================================ */

/* === LANGUAGE TOGGLE === */
function setLanguage(lang) {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-en]').forEach(el => {
    const text = lang === 'af' ? el.dataset.af : el.dataset.en;
    if (text !== undefined) el.textContent = text;
  });
  const label = document.getElementById('langLabel');
  if (label) label.textContent = lang === 'en' ? 'Afrikaans' : 'English';
  try { localStorage.setItem('gc-lang', lang); } catch(_) {}
}

/* === HEADER SCROLL SHADOW === */
function initHeader() {
  const header = document.getElementById('siteHeader');
  if (!header) return;
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 12);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* === MOBILE NAV === */
function initMobileNav() {
  const btn  = document.getElementById('navToggle');
  const menu = document.getElementById('mobileMenu');
  if (!btn || !menu) return;

  btn.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
    menu.setAttribute('aria-hidden', !open);
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (!btn.contains(e.target) && !menu.contains(e.target)) {
      menu.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      menu.setAttribute('aria-hidden', 'true');
    }
  });

  // Close on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      menu.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      menu.setAttribute('aria-hidden', 'true');
      btn.focus();
    }
  });
}

/* === GALLERY LIGHTBOX === */
function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  if (!lightbox) return;

  const img     = document.getElementById('lightboxImg');
  const caption = document.getElementById('lightboxCaption');
  const closeBtn = document.getElementById('lightboxClose');

  function openLightbox(src, alt, cap) {
    img.src = src;
    img.alt = alt;
    if (caption) caption.textContent = cap || '';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    img.src = '';
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.gallery-item-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const galleryImg = btn.querySelector('img');
      const figcaption = btn.closest('figure')?.querySelector('figcaption');
      const lang = document.documentElement.lang || 'en';
      const cap  = figcaption ? (figcaption.dataset[lang] || figcaption.textContent) : '';
      // Use a higher-res version for the lightbox
      const src  = galleryImg.src.replace(/w=\d+/, 'w=1200').replace(/q=\d+/, 'q=90');
      openLightbox(src, galleryImg.alt, cap);
    });
  });

  closeBtn?.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !lightbox.hidden) closeLightbox();
  });
}

/* === CONTACT FORM === */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const successEl = document.getElementById('formSuccess');

  function showError(fieldId, msg) {
    const field = document.getElementById(fieldId);
    const errEl = document.getElementById(fieldId + 'Error');
    if (field)  field.classList.add('error');
    if (errEl)  errEl.textContent = msg;
  }
  function clearError(fieldId) {
    const field = document.getElementById(fieldId);
    const errEl = document.getElementById(fieldId + 'Error');
    if (field)  field.classList.remove('error');
    if (errEl)  errEl.textContent = '';
  }

  function validateForm() {
    let valid = true;
    const lang = document.documentElement.lang || 'en';
    const msgs = {
      nameRequired:  lang === 'af' ? 'Voer asseblief u naam in.' : 'Please enter your name.',
      phoneRequired: lang === 'af' ? 'Voer asseblief u foonnommer in.' : 'Please enter your phone number.',
      emailInvalid:  lang === 'af' ? "Voer asseblief 'n geldige e-posadres in." : 'Please enter a valid email address.',
      msgRequired:   lang === 'af' ? 'Voer asseblief u boodskap in.' : 'Please enter your message.',
    };

    clearError('name'); clearError('phone'); clearError('email'); clearError('message');

    const name = form.querySelector('#name');
    if (name && !name.value.trim()) { showError('name', msgs.nameRequired); valid = false; }

    const phone = form.querySelector('#phone');
    if (phone && !phone.value.trim()) { showError('phone', msgs.phoneRequired); valid = false; }

    const email = form.querySelector('#email');
    if (email && email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
      showError('email', msgs.emailInvalid); valid = false;
    }

    const message = form.querySelector('#message');
    if (message && !message.value.trim()) { showError('message', msgs.msgRequired); valid = false; }

    return valid;
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!validateForm()) return;

    const submitBtn = document.getElementById('submitBtn');
    const lang = document.documentElement.lang || 'en';
    const loadingText = lang === 'af' ? 'Stuur...' : 'Sending...';
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = loadingText; }

    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' },
      });

      if (res.ok) {
        form.reset();
        if (successEl) { successEl.hidden = false; successEl.focus(); }
      } else {
        throw new Error('Server error');
      }
    } catch (_) {
      const lang = document.documentElement.lang || 'en';
      alert(lang === 'af'
        ? 'Iets het fout gegaan. Probeer asseblief weer of WhatsApp ons direk.'
        : 'Something went wrong. Please try again or WhatsApp us directly.');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        const lang = document.documentElement.lang || 'en';
        submitBtn.textContent = lang === 'af' ? 'Stuur Boodskap' : 'Send Message';
      }
    }
  });
}

/* === INIT === */
document.addEventListener('DOMContentLoaded', () => {
  // Language toggle
  const langBtn = document.getElementById('langToggle');
  if (langBtn) {
    const saved = (() => { try { return localStorage.getItem('gc-lang'); } catch(_) { return null; } })();
    if (saved) setLanguage(saved);

    langBtn.addEventListener('click', () => {
      const current = document.documentElement.lang || 'en';
      setLanguage(current === 'en' ? 'af' : 'en');
    });
  }

  initHeader();
  initMobileNav();
  initLightbox();
  initContactForm();

  // Footer year
  const yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();
});


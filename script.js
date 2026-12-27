/* ==========================================================================
   VENRA — Interactive Studio Script (Compact Cream, Chocolate & Spotify Theme)
   ========================================================================== */

let STUDIO_EMAIL = 'venradigital@gmail.com';
let FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${STUDIO_EMAIL}`;
const USD_RATE = 84;

const appState = {
  currency: 'inr',
  audience: 'all',
  pricingMode: 'student'
};

document.addEventListener('DOMContentLoaded', () => {
  initAmbientCanvas();
  initCursorGlow();
  initScrollReveal();
  initTiltCards();
  initMobileMenu();
  initHeroFlipper();
  initAudienceSwitcher();
  initCurrencySwitchers();
  initPricingToggle();
  initEstimator();
  initPortfolio();
  initLogoModal();
  initBriefModal();
  initFaqAccordion();
  initBackToTop();
  initCmsHydration();
});

/* --------------------------------------------------------------------------
   1. Ambient Canvas (Spotify Green & Chocolate Brown Particles — Gold Borders Only)
   -------------------------------------------------------------------------- */
function initAmbientCanvas() {
  const canvas = document.getElementById('ambient-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);
  const pointer = { x: -9999, y: -9999 };

  const palette = [
    'rgba(29, 185, 84, 0.45)',
    'rgba(21, 143, 63, 0.36)',
    'rgba(74, 48, 35, 0.32)',
    'rgba(44, 26, 18, 0.25)'
  ];

  const count = Math.min(54, Math.max(26, Math.floor((width * height) / 28000)));
  const particles = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.3,
    vy: (Math.random() - 0.5) * 0.3,
    r: Math.random() * 1.9 + 0.8,
    color: palette[Math.floor(Math.random() * palette.length)],
    phase: Math.random() * Math.PI * 2
  }));

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  window.addEventListener('mousemove', (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  });

  window.addEventListener('mouseleave', () => {
    pointer.x = -9999;
    pointer.y = -9999;
  });

  function render() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (!reducedMotion) {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += 0.022;
      }

      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height;
      if (p.y > height) p.y = 0;

      ctx.save();
      ctx.globalAlpha = 0.55 + Math.sin(p.phase) * 0.4;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dist = Math.hypot(p.x - q.x, p.y - q.y);
        if (dist < 120) {
          ctx.strokeStyle = `rgba(29, 185, 84, ${(1 - dist / 120) * 0.12})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }

      const mDist = Math.hypot(p.x - pointer.x, p.y - pointer.y);
      if (mDist < 155) {
        ctx.strokeStyle = `rgba(74, 48, 35, ${(1 - mDist / 155) * 0.22})`;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(pointer.x, pointer.y);
        ctx.stroke();
      }
    }

    if (!reducedMotion) requestAnimationFrame(render);
  }

  render();
}

/* --------------------------------------------------------------------------
   2. Cursor Spotlight
   -------------------------------------------------------------------------- */
function initCursorGlow() {
  const glow = document.getElementById('cursor-glow');
  if (!glow || window.matchMedia('(pointer: coarse)').matches) return;

  window.addEventListener('mousemove', (e) => {
    glow.style.opacity = '1';
    glow.style.left = `${e.clientX}px`;
    glow.style.top = `${e.clientY}px`;
  });

  document.addEventListener('mouseleave', () => {
    glow.style.opacity = '0';
  });
}

/* --------------------------------------------------------------------------
   3. Scroll Reveal Observer
   -------------------------------------------------------------------------- */
function initScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  els.forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------------------
   4. Subtle Tilt Cards
   -------------------------------------------------------------------------- */
function initTiltCards() {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  document.querySelectorAll('.tilt-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg) translateY(-3px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/* --------------------------------------------------------------------------
   5. Mobile Menu
   -------------------------------------------------------------------------- */
function initMobileMenu() {
  const btn = document.getElementById('mobileMenuBtn');
  const drawer = document.getElementById('mobileDrawer');
  if (!btn || !drawer) return;

  btn.addEventListener('click', () => {
    const isOpen = drawer.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(isOpen));
  });

  drawer.querySelectorAll('a, button').forEach((item) => {
    item.addEventListener('click', () => {
      drawer.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    });
  });
}

/* --------------------------------------------------------------------------
   5b. Interactive Hero Discipline Flipper
   -------------------------------------------------------------------------- */
function initHeroFlipper() {
  const indexEl = document.getElementById('heroFlipIndex');
  const titleEl = document.getElementById('heroFlipTitle');
  const prevBtn = document.getElementById('heroFlipPrev');
  const nextBtn = document.getElementById('heroFlipNext');
  if (!indexEl || !titleEl) return;

  const items = [
    { num: '01/10', title: 'Web Development' },
    { num: '02/10', title: 'Portfolio Websites' },
    { num: '03/10', title: 'Landing Pages' },
    { num: '04/10', title: 'App Development' },
    { num: '05/10', title: 'UI/UX Design' },
    { num: '06/10', title: 'Graphic Designing' },
    { num: '07/10', title: 'Digital E-Books' },
    { num: '08/10', title: 'Social Media Mgmt' },
    { num: '09/10', title: 'Business Automation' },
    { num: '10/10', title: 'Website Maintenance' }
  ];

  let idx = 0;
  function show(nextIdx) {
    idx = (nextIdx + items.length) % items.length;
    titleEl.style.opacity = '0';
    setTimeout(() => {
      indexEl.textContent = items[idx].num;
      titleEl.textContent = items[idx].title;
      titleEl.style.opacity = '1';
    }, 150);
  }

  let timer = setInterval(() => show(idx + 1), 3000);

  function manualStep(delta) {
    clearInterval(timer);
    show(idx + delta);
    timer = setInterval(() => show(idx + 1), 3000);
  }

  prevBtn?.addEventListener('click', () => manualStep(-1));
  nextBtn?.addEventListener('click', () => manualStep(1));
}

/* --------------------------------------------------------------------------
   6. Services Audience & Currency Switchers
   -------------------------------------------------------------------------- */
const SERVICE_COPY = {
  web: {
    all: ['Responsive business sites & e-commerce stores', 'Student portfolios & full-stack capstone apps'],
    student: ['Standout portfolio & resume websites', 'Full-stack capstone & hackathon builds'],
    pro: ['High-converting brand flagships & stores', 'Custom SaaS dashboards & SEO speed']
  },
  app: {
    all: ['Cross-platform Flutter & React Native mobile apps', 'Hackathon, thesis MVPs & startup launches'],
    student: ['University capstone & demo mobile apps', 'Clean documented Flutter / React Native code'],
    pro: ['Production iOS & Android store releases', 'Auth, real-time sync & payment flows']
  },
  uiux: {
    all: ['Wireframes, clickable prototypes & design tokens', 'Case studies & SaaS usability redesigns'],
    student: ['Portfolio-ready UX case studies', 'Clickable Figma mobile & web flows'],
    pro: ['Multi-theme Figma design systems', 'Conversion UX audits & dev handoff']
  },
  graphics: {
    all: ['Logo Design, Brand Identity & Visual Design', 'Posters, Packaging, Business Cards & Social Kits'],
    student: ['Club Logos, Brand Kits & Poster Design', 'Visual Resumes & Social Media Design'],
    pro: ['Custom Logo, Brand Identity & Design System', 'Packaging, Print Posters & Campaign Creatives']
  },
  ebook: {
    all: ['Interactive hyperlinked PDFs, EPUB & Amazon KDP', 'Custom cover design, study guides & workbooks'],
    student: ['Study guides, formatted theses & notes', 'Hyperlinked contents & custom cover'],
    pro: ['Kindle KDP, EPUB & lead-magnet books', 'Editorial typography & launch mockups']
  },
  portfolio: {
    all: ['Personal CV, case studies & custom domain ready', 'Interactive work gallery & recruiter contact links'],
    student: ['Standout internship & placement portfolio site', 'Resume download, project previews & clean SEO'],
    pro: ['Executive & consultant personal brand website', 'Case study layouts, booking & custom domain']
  },
  landing: {
    all: ['Focused single-page product or campaign site', 'Fast load speed, lead capture & clear CTAs'],
    student: ['Hackathon, club event or showcase landing page', 'Clean responsive layout with signup form'],
    pro: ['Conversion-focused SaaS or product launch page', 'Speed-optimized sections, tracking & lead capture']
  },
  social: {
    all: ['Content calendar, reels/carousels & post captions', 'Brand consistency & audience growth strategy'],
    student: ['Creator & campus club monthly feed kit', 'Consistent templates, captions & hashtag sets'],
    pro: ['Full brand calendar, reels/carousel creatives', 'Monthly analytics, scheduling & growth strategy']
  },
  automation: {
    all: ['CRM, WhatsApp/email alerts & form pipelines', 'Automated lead capture & zero-manual syncing'],
    student: ['Automated club forms, sheets & email alerts', 'Smart booking & notification workflows'],
    pro: ['End-to-end CRM, WhatsApp/email & invoice flows', 'Lead routing, Zapier/Make & API integrations']
  },
  maintenance: {
    all: ['Monthly backups, security patches & speed tuning', 'Content updates, bug fixes & uptime monitoring'],
    student: ['Ongoing portfolio updates & hosting care', 'Quick bug fixes & layout tweaks anytime'],
    pro: ['Priority backups, security & speed optimization', 'Regular content edits, SEO checks & uptime care']
  }
};

function renderServicePrices() {
  const key = `${appState.currency}${appState.audience.charAt(0).toUpperCase() + appState.audience.slice(1)}`;
  document.querySelectorAll('.service-price-val').forEach((el) => {
    if (el.dataset[key]) el.textContent = el.dataset[key];
  });
}

function renderPricingCards() {
  const key = `${appState.currency}${appState.pricingMode.charAt(0).toUpperCase() + appState.pricingMode.slice(1)}`;
  document.querySelectorAll('.plan-price .amount').forEach((el) => {
    if (el.dataset[key]) el.textContent = el.dataset[key];
  });
  document.querySelectorAll('.usd-equiv').forEach((el) => {
    if (el.dataset[key]) el.textContent = el.dataset[key];
  });
}

let updateEstimatorDisplay = () => {};

function initCurrencySwitchers() {
  const curBtns = document.querySelectorAll('.currency-btn');
  curBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.currency = btn.dataset.currency;
      curBtns.forEach((b) => b.classList.toggle('active', b.dataset.currency === appState.currency));
      renderServicePrices();
      renderPricingCards();
      updateEstimatorDisplay();
    });
  });
}

function initAudienceSwitcher() {
  const buttons = document.querySelectorAll('.switcher-btn');
  const cards = document.querySelectorAll('.service-card');

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.audience;
      appState.audience = mode;
      buttons.forEach((b) => {
        const active = b.dataset.audience === mode;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      cards.forEach((card) => {
        const list = card.querySelector('.service-list');
        if (list && SERVICE_COPY[card.dataset.service]?.[mode]) {
          list.innerHTML = SERVICE_COPY[card.dataset.service][mode].map((item) => `<li>${item}</li>`).join('');
        }
      });
      renderServicePrices();
    });
  });
}

/* --------------------------------------------------------------------------
   7. Pricing Toggle & Estimator
   -------------------------------------------------------------------------- */
function initPricingToggle() {
  const btns = document.querySelectorAll('.pricing-mode-btn');
  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.pricingMode = btn.dataset.pricingMode;
      btns.forEach((b) => b.classList.toggle('active', b === btn));
      renderPricingCards();
    });
  });
}

function initEstimator() {
  const checks = document.querySelectorAll('.est-check input');
  const audienceSelect = document.getElementById('estAudience');
  const scopeSelect = document.getElementById('estScope');
  const speedSelect = document.getElementById('estSpeed');
  const totalEl = document.getElementById('estTotal');
  const altEl = document.getElementById('estAltCurrency');
  const timelineEl = document.getElementById('estTimeline');
  const lockBtn = document.getElementById('estLockBtn');

  if (!checks.length || !totalEl) return;

  const ratesInr = {
    student: {
      web: 5999, app: 9999, uiux: 3999, graphics: 1499, ebook: 1999,
      portfolio: 2499, landing: 2999, social: 3999, automation: 3999, maintenance: 1499
    },
    pro: {
      web: 14999, app: 24999, uiux: 9999, graphics: 4999, ebook: 5999,
      portfolio: 6999, landing: 7999, social: 9999, automation: 11999, maintenance: 3499
    }
  };
  window.__venraRatesInr = ratesInr;

  const daysMap = {
    web: 7, app: 12, uiux: 5, graphics: 4, ebook: 6,
    portfolio: 4, landing: 4, social: 5, automation: 6, maintenance: 2
  };

  function calculate() {
    const mode = audienceSelect.value;
    const scopeMultiplier = Number(scopeSelect?.value || 1);
    const isExpress = speedSelect.value === 'express';
    const selected = Array.from(checks).filter((c) => c.checked).map((c) => c.value);

    if (selected.length === 0) {
      totalEl.textContent = appState.currency === 'inr' ? '₹0' : '$0';
      if (altEl) altEl.textContent = 'Select at least 1 service';
      timelineEl.textContent = 'Select services to estimate';
      return { inrTotal: 0, usdTotal: 0, selected, mode };
    }

    let subtotal = selected.reduce((sum, key) => sum + ratesInr[mode][key], 0);
    if (selected.length >= 2) subtotal *= 0.9;
    subtotal *= scopeMultiplier;
    if (isExpress) subtotal *= 1.2;

    const inrTotal = Math.round(subtotal);
    const usdTotal = Math.max(15, Math.round(inrTotal / USD_RATE));
    const baseDays = Math.max(...selected.map((k) => daysMap[k])) + (selected.length - 1) * 2;
    const minDays = isExpress ? Math.max(3, Math.round(baseDays * 0.6)) : baseDays;
    const maxDays = isExpress ? Math.max(5, Math.round(baseDays * 0.8)) : baseDays + 5;

    if (appState.currency === 'inr') {
      totalEl.textContent = `₹${inrTotal.toLocaleString('en-IN')}`;
      if (altEl) altEl.textContent = `Approx. $${usdTotal.toLocaleString()} USD`;
    } else {
      totalEl.textContent = `$${usdTotal.toLocaleString()}`;
      if (altEl) altEl.textContent = `Approx. ₹${inrTotal.toLocaleString('en-IN')} INR`;
    }

    timelineEl.textContent = `${minDays}–${maxDays} Days • Adjusts by requirements`;
    return { inrTotal, usdTotal, selected, mode };
  }

  updateEstimatorDisplay = calculate;
  window.__venraRecalcEstimator = calculate;

  checks.forEach((c) => c.addEventListener('change', calculate));
  audienceSelect.addEventListener('change', calculate);
  scopeSelect?.addEventListener('change', calculate);
  speedSelect.addEventListener('change', calculate);

  lockBtn?.addEventListener('click', () => {
    const { inrTotal, usdTotal, selected, mode } = calculate();
    const labelMap = {
      web: 'Web Development',
      app: 'App Development',
      uiux: 'UI/UX Development',
      graphics: 'Graphic Designing',
      ebook: 'E-Book Creation (Digital)',
      portfolio: 'Portfolio Website',
      landing: 'Landing Page',
      social: 'Social Media Management',
      automation: 'Business Automation',
      maintenance: 'Website Maintenance'
    };
    const chosenNames = selected.map((s) => labelMap[s]).join(', ') || 'Custom Bundle';
    openBriefModal({
      track: mode,
      service: selected.length === 1 ? labelMap[selected[0]] : 'Full VENRA Suite',
      budget: `₹${inrTotal.toLocaleString('en-IN')} ($${usdTotal} USD) — ${chosenNames}`
    });
  });

  calculate();
}

/* --------------------------------------------------------------------------
   8. Portfolio Filter & Case Study Lightbox
   -------------------------------------------------------------------------- */
const PROJECT_DATA = {
  aurelia: {
    image: 'portfolio-web.jpg?v=4',
    tag: 'Web Development • E-Commerce',
    title: 'Verdant & Root E-Commerce Storefront',
    desc: 'Built an end-to-end online fruit & organic grocery storefront with live search, category filtering, responsive tablet layout, and quick-add cart flows.',
    specs: ['Responsive Web App', 'Search & Cart Flow', 'Mobile & Tablet Ready', 'Fast Checkout']
  },
  scholarhub: {
    image: 'portfolio-uiux.jpg?v=4',
    tag: 'App Development & UI/UX • Student',
    title: 'ScholarHub Study Planner App',
    desc: 'Designed and prototyped a student study companion app featuring daily progress rings, subject schedules, and modular mobile screens.',
    specs: ['Mobile App UI/UX', 'Figma Component Kit', 'Progress Tracking', '10-Day Sprint']
  },
  prism: {
    image: 'portfolio-graphics.jpg?v=5',
    tag: 'Graphic Designing • Logo, Brand & Design',
    title: 'Kova Logo, Brand & Visual Design',
    desc: 'Crafted complete Graphic Designing deliverables: custom Logo construction, Brand Identity cards, framed Poster Design, and Social Media visual templates.',
    specs: ['Logo Design', 'Brand Identity', 'Poster Design', 'Social Media Kit']
  },
  playbook: {
    image: 'portfolio-ebook.jpg?v=5',
    tag: 'E-Book Creation (Digital)',
    title: 'The Modern Playbook (Digital E-Book)',
    desc: 'Designed and formatted a full digital e-book with custom 3D cover art, two-column tablet chapter layouts, data charts, and clickable PDF/EPUB export.',
    specs: ['Custom Book Cover', 'Interactive PDF', 'Kindle EPUB', 'Editorial Layout']
  }
};

function initPortfolio() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.portfolio-card');
  const modal = document.getElementById('projectModal');
  const closeBtn = document.getElementById('pmClose');
  const reqBtn = document.getElementById('pmRequestBtn');

  let activeProjectTitle = '';

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      cards.forEach((card) => {
        card.classList.toggle('hidden', cat !== 'all' && card.dataset.category !== cat);
      });
    });
  });

  cards.forEach((card) => {
    card.addEventListener('click', () => {
      const data = PROJECT_DATA[card.dataset.project];
      if (!data || !modal) return;
      activeProjectTitle = data.title;
      document.getElementById('pmImage').src = data.image;
      document.getElementById('pmTag').textContent = data.tag;
      document.getElementById('pmTitle').textContent = data.title;
      document.getElementById('pmDesc').textContent = data.desc;
      document.getElementById('pmSpecs').innerHTML = data.specs.map((s) => `<span>${s}</span>`).join('');
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
    });
  });

  function closeModal() {
    modal?.classList.remove('open');
    modal?.setAttribute('aria-hidden', 'true');
  }

  closeBtn?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  reqBtn?.addEventListener('click', () => {
    const titleForBrief = document.getElementById('pmTitle')?.textContent || activeProjectTitle;
    closeModal();
    openBriefModal({ notes: `Inspired by VENRA project: "${titleForBrief}".` });
  });
}

/* --------------------------------------------------------------------------
   9. Logo Spotlight Modal
   -------------------------------------------------------------------------- */
function initLogoModal() {
  const modal = document.getElementById('logoModal');
  const closeBtn = document.getElementById('logoModalClose');
  const closeTextBtn = document.getElementById('logoModalCloseText');
  const briefBtn = document.getElementById('logoModalBriefBtn');

  if (!modal) return;

  function openLogoModal() {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeLogoModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  document.querySelectorAll('[data-open-logo-modal]').forEach((btn) => {
    btn.addEventListener('click', openLogoModal);
  });

  closeBtn?.addEventListener('click', closeLogoModal);
  closeTextBtn?.addEventListener('click', closeLogoModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeLogoModal();
  });

  briefBtn?.addEventListener('click', () => {
    closeLogoModal();
    openBriefModal({ track: 'pro' });
  });
}

/* --------------------------------------------------------------------------
   10. Project Brief Modal — Direct Delivery to venradigital@gmail.com
   -------------------------------------------------------------------------- */
let openBriefModal = () => {};

function initBriefModal() {
  const modal = document.getElementById('briefModal');
  const closeBtn = document.getElementById('briefClose');
  const form = document.getElementById('briefForm');
  const submitBtn = document.getElementById('briefSubmitBtn');
  const successBox = document.getElementById('briefSuccess');
  const successTitle = document.getElementById('briefSuccessTitle');
  const successMsg = document.getElementById('briefSuccessMsg');
  const openEmailBtn = document.getElementById('openEmailAppBtn');
  const copyBtn = document.getElementById('copyBriefBtn');
  const resetBtn = document.getElementById('briefResetBtn');

  const trackEl = document.getElementById('clientTrack');
  const serviceEl = document.getElementById('clientService');
  const budgetEl = document.getElementById('clientBudget');
  const notesEl = document.getElementById('clientNotes');

  let lastPlainBrief = '';

  openBriefModal = (opts = {}) => {
    if (!modal) return;
    form.hidden = false;
    successBox.hidden = true;
    if (opts.track && trackEl) trackEl.value = opts.track;
    if (opts.service && serviceEl) serviceEl.value = opts.service;
    if (opts.budget && budgetEl) budgetEl.value = opts.budget;
    if (opts.notes && notesEl) notesEl.value = opts.notes;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  };

  function closeModal() {
    modal?.classList.remove('open');
    modal?.setAttribute('aria-hidden', 'true');
  }

  document.addEventListener('click', (e) => {
    const bookBtn = e.target.closest('[data-book-service]');
    if (bookBtn) {
      openBriefModal({ service: bookBtn.dataset.bookService });
      return;
    }
    const briefBtn = e.target.closest('[data-open-brief]');
    if (briefBtn) {
      openBriefModal({ track: briefBtn.dataset.openBrief });
      return;
    }
    const tierBtn = e.target.closest('[data-open-brief-tier]');
    if (tierBtn) {
      const mode = appState.pricingMode;
      const tier = tierBtn.dataset.openBriefTier;
      const dynamicAmounts = window.__venraTierAmounts?.[tier];
      const tierAmounts = {
        'Single Craft Sprint': { student: '₹2,499 ($29)', pro: '₹6,999 ($84)' },
        'Brand + Digital Launch': { student: '₹8,999 ($107)', pro: '₹17,999 ($214)' },
        'Full VENRA Suite': { student: '₹14,999 ($179)', pro: '₹24,999 ($299)' }
      };
      const picked = dynamicAmounts?.[mode] || tierAmounts[tier]?.[mode] || '';
      openBriefModal({ track: mode, budget: `${tier} — ${picked}` });
    }
  });

  closeBtn?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      document.getElementById('projectModal')?.classList.remove('open');
      document.getElementById('logoModal')?.classList.remove('open');
    }
  });

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const gotchaVal = document.getElementById('clientGotcha')?.value.trim() || '';
    if (gotchaVal) {
      form.hidden = true;
      successBox.hidden = false;
      return;
    }
    const name = document.getElementById('clientName').value.trim();
    const email = document.getElementById('clientEmail').value.trim();
    const trackLabel = trackEl.value === 'student' ? 'Student' : 'Professional';
    const service = serviceEl.value;
    const budget = budgetEl.value.trim() || 'Flexible by requirements';
    const notes = notesEl.value.trim();

    const subject = `[VENRA Brief] ${service} — ${trackLabel}`;
    lastPlainBrief = [
      `To: ${STUDIO_EMAIL}`,
      `Subject: ${subject}`,
      ``,
      `Name: ${name}`,
      `Email: ${email}`,
      `Track: ${trackLabel}`,
      `Service: ${service}`,
      `Budget: ${budget}`,
      ``,
      `Requirements:`,
      notes
    ].join('\n');

    const mailtoHref = `mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lastPlainBrief)}`;
    if (openEmailBtn) openEmailBtn.href = mailtoHref;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = `Sending to ${STUDIO_EMAIL}...`;
    }

    // Save inquiry to VENRA CMS database + send via FormSubmit in parallel
    let savedToCms = false;
    let deliveredViaFormSubmit = false;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);
    try {
      const [cmsRes, formRes] = await Promise.allSettled([
        fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            email,
            track: trackLabel,
            service,
            budget,
            requirements: notes,
            _gotcha: gotchaVal
          })
        }),
        fetch(FORMSUBMIT_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify({
            name,
            email,
            _replyto: email,
            _subject: subject,
            track: trackLabel,
            service,
            budget,
            requirements: notes,
            _template: 'table'
          }),
          signal: controller.signal
        })
      ]);

      if (cmsRes.status === 'fulfilled' && cmsRes.value.ok) {
        savedToCms = true;
      }
      if (formRes.status === 'fulfilled' && formRes.value.ok) {
        const data = await formRes.value.json().catch(() => ({}));
        deliveredViaFormSubmit = data.success !== 'false' && data.success !== false;
      }
    } catch {
      deliveredViaFormSubmit = false;
    } finally {
      clearTimeout(timeoutId);
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = `Send Brief to ${STUDIO_EMAIL} →`;
      }
    }

    if (deliveredViaFormSubmit || savedToCms) {
      if (successTitle) successTitle.textContent = `Brief Sent to ${STUDIO_EMAIL}!`;
      successMsg.innerHTML = deliveredViaFormSubmit
        ? `Thank you, <strong>${escapeHtml(name)}</strong>! Your <strong>${escapeHtml(service)}</strong> query has been sent directly to <strong>${STUDIO_EMAIL}</strong>.`
        : `Thank you, <strong>${escapeHtml(name)}</strong>! Your <strong>${escapeHtml(service)}</strong> brief was saved to the VENRA Studio desk. Click below if you also want to email ${STUDIO_EMAIL} directly.`;
    } else {
      if (successTitle) successTitle.textContent = `Ready to Send to ${STUDIO_EMAIL}!`;
      successMsg.innerHTML = `Thank you, <strong>${escapeHtml(name)}</strong>! Click below to send your formatted <strong>${escapeHtml(service)}</strong> brief directly to <strong>${STUDIO_EMAIL}</strong>.`;
      const tmpLink = document.createElement('a');
      tmpLink.href = mailtoHref;
      tmpLink.style.display = 'none';
      document.body.appendChild(tmpLink);
      tmpLink.click();
      tmpLink.remove();
    }

    form.hidden = true;
    successBox.hidden = false;
  });

  copyBtn?.addEventListener('click', async () => {
    if (!lastPlainBrief) return;
    try {
      await navigator.clipboard.writeText(lastPlainBrief);
      copyBtn.textContent = `Copied for ${STUDIO_EMAIL}!`;
      setTimeout(() => { copyBtn.textContent = 'Copy Brief Text'; }, 2400);
    } catch {
      copyBtn.textContent = 'Use Email App Button Above';
    }
  });

  resetBtn?.addEventListener('click', () => {
    form.reset();
    form.hidden = false;
    successBox.hidden = true;
  });
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

/* --------------------------------------------------------------------------
   11. FAQ Accordion & Back To Top
   -------------------------------------------------------------------------- */
function initFaqAccordion() {
  const list = document.getElementById('faqList');
  if (!list) return;
  const items = list.querySelectorAll('.faq-item');
  items.forEach((item) => {
    const btn = item.querySelector('.faq-q');
    btn?.addEventListener('click', () => {
      const wasOpen = item.classList.contains('is-open');
      items.forEach((el) => {
        el.classList.remove('is-open');
        el.querySelector('.faq-q')?.setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 360);
  });
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* --------------------------------------------------------------------------
   12. Dynamic CMS Hydration (/api/content with static HTML fallback)
   -------------------------------------------------------------------------- */
function resolveCmsAsset(url) {
  if (!url) return '';
  if (/^https?:\/\//i.test(url) || url.startsWith('/')) return url;
  return '/' + url.replace(/^\.?\//, '');
}

function initCmsHydration() {
  fetch('/api/content', { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (!data || typeof data !== 'object') return;
      applyVenraCms(data);
    })
    .catch(() => {
      // Static HTML fallback remains active if opened without Node server
    });
}

function applyVenraCms(data) {
  const s = data.settings || {};
  if (s.siteTitle) document.title = s.siteTitle;
  if (s.metaDescription) {
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', s.metaDescription);
  }
  if (s.faviconUrl) {
    const fav = document.getElementById('cmsFavicon');
    if (fav) fav.href = resolveCmsAsset(s.faviconUrl);
  }
  if (s.logoUrl) {
    ['cmsHeaderLogoImg', 'cmsFooterLogoImg', 'cmsModalLogoImg'].forEach((id) => {
      const img = document.getElementById(id);
      if (img) img.src = resolveCmsAsset(s.logoUrl);
    });
  }
  if (s.brandName) {
    const h = document.getElementById('cmsHeaderBrandName');
    const f = document.getElementById('cmsFooterBrandName');
    if (h) h.textContent = s.brandName;
    if (f) f.textContent = s.brandName;
  }
  if (s.brandSub) {
    const h = document.getElementById('cmsHeaderBrandSub');
    const f = document.getElementById('cmsFooterBrandSub');
    if (h) h.textContent = s.brandSub;
    if (f) f.textContent = s.brandSub;
  }
  if (s.headerStudentText) {
    const el = document.getElementById('cmsHeaderStudentBtn');
    if (el) el.textContent = s.headerStudentText;
  }
  if (s.headerProText) {
    const el = document.getElementById('cmsHeaderProBtn');
    if (el) el.textContent = s.headerProText;
  }
  if (s.studioEmail) {
    STUDIO_EMAIL = s.studioEmail;
    FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${STUDIO_EMAIL}`;
    const fLink = document.getElementById('cmsFooterEmailLink');
    const fCta = document.getElementById('cmsFooterEmailCta');
    const fCtaTxt = document.getElementById('cmsFooterEmailCtaText');
    const submitBtn = document.getElementById('briefSubmitBtn');
    const lockBtn = document.getElementById('estLockBtn');
    if (fLink) {
      fLink.href = `mailto:${STUDIO_EMAIL}`;
      fLink.textContent = STUDIO_EMAIL;
    }
    if (fCta) fCta.href = `mailto:${STUDIO_EMAIL}`;
    if (fCtaTxt) fCtaTxt.textContent = STUDIO_EMAIL;
    if (submitBtn) submitBtn.textContent = `Send Brief to ${STUDIO_EMAIL} →`;
    if (lockBtn) lockBtn.textContent = `Send Estimate to ${STUDIO_EMAIL} →`;
  }
  if (s.copyrightText) {
    const el = document.getElementById('cmsFooterCopyright');
    if (el) el.textContent = s.copyrightText;
  }
  if (s.footerDisciplines) {
    const el = document.getElementById('cmsFooterDisciplines');
    if (el) el.textContent = s.footerDisciplines;
  }

  // Hero
  const h = data.hero || {};
  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el && typeof val === 'string') el.textContent = val;
  };
  setText('cmsHeroEyebrow', h.eyebrow);
  setText('cmsHeroPrimaryCta', h.primaryCtaText);
  setText('cmsHeroSecondaryCta', h.secondaryCtaText);
  setText('cmsHeroFloatTag', h.floatBadgeTag);
  setText('cmsHeroFloatTitle', h.floatTitle);
  setText('cmsHeroFloatSub', h.floatSub);
  if (h.floatPillText) {
    const el = document.getElementById('cmsHeroFloatPill');
    if (el) el.textContent = h.floatPillText;
  }
  if (h.titlePrefix || h.titleHighlight) {
    const titleEl = document.getElementById('cmsHeroTitle');
    if (titleEl) {
      titleEl.innerHTML = `${escapeHtml(h.titlePrefix || '')} <span class="green-accent hero-underline">${escapeHtml(h.titleHighlight || '')}</span> ${escapeHtml(h.titleSuffix || '')}`;
    }
  }
  if (h.subtitle) setText('cmsHeroSubtitle', h.subtitle);
  if (h.heroImageUrl) {
    const heroImg = document.getElementById('cmsHeroImg');
    if (heroImg) heroImg.src = resolveCmsAsset(h.heroImageUrl);
  }
  if (Array.isArray(h.quickServices)) {
    const quickWrap = document.getElementById('heroQuickServices');
    if (quickWrap) {
      quickWrap.innerHTML = h.quickServices
        .map((q) => `<button type="button" class="quick-pill" data-book-service="${escapeHtml(q.service)}">${escapeHtml(q.label)} <span>${escapeHtml(q.price)}</span></button>`)
        .join('');
    }
  }
  if (Array.isArray(h.trustStats)) {
    const trustWrap = document.getElementById('heroTrustRow');
    if (trustWrap) {
      trustWrap.innerHTML = h.trustStats
        .map((st, idx) => `${idx > 0 ? '<div class="trust-sep"></div>' : ''}<div class="trust-stat"><strong>${escapeHtml(st.value)}</strong><span>${escapeHtml(st.label)}</span></div>`)
        .join('');
    }
  }

  // Services Header & Cards + Estimator Sync
  const ss = data.servicesSection || {};
  setText('cmsServicesEyebrow', ss.eyebrow);
  if (ss.titlePrefix || ss.titleHighlight) {
    const el = document.getElementById('cmsServicesTitle');
    if (el) el.innerHTML = `${escapeHtml(ss.titlePrefix || '')} <span class="green-accent">${escapeHtml(ss.titleHighlight || '')}</span>`;
  }

  if (Array.isArray(data.services) && data.services.length) {
    const grid = document.getElementById('servicesGrid');
    if (grid) {
      grid.innerHTML = data.services
        .map((svc) => {
          if (svc.key && window.__venraRatesInr) {
            window.__venraRatesInr.student[svc.key] = Number(svc.studentRateInr || 0);
            window.__venraRatesInr.pro[svc.key] = Number(svc.proRateInr || 0);
          }
          if (svc.key) {
            SERVICE_COPY[svc.key] = {
              all: svc.bulletsAll || [],
              student: svc.bulletsStudent || [],
              pro: svc.bulletsPro || []
            };
          }
          const activeList = (SERVICE_COPY[svc.key]?.[appState.audience] || svc.bulletsAll || [])
            .map((li) => `<li>${escapeHtml(li)}</li>`)
            .join('');
          const fullClass = svc.fullWidth ? 'service-card-full' : (svc.wide ? 'service-card-wide' : '');
          if (svc.fullWidth) {
            return `
              <article class="service-card ${fullClass} tilt-card reveal visible" data-service="${escapeHtml(svc.key)}">
                <div class="maint-left">
                  <span class="service-icon-box"><svg><use href="#${escapeHtml(svc.icon || 'icon-wrench')}"/></svg></span>
                  <div>
                    <div class="maint-title-row">
                      <h3>${escapeHtml(svc.title)}</h3>
                      <span class="service-badge">${escapeHtml(svc.badge)}</span>
                    </div>
                    <ul class="service-list maint-list">${activeList}</ul>
                  </div>
                </div>
                <div class="card-footer maint-footer">
                  <div class="price-tag">
                    <small>${escapeHtml(svc.pricePeriod || 'Monthly')}</small>
                    <strong class="service-price-val"
                      data-inr-all="${escapeHtml(svc.priceInrAll)}"
                      data-inr-student="${escapeHtml(svc.priceInrStudent)}"
                      data-inr-pro="${escapeHtml(svc.priceInrPro)}"
                      data-usd-all="${escapeHtml(svc.priceUsdAll)}"
                      data-usd-student="${escapeHtml(svc.priceUsdStudent)}"
                      data-usd-pro="${escapeHtml(svc.priceUsdPro)}">${escapeHtml(svc.priceInrAll)}</strong>
                  </div>
                  <button class="btn btn-spotify btn-sm" data-book-service="${escapeHtml(svc.bookingName || svc.title)}" type="button">${escapeHtml(svc.ctaText || 'Book Care →')}</button>
                </div>
              </article>`;
          }
          return `
            <article class="service-card ${fullClass} tilt-card reveal visible" data-service="${escapeHtml(svc.key)}">
              <div class="card-header">
                <span class="service-icon-box"><svg><use href="#${escapeHtml(svc.icon || 'icon-globe')}"/></svg></span>
                <span class="service-badge">${escapeHtml(svc.badge)}</span>
              </div>
              <h3>${escapeHtml(svc.title)}</h3>
              <ul class="service-list">${activeList}</ul>
              <div class="card-footer">
                <div class="price-tag">
                  <small>${escapeHtml(svc.pricePeriod || 'Starting')}</small>
                  <strong class="service-price-val"
                    data-inr-all="${escapeHtml(svc.priceInrAll)}"
                    data-inr-student="${escapeHtml(svc.priceInrStudent)}"
                    data-inr-pro="${escapeHtml(svc.priceInrPro)}"
                    data-usd-all="${escapeHtml(svc.priceUsdAll)}"
                    data-usd-student="${escapeHtml(svc.priceUsdStudent)}"
                    data-usd-pro="${escapeHtml(svc.priceUsdPro)}">${escapeHtml(svc.priceInrAll)}</strong>
                </div>
                <button class="btn btn-outline-green btn-sm" data-book-service="${escapeHtml(svc.bookingName || svc.title)}" type="button">${escapeHtml(svc.ctaText || 'Book →')}</button>
              </div>
            </article>`;
        })
        .join('');
      renderServicePrices();
      initTiltCards();
      window.__venraRecalcEstimator?.();
    }
  }

  // Portfolio
  const port = data.portfolio || {};
  setText('cmsPortfolioEyebrow', port.eyebrow);
  if (port.titlePrefix || port.titleHighlight) {
    const el = document.getElementById('cmsPortfolioTitle');
    if (el) el.innerHTML = `${escapeHtml(port.titlePrefix || '')} <span class="green-bright">${escapeHtml(port.titleHighlight || '')}</span>`;
  }
  if (Array.isArray(port.projects)) {
    const portGrid = document.getElementById('portfolioGrid');
    if (portGrid) {
      port.projects.forEach((p) => {
        PROJECT_DATA[p.id] = {
          image: resolveCmsAsset(p.imageUrl),
          tag: p.tag,
          title: p.title,
          desc: p.desc,
          specs: p.specs || []
        };
      });
      portGrid.innerHTML = port.projects
        .map(
          (p) => `
          <article class="portfolio-card reveal visible" data-category="${escapeHtml(p.category)}" data-project="${escapeHtml(p.id)}">
            <div class="portfolio-thumb">
              <img src="${escapeHtml(resolveCmsAsset(p.imageUrl))}" alt="${escapeHtml(p.title)}" />
              <span class="portfolio-cat">${escapeHtml(p.categoryLabel)}</span>
            </div>
            <div class="portfolio-info">
              <h4>${escapeHtml(p.title)}</h4>
              <p>${escapeHtml(p.summary)}</p>
            </div>
          </article>`
        )
        .join('');
      portGrid.querySelectorAll('.portfolio-card').forEach((card) => {
        card.addEventListener('click', () => {
          const d = PROJECT_DATA[card.dataset.project];
          const modal = document.getElementById('projectModal');
          if (!d || !modal) return;
          document.getElementById('pmImage').src = d.image;
          document.getElementById('pmTag').textContent = d.tag;
          document.getElementById('pmTitle').textContent = d.title;
          document.getElementById('pmDesc').textContent = d.desc;
          document.getElementById('pmSpecs').innerHTML = d.specs.map((x) => `<span>${escapeHtml(x)}</span>`).join('');
          modal.classList.add('open');
          modal.setAttribute('aria-hidden', 'false');
        });
      });
    }
  }

  // Pricing Tiers
  const pr = data.pricing || {};
  setText('cmsPricingEyebrow', pr.eyebrow);
  if (pr.titlePrefix || pr.titleHighlight) {
    const el = document.getElementById('cmsPricingTitle');
    if (el) el.innerHTML = `${escapeHtml(pr.titlePrefix || '')} <span class="green-accent">${escapeHtml(pr.titleHighlight || '')}</span>`;
  }
  setText('cmsPricingDesc', pr.description);

  if (Array.isArray(pr.tiers) && pr.tiers.length) {
    const tierAmounts = {};
    const pricingGrid = document.getElementById('pricingGrid');
    if (pricingGrid) {
      pricingGrid.innerHTML = pr.tiers
        .map((t) => {
          tierAmounts[t.title] = {
            student: `${t.inrStudent} (${t.usdStudent})`,
            pro: `${t.inrPro} (${t.usdPro})`
          };
          return `
            <div class="pricing-card ${t.featured ? 'pricing-featured' : ''} reveal visible">
              ${t.featured && t.ribbonText ? `<div class="featured-ribbon">${escapeHtml(t.ribbonText)}</div>` : ''}
              <span class="plan-badge">${escapeHtml(t.badge)}</span>
              <h3>${escapeHtml(t.title)}</h3>
              <div class="plan-price">
                <span class="amount" data-inr-student="${escapeHtml(t.inrStudent)}" data-inr-pro="${escapeHtml(t.inrPro)}" data-usd-student="${escapeHtml(t.usdStudent)}" data-usd-pro="${escapeHtml(t.usdPro)}">${escapeHtml(t.inrStudent)}</span>
                <span class="period">${escapeHtml(t.period)}</span>
              </div>
              <small class="usd-equiv" data-inr-student="Approx. ${escapeHtml(t.usdStudent)} USD • Flexible" data-inr-pro="Approx. ${escapeHtml(t.usdPro)} USD • Flexible" data-usd-student="Approx. ${escapeHtml(t.inrStudent)} INR • Flexible" data-usd-pro="Approx. ${escapeHtml(t.inrPro)} INR • Flexible">Approx. ${escapeHtml(t.usdStudent)} USD • Flexible</small>
              <ul class="plan-features">${(t.features || []).map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>
              <button class="btn ${t.featured ? 'btn-spotify' : 'btn-outline-green'} btn-full" data-open-brief-tier="${escapeHtml(t.title)}" type="button">${escapeHtml(t.buttonText)}</button>
            </div>`;
        })
        .join('');
      window.__venraTierAmounts = tierAmounts;
      renderPricingCards();
    }
  }

  // Custom Published Pages in Navbar, Mobile Drawer & Footer (before Admin Login)
  if (Array.isArray(data.pages)) {
    const navPages = data.pages.filter((p) => p.published !== false && p.showInNavbar);
    const primaryNav = document.getElementById('primaryNav');
    if (primaryNav) {
      primaryNav.querySelectorAll('.js-custom-nav-link').forEach((n) => n.remove());
      navPages.forEach((p) => {
        const a = document.createElement('a');
        a.href = `/page/${encodeURIComponent(p.slug)}`;
        a.textContent = p.navLabel || p.title;
        a.className = 'js-custom-nav-link';
        primaryNav.appendChild(a);
      });
    }

    const drawer = document.getElementById('mobileDrawer');
    const drawerBtn = drawer?.querySelector('.btn');
    if (drawer && drawerBtn) {
      drawer.querySelectorAll('.js-custom-nav-link').forEach((n) => n.remove());
      navPages.forEach((p) => {
        const a = document.createElement('a');
        a.href = `/page/${encodeURIComponent(p.slug)}`;
        a.textContent = p.navLabel || p.title;
        a.className = 'js-custom-nav-link';
        drawer.insertBefore(a, drawerBtn);
      });
    }

    const footerLinks = document.getElementById('footerLinks');
    const adminLink = document.getElementById('footerAdminLink');
    const footerPages = data.pages.filter((p) => p.published !== false && p.showInFooter !== false);
    if (footerLinks) {
      footerLinks.querySelectorAll('.js-custom-nav-link').forEach((n) => n.remove());
      footerPages.forEach((p) => {
        const a = document.createElement('a');
        a.href = `/page/${encodeURIComponent(p.slug)}`;
        a.textContent = p.navLabel || p.title;
        a.className = 'js-custom-nav-link';
        if (adminLink) {
          footerLinks.insertBefore(a, adminLink);
        } else {
          footerLinks.appendChild(a);
        }
      });
    }
  }
}

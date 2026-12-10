(() => {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touchDevice = window.matchMedia('(pointer: coarse)').matches;

  const themeButton = document.querySelector('.theme-toggle');
  const themeLabel = document.querySelector('.theme-label');
  const updateThemeButton = () => {
    const isLight = root.dataset.theme === 'light';
    themeButton.setAttribute('aria-pressed', String(isLight));
    themeButton.setAttribute('aria-label', `Switch to ${isLight ? 'dark' : 'light'} theme`);
    themeLabel.textContent = isLight ? 'Dark' : 'Light';
  };
  updateThemeButton();
  themeButton.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('xy-theme', root.dataset.theme);
    updateThemeButton();
  });

  const experiencePanel = document.querySelector('#experience-panel');
  const experienceItems = [...document.querySelectorAll('.experience-item')];
  const selectExperience = (item) => {
    experienceItems.forEach((candidate) => {
      const active = candidate === item;
      candidate.classList.toggle('is-active', active);
      const button = candidate.querySelector('.experience-tab');
      button.setAttribute('aria-selected', String(active));
      button.setAttribute('aria-expanded', String(active));
    });
    const content = item.querySelector('.experience-inline-details');
    experiencePanel.innerHTML = content.innerHTML;
    experiencePanel.animate?.([{ opacity: .35, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: reducedMotion ? 1 : 280, easing: 'ease-out' });
  };
  experienceItems.forEach((item) => item.querySelector('.experience-tab').addEventListener('click', () => selectExperience(item)));
  selectExperience(experienceItems[0]);

  const progress = document.querySelector('.reading-progress span');
  const backToTop = document.querySelector('.back-to-top');
  const updateScrollUI = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0}%`;
    backToTop.classList.toggle('is-visible', window.scrollY > 560);
  };
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' }));

  document.querySelectorAll('a[href^="#"]').forEach((link) => link.addEventListener('click', (event) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', link.getAttribute('href'));
  }));

  const navLinks = [...document.querySelectorAll('nav a')];
  const sections = navLinks.map((link) => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => link.classList.toggle('is-current', link.getAttribute('href') === `#${entry.target.id}`));
    });
  }, { rootMargin: '-30% 0px -55% 0px', threshold: 0 });
  sections.forEach((section) => sectionObserver.observe(section));

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: .12 });
  document.querySelectorAll('.reveal, .reveal-stagger').forEach((element) => revealObserver.observe(element));

  document.querySelector('.copy-email').addEventListener('click', async (event) => {
    const button = event.currentTarget;
    try {
      await navigator.clipboard.writeText(button.dataset.email);
      const original = button.textContent;
      button.textContent = 'Copied';
      window.setTimeout(() => { button.textContent = original; }, 1400);
    } catch { button.textContent = 'Select email above'; }
  });

  if (!reducedMotion && !touchDevice) {
    const hero = document.querySelector('.hero');
    const portrait = document.querySelector('[data-tilt]');
    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      hero.style.setProperty('--pointer-x', `${((event.clientX - rect.left) / rect.width) * 100}%`);
      hero.style.setProperty('--pointer-y', `${((event.clientY - rect.top) / rect.height) * 100}%`);
      const imageRect = portrait.getBoundingClientRect();
      const x = (event.clientX - imageRect.left) / imageRect.width - .5;
      const y = (event.clientY - imageRect.top) / imageRect.height - .5;
      portrait.style.setProperty('--tilt-y', `${Math.max(-3.5, Math.min(3.5, x * 7))}deg`);
      portrait.style.setProperty('--tilt-x', `${Math.max(-3.5, Math.min(3.5, y * -7))}deg`);
    });
    hero.addEventListener('pointerleave', () => {
      hero.style.setProperty('--pointer-x', '75%'); hero.style.setProperty('--pointer-y', '40%');
      portrait.style.setProperty('--tilt-x', '0deg'); portrait.style.setProperty('--tilt-y', '0deg');
    });
  }
})();

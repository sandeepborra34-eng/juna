(() => {
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  // Year
  $('#year').textContent = new Date().getFullYear();

  // Theme toggle (dark / light)
  const root = document.documentElement;
  const themeToggle = $('#themeToggle');
  const stored = localStorage.getItem('jahnavi-theme');
  const prefersDark = matchMedia('(prefers-color-scheme: dark)').matches;
  const initial = stored || (prefersDark ? 'dark' : 'light');
  root.setAttribute('data-theme', initial);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = initial === 'dark' ? '#070612' : '#faf9ff';

  themeToggle.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('jahnavi-theme', next);
    if (meta) meta.content = next === 'dark' ? '#070612' : '#faf9ff';
  });

  // Mobile navigation
  const menuToggle = $('#menuToggle');
  const navMenu = $('#navMenu');
  menuToggle.addEventListener('click', () => {
    const open = navMenu.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  $$('#navMenu a').forEach(link => link.addEventListener('click', () => {
    navMenu.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }));

  // Scroll progress
  const progress = $('#scrollProgress');
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
  };
  addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  // Reveal on scroll
  const revealItems = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.12 });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('visible'));
  }

  // Rotating role label
  const roleText = $('#roleText');
  const roles = [
    'ASPIRING SOFTWARE ENGINEER',
    'CSE STUDENT @ RVRJCE',
    'PROBLEM SOLVER',
    'LIFELONG LEARNER'
  ];
  let roleIndex = 0;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setInterval(() => {
      roleIndex = (roleIndex + 1) % roles.length;
      roleText.textContent = roles[roleIndex];
    }, 2800);
  }

  // Pointer tilt on desktop
  const canTilt = matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (canTilt) {
    $$('.tilt-card').forEach(card => {
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${-y * 3}deg) rotateY(${x * 4}deg) translateY(-3px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  // Welcome toast
  const toast = $('#toast');
  if (!sessionStorage.getItem('jahnaviWelcomeShown')) {
    setTimeout(() => {
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 1900);
    }, 650);
    sessionStorage.setItem('jahnaviWelcomeShown', '1');
  }
})();

// Resume window: the panes swing open, then the resume appears
(() => {
  const win = document.getElementById('resumeWindow');
  const dialog = document.getElementById('resumeDialog');
  let timer;
  const open = () => {
    clearTimeout(timer);
    win.classList.add('open');
    const wait = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1000;
    timer = setTimeout(() => { if (!dialog.open) dialog.showModal(); }, wait);
  };
  win.addEventListener('click', open);
  document.getElementById('resumeNav').addEventListener('click', open);
  document.getElementById('resumeClose').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => win.classList.remove('open'));
})();

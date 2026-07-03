// ── Loading screen ──────────────────────────────────────────
const MIN_LOAD = 1800;
const loadStart = Date.now();
window.addEventListener('load', () => {
  const elapsed = Date.now() - loadStart;
  const wait = Math.max(0, MIN_LOAD - elapsed);
  setTimeout(() => {
    const screen = document.getElementById('loadingScreen');
    const main = document.getElementById('mainContent');
    if (screen) screen.classList.add('hidden');
    if (main) main.style.display = '';
  }, wait);
});

// ── Theme ────────────────────────────────────────────────────
const themeToggle = document.getElementById('themeToggle');
const themeLabel = document.getElementById('themeLabel');
const saved = localStorage.getItem('theme') || 'light';
applyTheme(saved);

function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  if (themeLabel) themeLabel.textContent = t === 'dark' ? 'Dark' : 'Light';
  localStorage.setItem('theme', t);
}
if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });
}

// ── Hamburger ────────────────────────────────────────────────
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
const navOverlay = document.getElementById('navOverlay');

function openMenu() {
  navLinks.classList.add('open');
  navOverlay.classList.add('active');
  hamburger.classList.add('active');
  hamburger.setAttribute('aria-expanded', 'true');
}
function closeMenu() {
  navLinks.classList.remove('open');
  navOverlay.classList.remove('active');
  hamburger.classList.remove('active');
  hamburger.setAttribute('aria-expanded', 'false');
}

if (hamburger) {
  hamburger.addEventListener('click', () => {
    navLinks.classList.contains('open') ? closeMenu() : openMenu();
  });
}
if (navOverlay) navOverlay.addEventListener('click', closeMenu);
document.querySelectorAll('.nav-link').forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

// ── Scroll fade-in ───────────────────────────────────────────
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

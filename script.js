// ── Loading screen ────────────────────────────────────────────
const MIN_LOAD = 1800;
const loadStart = Date.now();

window.addEventListener('load', () => {
  const elapsed = Date.now() - loadStart;
  const wait = Math.max(0, MIN_LOAD - elapsed);
  setTimeout(() => {
    const screen = document.getElementById('loadingScreen');
    const main = document.getElementById('mainContent');
    if (screen) screen.classList.add('hidden');
    if (main) {
      main.style.display = '';
      setTimeout(initFade, 100);
    }
  }, wait);
});

// ── Theme ─────────────────────────────────────────────────────
const themeToggle = document.getElementById('themeToggle');
const themeLabel  = document.getElementById('themeLabel');

function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  if (themeLabel) themeLabel.textContent = t === 'dark' ? 'Dark' : 'Light';
  localStorage.setItem('theme', t);
}
applyTheme(localStorage.getItem('theme') || 'light');

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme');
    applyTheme(cur === 'dark' ? 'light' : 'dark');
  });
}

// ── Scroll fade-in ────────────────────────────────────────────
function initFade() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Small delay so the fade transition is visible
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, 80);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.fade-in').forEach(el => {
    const rect = el.getBoundingClientRect();
    // If already fully above the fold, show immediately without animation
    if (rect.bottom < window.innerHeight * 0.3) {
      el.classList.add('visible');
    } else {
      observer.observe(el);
    }
  });
}

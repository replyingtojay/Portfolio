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
      setTimeout(initFade, 50);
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
  const els = document.querySelectorAll('.fade-in');

  // Force each element to be invisible first, then let transitions run
  els.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    // Force reflow so the browser registers the start state
    void el.offsetHeight;
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        el.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  els.forEach(el => observer.observe(el));
}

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
      // Start observing AFTER content is visible so positions are correct
      initFade();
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
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
}

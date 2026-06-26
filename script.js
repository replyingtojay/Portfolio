const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

// loading screen — guarantee the signature has time to finish drawing
const MIN_LOADER_TIME = 2000; // ms
const loadStart = Date.now();

window.addEventListener('load', () => {
  const loader = document.getElementById('loader');
  if (!loader) return;
  const elapsed = Date.now() - loadStart;
  const remaining = Math.max(0, MIN_LOADER_TIME - elapsed);
  setTimeout(() => loader.classList.add('loaded'), remaining);
});

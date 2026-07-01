// Theme toggle functionality (Light/Dark only)
const themeToggle = document.getElementById('themeToggle');
const themeLabel = document.getElementById('themeLabel');

// Check for saved theme preference BEFORE showing content
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark') {
  document.documentElement.setAttribute('data-theme', 'dark');
  themeLabel.textContent = 'Dark';
} else if (savedTheme === 'nebula') {
  document.documentElement.setAttribute('data-theme', 'nebula');
  themeLabel.textContent = 'Nebula';
} else {
  themeLabel.textContent = 'Light';
}

// Hide loading screen after 1.5s and show content
setTimeout(() => {
  const loadingScreen = document.getElementById('loadingScreen');
  const mainContent = document.getElementById('mainContent');
  
  loadingScreen.classList.add('hidden');
  mainContent.style.display = 'block';
  
  // Trigger fade-in for elements that are already visible
  document.querySelectorAll('.fade-in').forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) {
      el.classList.add('visible');
    }
  });
}, 1500);

themeToggle.addEventListener('click', () => {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  
  if (currentTheme === 'dark') {
    document.documentElement.removeAttribute('data-theme');
    localStorage.setItem('theme', 'light');
    themeLabel.textContent = 'Light';
  } else {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem('theme', 'dark');
    themeLabel.textContent = 'Dark';
  }
});

// ---------- FADE SCRIPT ----------
document.addEventListener('DOMContentLoaded', function() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  // Only observe elements that aren't already visible
  document.querySelectorAll('.fade-in:not(.visible)').forEach(el => observer.observe(el));
});

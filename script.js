// Theme toggle functionality
const themes = ['light', 'dark', 'nebula'];
let currentThemeIndex = 0;

const themeToggle = document.getElementById('themeToggle');
const themeLabel = document.getElementById('themeLabel');

// Check for saved theme preference
const savedTheme = localStorage.getItem('theme');
if (savedTheme) {
  document.documentElement.setAttribute('data-theme', savedTheme);
  currentThemeIndex = themes.indexOf(savedTheme);
  if (currentThemeIndex === -1) currentThemeIndex = 0;
  updateLabel(savedTheme);
}

themeToggle.addEventListener('click', () => {
  currentThemeIndex = (currentThemeIndex + 1) % themes.length;
  const theme = themes[currentThemeIndex];
  
  if (theme === 'light') {
    document.documentElement.removeAttribute('data-theme');
    localStorage.removeItem('theme');
  } else {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }
  
  updateLabel(theme);
});

function updateLabel(theme) {
  const names = {
    'light': 'Light',
    'dark': 'Dark',
    'nebula': 'Nebula'
  };
  themeLabel.textContent = names[theme] || 'Theme';
}

// ---------- ORIGINAL FADE-IN SCRIPT (UNTOUCHED) ----------
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

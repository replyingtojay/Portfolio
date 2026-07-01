// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
  
  // ---------- THEME TOGGLE ----------
  const themes = ['light', 'dark', 'nebula'];
  let currentThemeIndex = 0;

  const themeToggle = document.getElementById('themeToggle');
  const themeLabel = document.getElementById('themeLabel');

  if (themeToggle) {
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
  }

  function updateLabel(theme) {
    const names = {
      'light': 'Light',
      'dark': 'Dark',
      'nebula': 'Nebula'
    };
    if (themeLabel) {
      themeLabel.textContent = names[theme] || 'Theme';
    }
  }

  // ---------- SCROLL FADE-IN ----------
  const fadeElements = document.querySelectorAll('.fade-in');
  
  // If there are fade elements, set up the observer
  if (fadeElements.length > 0) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { 
      threshold: 0.2,
      rootMargin: '0px 0px -10px 0px'
    });

    fadeElements.forEach(el => observer.observe(el));
  }
});

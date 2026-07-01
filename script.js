// Theme toggle functionality (Light/Dark only)
const themeToggle = document.getElementById('themeToggle');
const themeLabel = document.getElementById('themeLabel');

// Check for saved theme preference
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark') {
  document.documentElement.setAttribute('data-theme', 'dark');
  themeLabel.textContent = 'Dark';
} else {
  themeLabel.textContent = 'Light';
}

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

// ---------- FADE SCRIPT (FIXED) ----------
// Use a more reliable approach
function handleFadeIn() {
  const fadeElements = document.querySelectorAll('.fade-in');
  
  // First, make sure all fade elements start hidden
  fadeElements.forEach(el => {
    el.classList.remove('visible');
  });
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { 
    threshold: 0.15
  });

  fadeElements.forEach(el => observer.observe(el));
}

// Run on load with a slight delay
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', function() {
    setTimeout(handleFadeIn, 200);
  });
} else {
  setTimeout(handleFadeIn, 200);
}

// Also re-run if page is loaded via back/forward cache
window.addEventListener('pageshow', function(event) {
  if (event.persisted) {
    setTimeout(handleFadeIn, 200);
  }
});

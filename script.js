document.addEventListener('DOMContentLoaded', () => {
// Theme toggle functionality (Light/Dark only)
const themeToggle = document.getElementById('themeToggle');
const themeLabel = document.getElementById('themeLabel');

// Check for saved theme preference BEFORE showing content
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark') {
  document.documentElement.setAttribute('data-theme', 'dark');
  themeLabel.textContent = 'Dark';
} else {
  themeLabel.textContent = 'Light';
}

// ---------- HAMBURGER MENU ----------
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

// Create overlay
const overlay = document.createElement('div');
overlay.className = 'nav-overlay';
document.body.appendChild(overlay);

function toggleMenu() {
  hamburger.classList.toggle('active');
  navLinks.classList.toggle('open');
  overlay.classList.toggle('active');
  
  if (navLinks.classList.contains('open')) {
    document.body.style.overflow = 'hidden';
  } else {
    document.body.style.overflow = '';
  }
}

hamburger.addEventListener('click', function(e) {
  e.stopPropagation();
  toggleMenu();
});

// Close menu when clicking a link
document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', function(e) {
    const targetId = this.getAttribute('href');
    if (navLinks.classList.contains('open')) {
      toggleMenu();
    }
    // Navigate to the section after menu closes
    setTimeout(() => {
      if (targetId && targetId.startsWith('#')) {
        const target = document.querySelector(targetId);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }, 300);
  });
});

// Close menu when clicking overlay
overlay.addEventListener('click', function() {
  if (navLinks.classList.contains('open')) {
    toggleMenu();
  }
});

// Close menu on escape key
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape' && navLinks.classList.contains('open')) {
    toggleMenu();
  }
});

// Prevent clicks on nav-links from closing when clicking inside
navLinks.addEventListener('click', function(e) {
  e.stopPropagation();
});

themeToggle.addEventListener('click', function(e) {
  e.stopPropagation();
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
function checkFadeElements() {
  const fadeElements = document.querySelectorAll('.fade-in:not(.visible)');
  const windowHeight = window.innerHeight;
  
  fadeElements.forEach(el => {
    const rect = el.getBoundingClientRect();
    const elementTop = rect.top;
    const elementBottom = rect.bottom;
    
    if (elementTop < windowHeight - 50 && elementBottom > 0) {
      el.classList.add('visible');
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }
  });
}

// Hide loading screen after 1.5s and show content
setTimeout(() => {
  const loadingScreen = document.getElementById('loadingScreen');
  const mainContent = document.getElementById('mainContent');
  
  loadingScreen.classList.add('hidden');
  mainContent.style.display = 'block';
  
  setTimeout(() => {
    document.querySelectorAll('.fade-in').forEach(el => {
      el.classList.remove('visible');
      el.style.opacity = '0';
      el.style.transform = 'translateY(30px)';
      el.style.transition = 'opacity 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94), transform 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    });
    
    checkFadeElements();
    
    window.addEventListener('scroll', checkFadeElements);
    window.addEventListener('resize', checkFadeElements);
  }, 100);
}, 1500);

});
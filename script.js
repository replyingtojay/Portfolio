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

// Function to initialize fade animations
function initFadeAnimations() {
  const fadeElements = document.querySelectorAll('.fade-in');
  
  // Reset all fade elements to hidden state first
  fadeElements.forEach(el => {
    el.classList.remove('visible');
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
  });
  
  // Create observer
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { 
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });
  
  // Observe all elements
  fadeElements.forEach(el => observer.observe(el));
}

// Hide loading screen after 1.5s and show content
setTimeout(() => {
  const loadingScreen = document.getElementById('loadingScreen');
  const mainContent = document.getElementById('mainContent');
  
  loadingScreen.classList.add('hidden');
  mainContent.style.display = 'block';
  
  // Initialize fade animations after content is shown
  setTimeout(initFadeAnimations, 200);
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

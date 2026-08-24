const THEMES = [
  { id: 'coffee',      label: 'Coffee' },
  { id: 'everforest',  label: 'Everforest' },
  { id: 'kanagawa',    label: 'Kanagawa' },
  { id: 'tokyo-night', label: 'Tokyo Night' },
  { id: 'osaka-jade',  label: 'Osaka Jade' },
];

const root = document.documentElement;
const stored = localStorage.getItem('heyojayy-theme');
let current = stored || root.getAttribute('data-theme') || THEMES[0].id;
if (!THEMES.some(t => t.id === current)) current = THEMES[0].id; // guard against stale/old theme ids in localStorage
root.setAttribute('data-theme', current);

let activeIndex = THEMES.findIndex(t => t.id === current);
if (activeIndex < 0) activeIndex = 0;

/* ---------- loading screen ---------- */
const loader = document.getElementById('loader');
setTimeout(() => {
  if (loader) loader.classList.add('hide');
}, 2400);

/* ---------- build carousel cards ---------- */
const stage = document.getElementById('stage');
const cards = THEMES.map((t, i) => {
  const card = document.createElement('div');
  card.className = 'theme-card';
  card.dataset.theme = t.id;
  card.dataset.index = i;
  card.setAttribute('data-theme', t.id);
  card.innerHTML = `
    <div class="tc-wallpaper"></div>
    <div class="tc-dot"></div>
    <div class="tc-window win1">
      <div class="tc-line accent"></div>
      <div class="tc-line"></div>
      <div class="tc-line"></div>
      <div class="tc-line"></div>
    </div>
    <div class="tc-window win2">
      <div class="tc-line accent"></div>
      <div class="tc-line"></div>
    </div>
    <div class="tc-topbar"><span></span><span></span><span></span></div>
  `;
  card.addEventListener('click', () => {
    if (Number(card.dataset.index) === activeIndex) {
      applyActiveTheme(card);
    } else {
      activeIndex = Number(card.dataset.index);
      layout();
    }
  });
  stage.appendChild(card);
  return card;
});

const label = document.getElementById('pickerLabel');

function layout() {
  cards.forEach((card, i) => {
    const offset = i - activeIndex;
    const abs = Math.abs(offset);
    const isMobile = window.innerWidth <= 640;
    const spacing = isMobile ? 130 : 210;

    if (abs > 3) {
      card.style.opacity = 0;
      card.style.pointerEvents = 'none';
      return;
    }
    card.style.pointerEvents = 'auto';
    card.classList.toggle('active', offset === 0);
    card.style.zIndex = 10 - abs;
    card.style.opacity = offset === 0 ? 1 : Math.max(.25, .75 - abs * .2);
    card.style.filter = offset === 0 ? 'none' : `brightness(${1 - abs * .12}) blur(${abs}px)`;
    card.style.transform =
      `translateX(${offset * spacing}px) ` +
      `translateZ(${-abs * 120}px) ` +
      `rotateY(${offset * -22}deg) ` +
      `scale(${1 - abs * .1})`;
  });

  if (label.textContent !== THEMES[activeIndex].label) {
    label.textContent = THEMES[activeIndex].label;
    label.classList.remove('swap');
    void label.offsetWidth; // restart animation
    label.classList.add('swap');
  }
}
layout();
window.addEventListener('resize', layout);

function playCardEntrance() {
  cards.forEach((card, i) => {
    const abs = Math.abs(i - activeIndex);
    card.classList.remove('card-enter');
    void card.offsetWidth;
    card.style.animationDelay = Math.min(abs, 4) * 0.05 + 's';
    card.classList.add('card-enter');
  });
}

/* ---------- open / close overlay ---------- */
const picker = document.getElementById('picker');
const themeTab = document.getElementById('themeTab');
const backdrop = document.getElementById('pickerBackdrop');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const applyBtn = document.getElementById('applyBtn');

function openPicker() {
  activeIndex = THEMES.findIndex(t => t.id === current);
  layout();
  picker.classList.add('open');
  picker.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  playCardEntrance();

  themeTab.classList.remove('spin');
  void themeTab.offsetWidth;
  themeTab.classList.add('spin');
}
function closePicker() {
  picker.classList.remove('open');
  picker.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

themeTab.addEventListener('click', openPicker);
backdrop.addEventListener('click', closePicker);
prevBtn.addEventListener('click', () => { activeIndex = (activeIndex - 1 + THEMES.length) % THEMES.length; layout(); });
nextBtn.addEventListener('click', () => { activeIndex = (activeIndex + 1) % THEMES.length; layout(); });

document.addEventListener('keydown', (e) => {
  if (!picker.classList.contains('open')) return;
  if (e.key === 'Escape') closePicker();
  if (e.key === 'ArrowLeft') { activeIndex = (activeIndex - 1 + THEMES.length) % THEMES.length; layout(); }
  if (e.key === 'ArrowRight') { activeIndex = (activeIndex + 1) % THEMES.length; layout(); }
  if (e.key === 'Enter') applyActiveTheme(cards[activeIndex]);
});

applyBtn.addEventListener('click', () => applyActiveTheme(cards[activeIndex]));

/* ---------- apply theme with circular wipe ---------- */
function applyActiveTheme(fromEl) {
  const id = THEMES[activeIndex].id;
  if (id === current) { closePicker(); return; }

  applyBtn.classList.remove('pulse');
  void applyBtn.offsetWidth;
  applyBtn.classList.add('pulse');

  const rect = fromEl.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  root.style.setProperty('--x', x + 'px');
  root.style.setProperty('--y', y + 'px');

  const apply = () => {
    root.setAttribute('data-theme', id);
    current = id;
    localStorage.setItem('heyojayy-theme', id);
  };

  closePicker();

  if (document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.startViewTransition(apply);
  } else {
    apply();
  }
}

/* ---------- scroll reveal — re-fades every time it re-enters view ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => e.target.classList.toggle('in', e.isIntersecting));
}, { threshold: .15 });
document.querySelectorAll('.fade-up').forEach(el => io.observe(el));

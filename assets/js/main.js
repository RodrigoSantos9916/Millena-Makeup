const dot = document.getElementById('cursorDot');
const ring = document.getElementById('cursorRingEl');
let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;
document.addEventListener('mousemove', e => {
    mouseX = e.clientX; mouseY = e.clientY;
    dot.style.left = mouseX + 'px';
    dot.style.top = mouseY + 'px';
});
function animateRing() {
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    ring.style.left = ringX + 'px';
    ring.style.top = ringY + 'px';
    requestAnimationFrame(animateRing);
}
animateRing();

// NAV SCROLL
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
});

// HAMBURGER
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    mobileMenu.classList.toggle('open');
});
document.querySelectorAll('.menu-link').forEach(l => {
    l.addEventListener('click', () => {
    hamburger.classList.remove('active');
    mobileMenu.classList.remove('open');
    });
});

// INTERSECTION OBSERVER
const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
    if (e.isIntersecting) e.target.classList.add('visible');
    });
}, { threshold: 0.12 });

document.querySelectorAll('.section-tag, .section-title, .section-subtitle, .stat-item, .service-card, .step, .testimonial-card').forEach(el => observer.observe(el));

// STAGGER services & steps
document.querySelectorAll('.service-card').forEach((c, i) => c.style.transitionDelay = (i * 0.09) + 's');
document.querySelectorAll('.step').forEach((s, i) => s.style.transitionDelay = (i * 0.12) + 's');
document.querySelectorAll('.stat-item').forEach((s, i) => s.style.transitionDelay = (i * 0.1) + 's');
document.querySelectorAll('.testimonial-card').forEach((c, i) => c.style.transitionDelay = (i * 0.1) + 's');

// COUNTER
function animateCounter(el, target, suffix = '') {
    let start = 0;
    const duration = 1800;
    const step = (timestamp) => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target) + suffix;
    if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
}

const statObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
    if (e.isIntersecting) {
        const numEl = e.target.querySelector('.stat-number');
        const target = parseInt(numEl.dataset.target);
        const suffix = target === 98 ? '%' : '+';
        animateCounter(numEl, target, target === 12 ? '' : suffix);
        statObserver.unobserve(e.target);
    }
    });
}, { threshold: 0.4 });
document.querySelectorAll('.stat-item').forEach(s => statObserver.observe(s));

// PETALS
const petalsContainer = document.getElementById('petals');
const colors = ['#e8c4b8', '#c4806a', '#9b6e72', '#c9a96e', '#e8d5b0'];
for (let i = 0; i < 12; i++) {
    const p = document.createElement('div');
    p.className = 'petal';
    const size = Math.random() * 10 + 5;
    p.style.cssText = `
    width:${size}px; height:${size}px;
    left:${Math.random() * 100}vw;
    background:${colors[Math.floor(Math.random() * colors.length)]};
    animation-duration:${Math.random() * 12 + 10}s;
    animation-delay:${Math.random() * 8}s;
    opacity:0;
    position:fixed; z-index:0; pointer-events:none;
    border-radius:50% 0;
    `;
    petalsContainer.appendChild(p);
}

// INFINITE CAROUSEL
const track = document.getElementById('galleryTrack');
const originalItems = [...track.children];
const itemWidth = 320 + 20; // width + gap
const totalOriginal = originalItems.length * itemWidth;

// Clone enough sets to fill both sides
[...originalItems].forEach(i => track.appendChild(i.cloneNode(true)));
[...originalItems].forEach(i => track.prepend(i.cloneNode(true)));

let scrollPos = totalOriginal; // start at the "real" set
track.style.cssText += `transform: translateX(-${scrollPos}px); transition: none;`;

let speed = 0.6;
let isDragging = false;
let startX = 0;
let startScroll = 0;
let userInteracting = false;
let resumeTimeout;

function applyScroll() {
  // Seamless loop: jump silently when leaving bounds
  if (scrollPos >= totalOriginal * 2) scrollPos -= totalOriginal;
  if (scrollPos <= 0) scrollPos += totalOriginal;
  track.style.transform = `translateX(-${scrollPos}px)`;
}

function autoScroll() {
  if (!userInteracting) {
    scrollPos += speed;
    applyScroll();
  }
  requestAnimationFrame(autoScroll);
}

// Mouse
track.addEventListener('mousedown', e => {
  isDragging = true;
  userInteracting = true;
  startX = e.clientX;
  startScroll = scrollPos;
  track.classList.add('dragging');
  clearTimeout(resumeTimeout);
});
window.addEventListener('mousemove', e => {
  if (!isDragging) return;
  scrollPos = startScroll - (e.clientX - startX);
  applyScroll();
});
window.addEventListener('mouseup', () => {
  if (!isDragging) return;
  isDragging = false;
  track.classList.remove('dragging');
  resumeTimeout = setTimeout(() => { userInteracting = false; }, 1500);
});

// Touch
track.addEventListener('touchstart', e => {
  userInteracting = true;
  startX = e.touches[0].clientX;
  startScroll = scrollPos;
  clearTimeout(resumeTimeout);
}, { passive: true });
track.addEventListener('touchmove', e => {
  scrollPos = startScroll - (e.touches[0].clientX - startX);
  applyScroll();
}, { passive: true });
track.addEventListener('touchend', () => {
  resumeTimeout = setTimeout(() => { userInteracting = false; }, 1500);
});

autoScroll();
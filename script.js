/* =========================================
   InAmigos Foundation – NGO Awareness Page
   script.js
   ========================================= */

/* ---- 1. NAVBAR: Scroll effect + active link ---- */
const navbar   = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('section[id]');

function handleNavbarScroll() {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  // Highlight active nav link based on scroll position
  let currentSection = '';
  sections.forEach(section => {
    const sectionTop    = section.offsetTop - 100;
    const sectionHeight = section.offsetHeight;
    if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
      currentSection = section.getAttribute('id');
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === '#' + currentSection) {
      link.classList.add('active');
    }
  });
}

window.addEventListener('scroll', handleNavbarScroll, { passive: true });
handleNavbarScroll(); // run on load


/* ---- 2. MOBILE HAMBURGER MENU ---- */
const hamburger = document.getElementById('hamburger');
const navMenu   = document.getElementById('navLinks');

hamburger.addEventListener('click', function () {
  const isOpen = navMenu.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', isOpen);
});

// Close menu when a nav link is clicked
navMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', false);
  });
});

// Close menu when clicking outside
document.addEventListener('click', function (e) {
  if (!navbar.contains(e.target)) {
    navMenu.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', false);
  }
});


/* ---- 3. SMOOTH SCROLL for anchor links ---- */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;

    const target = document.querySelector(targetId);
    if (target) {
      e.preventDefault();
      const navbarHeight = navbar.offsetHeight;
      const targetTop    = target.getBoundingClientRect().top + window.scrollY - navbarHeight;
      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    }
  });
});


/* ---- 4. SCROLL REVEAL ANIMATION ---- */
// Add 'reveal' class to elements we want to animate
const revealTargets = [
  { selector: '.about-grid',        delay: '' },
  { selector: '.mv-card',           delay: true },
  { selector: '.project-card',      delay: true },
  { selector: '.stat-card',         delay: true },
  { selector: '.campaign-item',     delay: true },
  { selector: '.gallery-item',      delay: true },
  { selector: '.volunteer-card',    delay: true },
  { selector: '.section-header',    delay: '' },
  { selector: '.cta-inner',         delay: '' },
];

revealTargets.forEach(({ selector, delay }) => {
  document.querySelectorAll(selector).forEach((el, index) => {
    el.classList.add('reveal');
    if (delay && index < 5) {
      el.classList.add('reveal-delay-' + (index + 1));
    }
  });
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target); // animate only once
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll('.reveal').forEach(el => {
  revealObserver.observe(el);
});


/* ---- 5. ANIMATED COUNTER for Impact Stats ---- */
const statCards = document.querySelectorAll('.stat-card[data-target]');

function animateCounter(el, target, duration) {
  const numberEl = el.querySelector('.stat-number');
  if (!numberEl) return;

  const start    = 0;
  const step     = target / (duration / 16); // ~60fps
  let   current  = start;

  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }

    // Format large numbers with commas
    const display = Math.floor(current).toLocaleString('en-IN');

    // Append '+' for all stats except "States"
    const label = el.querySelector('.stat-label').textContent;
    numberEl.textContent = display + (label.includes('States') ? '' : '+');
  }, 16);
}

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.dataset.counted) {
        entry.target.dataset.counted = 'true';
        const target   = parseInt(entry.target.getAttribute('data-target'), 10);
        const duration = target > 10000 ? 2000 : target > 1000 ? 1600 : 1200;
        animateCounter(entry.target, target, duration);
      }
    });
  },
  { threshold: 0.4 }
);

statCards.forEach(card => counterObserver.observe(card));


/* ---- 6. GALLERY LIGHTBOX ---- */
const galleryItems = document.querySelectorAll('.gallery-item');

// Create lightbox elements
const lightbox      = document.createElement('div');
lightbox.id         = 'lightbox';
lightbox.innerHTML  = `
  <div class="lb-backdrop"></div>
  <div class="lb-content">
    <button class="lb-close" aria-label="Close lightbox">&times;</button>
    <button class="lb-prev"  aria-label="Previous image">&#8249;</button>
    <img class="lb-img" src="" alt="Gallery image" />
    <button class="lb-next"  aria-label="Next image">&#8250;</button>
    <p class="lb-caption"></p>
  </div>
`;
document.body.appendChild(lightbox);

// Lightbox CSS injected via JS (keeps CSS file clean)
const lbStyle       = document.createElement('style');
lbStyle.textContent = `
  #lightbox {
    display: none;
    position: fixed;
    inset: 0;
    z-index: 9999;
    align-items: center;
    justify-content: center;
  }
  #lightbox.active { display: flex; }
  .lb-backdrop {
    position: absolute;
    inset: 0;
    background: rgba(5, 15, 8, 0.92);
    backdrop-filter: blur(8px);
    cursor: pointer;
  }
  .lb-content {
    position: relative;
    z-index: 2;
    max-width: 88vw;
    max-height: 88vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }
  .lb-img {
    max-width: 88vw;
    max-height: 78vh;
    border-radius: 10px;
    object-fit: contain;
    box-shadow: 0 24px 80px rgba(0,0,0,0.6);
    animation: lbFadeIn 0.25s ease;
  }
  @keyframes lbFadeIn {
    from { opacity: 0; transform: scale(0.96); }
    to   { opacity: 1; transform: scale(1); }
  }
  .lb-close {
    position: absolute;
    top: -44px;
    right: 0;
    background: none;
    border: none;
    color: #fff;
    font-size: 2.2rem;
    cursor: pointer;
    line-height: 1;
    opacity: 0.8;
    transition: opacity 0.2s;
  }
  .lb-close:hover { opacity: 1; }
  .lb-prev, .lb-next {
    position: fixed;
    top: 50%;
    transform: translateY(-50%);
    background: rgba(255,255,255,0.12);
    border: 1px solid rgba(255,255,255,0.2);
    color: #fff;
    font-size: 2.4rem;
    width: 48px;
    height: 48px;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.2s;
    z-index: 3;
  }
  .lb-prev { left: 20px; }
  .lb-next { right: 20px; }
  .lb-prev:hover, .lb-next:hover { background: rgba(45,158,82,0.6); }
  .lb-caption {
    color: rgba(255,255,255,0.7);
    font-size: 0.85rem;
    text-align: center;
    max-width: 600px;
  }
`;
document.head.appendChild(lbStyle);

// Collect gallery images
const galleryImages = Array.from(galleryItems).map(item => ({
  src     : item.querySelector('img') ? item.querySelector('img').src : '',
  caption : item.getAttribute('data-caption') || ''
})).filter(img => img.src);

let currentIndex = 0;

const lbImg     = lightbox.querySelector('.lb-img');
const lbCaption = lightbox.querySelector('.lb-caption');
const lbClose   = lightbox.querySelector('.lb-close');
const lbPrev    = lightbox.querySelector('.lb-prev');
const lbNext    = lightbox.querySelector('.lb-next');
const lbBg      = lightbox.querySelector('.lb-backdrop');

function openLightbox(index) {
  currentIndex        = index;
  lbImg.src           = galleryImages[index].src;
  lbImg.alt           = galleryImages[index].caption;
  lbCaption.textContent = galleryImages[index].caption;
  lightbox.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.classList.remove('active');
  document.body.style.overflow = '';
  lbImg.src = '';
}

function showPrev() {
  currentIndex = (currentIndex - 1 + galleryImages.length) % galleryImages.length;
  lbImg.src             = galleryImages[currentIndex].src;
  lbCaption.textContent = galleryImages[currentIndex].caption;
}

function showNext() {
  currentIndex = (currentIndex + 1) % galleryImages.length;
  lbImg.src             = galleryImages[currentIndex].src;
  lbCaption.textContent = galleryImages[currentIndex].caption;
}

galleryItems.forEach((item, index) => {
  item.addEventListener('click', () => openLightbox(index));
  item.style.cursor = 'pointer';
});

lbClose.addEventListener('click', closeLightbox);
lbBg.addEventListener('click', closeLightbox);
lbPrev.addEventListener('click', showPrev);
lbNext.addEventListener('click', showNext);

// Keyboard navigation for lightbox
document.addEventListener('keydown', function (e) {
  if (!lightbox.classList.contains('active')) return;
  if (e.key === 'Escape')     closeLightbox();
  if (e.key === 'ArrowLeft')  showPrev();
  if (e.key === 'ArrowRight') showNext();
});


/* ---- 7. BACK TO TOP BUTTON ---- */
const backToTopBtn = document.getElementById('backToTop');

window.addEventListener('scroll', function () {
  if (window.scrollY > 400) {
    backToTopBtn.classList.add('visible');
  } else {
    backToTopBtn.classList.remove('visible');
  }
}, { passive: true });

backToTopBtn.addEventListener('click', function () {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});


/* ---- 8. PROJECT CARDS: subtle hover tilt effect ---- */
document.querySelectorAll('.project-card').forEach(card => {
  card.addEventListener('mousemove', function (e) {
    const rect   = card.getBoundingClientRect();
    const x      = e.clientX - rect.left;
    const y      = e.clientY - rect.top;
    const midX   = rect.width  / 2;
    const midY   = rect.height / 2;
    const rotateX = ((y - midY) / midY) * -4; // max 4deg
    const rotateY = ((x - midX) / midX) *  4;
    card.style.transform = `translateY(-5px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  });

  card.addEventListener('mouseleave', function () {
    card.style.transform = '';
  });
});


/* ---- 9. ACTIVE SECTION HIGHLIGHT in Nav (page load) ---- */
window.addEventListener('load', function () {
  handleNavbarScroll();

  // Trigger reveal for elements already in viewport
  document.querySelectorAll('.reveal').forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9) {
      el.classList.add('visible');
    }
  });
});

(() => {
  'use strict';

  const qs = (sel, root = document) => root.querySelector(sel);
  const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /**
   * Generic slider for sections that show one `.slide` at a time.
   */
  function createSlider({
    slideSelector,
    prevSelector,
    nextSelector,
    activeClass = 'active',
    intervalMs = 5000,
    pauseRootSelector,
  }) {
    const slides = qsa(slideSelector);
    if (slides.length === 0) return null;

    const prevBtn = qs(prevSelector);
    const nextBtn = qs(nextSelector);

    let index = 0;
    let timerId = null;

    const paint = () => {
      slides.forEach((el, i) => el.classList.toggle(activeClass, i === index));
    };

    const go = (delta) => {
      index = (index + delta + slides.length) % slides.length;
      paint();
      restart();
    };

    const start = () => {
      stop();
      timerId = window.setInterval(() => {
        index = (index + 1) % slides.length;
        paint();
      }, intervalMs);
    };

    const stop = () => {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    };

    const restart = () => {
      // user action should keep autoplay feeling consistent
      start();
    };

    // initial
    paint();
    start();

    if (prevBtn) prevBtn.addEventListener('click', () => go(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => go(1));

    const pauseRoot = pauseRootSelector ? qs(pauseRootSelector) : null;
    if (pauseRoot) {
      pauseRoot.addEventListener('mouseenter', stop);
      pauseRoot.addEventListener('mouseleave', start);
    }

    return { next: () => go(1), prev: () => go(-1), stop, start };
  }

  /**
   * Testimonial rotator (text + author)
   */
  function initTestimonials() {
    const data = [
      {
        text:
          'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
        author: 'Jessya Inn',
        title: 'CEO Photographer',
      },
      {
        text:
          'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
        author: 'John Smith',
        title: 'Business Owner',
      },
      {
        text:
          'Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt.',
        author: 'Sarah Johnson',
        title: 'Marketing Director',
      },
    ];

    const els = {
      text: qs('.testimonial-text'),
      author: qs('.author-info h4'),
      title: qs('.author-info p'),
      prev: qs('.testimonial-btn.prev'),
      next: qs('.testimonial-btn.next'),
      root: qs('.testimonial'),
    };

    if (!els.text || data.length === 0) return;

    let i = 0;
    let timer = null;

    const render = () => {
      const t = data[i];
      els.text.textContent = t.text;
      if (els.author) els.author.textContent = t.author;
      if (els.title) els.title.textContent = t.title;
    };

    const stop = () => {
      if (timer !== null) {
        clearInterval(timer);
        timer = null;
      }
    };

    const start = () => {
      stop();
      timer = setInterval(() => {
        i = (i + 1) % data.length;
        render();
      }, 6000);
    };

    const step = (delta) => {
      i = (i + delta + data.length) % data.length;
      render();
      start();
    };

    render();
    start();

    if (els.prev) els.prev.addEventListener('click', () => step(-1));
    if (els.next) els.next.addEventListener('click', () => step(1));

    if (els.root) {
      els.root.addEventListener('mouseenter', stop);
      els.root.addEventListener('mouseleave', start);
    }
  }

  /**
   * Smooth scroll for nav anchors
   */
  function initSmoothScroll() {
    const links = qsa('.nav a[href^="#"]');
    if (links.length === 0) return;

    const header = qs('.header');
    const topBar = qs('.top-bar');

    const getOffset = () => (header?.offsetHeight || 0) + (topBar?.offsetHeight || 0);

    links.forEach((a) => {
      a.addEventListener('click', (e) => {
        const href = a.getAttribute('href');
        if (!href || href === '#') return;

        const target = qs(href);
        if (!target) return;

        e.preventDefault();

        const y = Math.max(0, target.getBoundingClientRect().top + window.scrollY - getOffset());
        window.scrollTo({ top: y, behavior: 'smooth' });
      });
    });
  }

  /**
   * Animated counters when statistics section appears
   */
  function initCounters() {
    const nodes = qsa('.stat-number');
    if (nodes.length === 0) return;

    const animateTo = (el, target, duration = 1600) => {
      const start = performance.now();
      const from = 0;

      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        // easeOutCubic
        const eased = 1 - Math.pow(1 - t, 3);
        const val = Math.round(from + (target - from) * eased);
        el.textContent = val.toLocaleString();
        if (t < 1) requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
    };

    const parseNumber = (s) => {
      const n = parseInt(String(s).replace(/[^0-9]/g, ''), 10);
      return Number.isFinite(n) ? n : 0;
    };

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseNumber(el.textContent);
          animateTo(el, target);
          obs.unobserve(el);
        });
      },
      { threshold: 0.5 }
    );

    nodes.forEach((n) => obs.observe(n));
  }

  /**
   * Mobile menu toggle
   */
  function initMobileMenu() {
    const nav = qs('.nav');
    const headerRow = qs('.header .container');
    if (!nav || !headerRow) return;

    const ensureToggle = () => {
      let btn = qs('.mobile-menu-toggle', headerRow);
      if (window.innerWidth <= 768) {
        if (!btn) {
          btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'mobile-menu-toggle';
          btn.setAttribute('aria-label', 'Toggle navigation');
          btn.innerHTML = '<i class="fas fa-bars"></i>';
          headerRow.appendChild(btn);

          btn.addEventListener('click', () => {
            nav.classList.toggle('is-open');
          });
        }
      } else {
        if (btn) btn.remove();
        nav.classList.remove('is-open');
      }
    };

    // close menu after click
    qsa('.nav a', nav).forEach((a) => {
      a.addEventListener('click', () => {
        if (window.innerWidth <= 768) nav.classList.remove('is-open');
      });
    });

    ensureToggle();
    window.addEventListener('resize', ensureToggle);
  }

  document.addEventListener('DOMContentLoaded', () => {
    createSlider({
      slideSelector: '.hero .slide',
      prevSelector: '.slider-btn.prev',
      nextSelector: '.slider-btn.next',
      intervalMs: 5000,
      pauseRootSelector: '.hero',
    });

    initTestimonials();
    initSmoothScroll();
    initCounters();
    initMobileMenu();
  });
})();

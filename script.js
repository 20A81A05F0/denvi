/**
 * DENVI - Interactive behavior
 * - Mobile navigation
 * - Header scroll state
 * - Scroll reveal animations
 * - Sparkle cursor trail
 * - Contact form mailto handler
 */
(() => {
  'use strict';

  // ---------- Mobile nav ----------
  const toggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      toggle.classList.toggle('active', open);
      toggle.setAttribute('aria-expanded', String(open));
    });
    // Close menu when a link is clicked (mobile)
    navLinks.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        navLinks.classList.remove('open');
        toggle.classList.remove('active');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!navLinks.classList.contains('open')) return;
      if (toggle.contains(e.target) || navLinks.contains(e.target)) return;
      navLinks.classList.remove('open');
      toggle.classList.remove('active');
      toggle.setAttribute('aria-expanded', 'false');
    });
  }

  // ---------- Header scroll ----------
  const header = document.querySelector('.site-header');
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 20);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Active nav link ----------
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a[data-page]').forEach(a => {
    if (a.dataset.page === path) a.classList.add('active');
  });

  // ---------- Reveal on scroll ----------
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('visible'));
  }

  // ---------- Simple sparkle cursor (no ring) ----------
  const isCoarse = window.matchMedia('(pointer: coarse)').matches;
  if (!isCoarse) {
    const dot = document.createElement('div');
    dot.className = 'cursor-dot';
    document.body.appendChild(dot);

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let lastSparkle = 0;
    const colors = ['#ffffff', '#e6ebf3', '#cfd8e6'];

    function spawnSparkle(x, y) {
      const s = document.createElement('span');
      s.className = 'sparkle';
      const size = 2 + Math.random() * 3.5;
      const dx = (Math.random() - 0.5) * 12;
      const dy = (Math.random() - 0.5) * 12;
      const c = colors[Math.floor(Math.random() * colors.length)];
      s.style.width = size + 'px';
      s.style.height = size + 'px';
      s.style.left = (x + dx) + 'px';
      s.style.top = (y + dy) + 'px';
      s.style.background = c;
      s.style.boxShadow = `0 0 8px ${c}`;
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 700);
    }

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.left = mouseX + 'px';
      dot.style.top = mouseY + 'px';

      const now = performance.now();
      if (now - lastSparkle > 45) {
        spawnSparkle(mouseX, mouseY);
        lastSparkle = now;
      }
    }, { passive: true });

    // Hover state for interactive elements
    const hoverSelector = 'a, button, input, textarea, select, .card, .product-card, [role="button"]';
    document.querySelectorAll(hoverSelector).forEach(el => {
      el.addEventListener('mouseenter', () => dot.classList.add('hovering'));
      el.addEventListener('mouseleave', () => dot.classList.remove('hovering'));
    });

    // Hide when leaving window
    document.addEventListener('mouseleave', () => { dot.style.opacity = '0'; });
    document.addEventListener('mouseenter', () => { dot.style.opacity = '1'; });
  }

  // ---------- Contact form (mailto compose) ----------
  const form = document.getElementById('contactForm');
  if (form) {
    // Preselect service from query param (e.g. contact.html?subject=inventory-app)
    const params = new URLSearchParams(window.location.search);
    const subjectParam = (params.get('subject') || '').toLowerCase();
    const serviceSelect = document.getElementById('service');
    if (serviceSelect && subjectParam) {
      const map = {
        'school-app': 'School Management App',
        'inventory-app': 'Inventory Management App',
        'website': 'Website Development',
        'software': 'Custom Software',
        'brand': 'Brand & Digital Identity'
      };
      const target = map[subjectParam];
      if (target) {
        Array.from(serviceSelect.options).forEach(opt => {
          if (opt.value === target) serviceSelect.value = target;
        });
      }
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('name')?.value || '').trim();
      const email = (document.getElementById('email')?.value || '').trim();
      const phone = (document.getElementById('phone')?.value || '').trim();
      const service = (document.getElementById('service')?.value || '').trim();
      const budget = (document.getElementById('budget')?.value || '').trim();
      const message = (document.getElementById('message')?.value || '').trim();
      const feedback = document.getElementById('formFeedback');

      // Basic validation
      if (!name || !email || !message) {
        if (feedback) {
          feedback.textContent = 'Please fill in your name, email, and project details so we can get back to you.';
          feedback.classList.add('show');
        }
        return;
      }
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailOk) {
        if (feedback) {
          feedback.textContent = 'Please enter a valid email address.';
          feedback.classList.add('show');
        }
        return;
      }

      const subject = encodeURIComponent(`New project inquiry from ${name} - ${service || 'DENVI website'}`);
      const body = encodeURIComponent(
`Name: ${name}
Email: ${email}
Phone: ${phone || 'N/A'}
Service: ${service || 'N/A'}
Budget: ${budget || 'N/A'}

Project details:
${message}

---
Sent via denvi.in contact form`
      );

      // Open the user's mail client addressed to the business inbox
      window.location.href = `mailto:info@denvi.in?subject=${subject}&body=${body}`;

      if (feedback) {
        feedback.textContent = 'Your email client should open with your message ready to send to info@denvi.in. If it didn\'t open, you can email us directly at info@denvi.in.';
        feedback.classList.add('show');
      }
      form.reset();
    });
  }

  // ---------- Smooth anchor offset for fixed header ----------
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const headerH = header ? header.offsetHeight : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - headerH - 16;
      window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
    });
  });
})();

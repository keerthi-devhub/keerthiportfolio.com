(function () {
  'use strict';

  // ----- 3D Tilt Effect for Cards -----
  function initTilt() {
    const cards = document.querySelectorAll('[data-tilt]');
    cards.forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = (y - centerY) / 10;
        const rotateY = (centerX - x) / 10;
        card.style.transform = 'perspective(1000px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg) scale3d(1.02, 1.02, 1.02)';
      });
      card.addEventListener('mouseleave', function () {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
      });
    });
  }

  // ----- Scroll Reveal (fade-in on scroll) -----
  function initReveal() {
    const sections = document.querySelectorAll('section:not(#hero)');
    const observerOptions = {
      root: null,
      rootMargin: '0px 0px -80px 0px',
      threshold: 0.1
    };
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
        }
      });
    }, observerOptions);

    sections.forEach(function (section) {
      section.classList.add('reveal');
      observer.observe(section);
    });
  }

  // ----- Parallax on Hero Background -----
  function initParallax() {
    const heroBg = document.querySelector('.hero-bg');
    if (!heroBg) return;
    window.addEventListener('scroll', function () {
      const scrolled = window.scrollY;
      const rate = scrolled * 0.3;
      heroBg.style.transform = 'translate3d(0, ' + rate * 0.5 + 'px, 0)';
    });
  }

  // ----- 3D hover tilt for hero content -----
  function initHeroTilt() {
    const hero = document.querySelector('.hero');
    const content = document.querySelector('.hero-content');
    if (!hero || !content) return;
    hero.addEventListener('mousemove', function (e) {
      const rect = hero.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      const rotY = x / rect.width * 10; // adjust sensitivity
      const rotX = -y / rect.height * 6;
      content.style.transform = `rotateY(${rotY}deg) rotateX(${rotX}deg)`;
    });
    hero.addEventListener('mouseleave', function () {
      content.style.transform = '';
    });
  }

  // ----- Smooth scroll for anchor links -----
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        const target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  // ----- Contact form submit (Formspree) -----
  function initContactForm() {
    var form = document.getElementById('contactForm');
    if (!form) return;

    // ── Replace YOUR_FORM_ID after signing up free at formspree.io ──
    var FORMSPREE_ENDPOINT = 'https://formspree.io/f/YOUR_FORM_ID';

    var btn = document.getElementById('submitBtn');
    var btnText = document.getElementById('submitText');
    var status = document.getElementById('formStatus');

    function setStatus(msg, type) {
      // type: 'success' | 'error' | ''
      status.textContent = msg;
      status.className = 'form-status' + (type ? ' form-status--' + type : '');
    }

    function validateForm() {
      var name = form.querySelector('#name').value.trim();
      var email = form.querySelector('#email').value.trim();
      var message = form.querySelector('#message').value.trim();
      if (!name) { setStatus('⚠ Please enter your name.', 'error'); return false; }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setStatus('⚠ Please enter a valid email address.', 'error'); return false;
      }
      if (!message) { setStatus('⚠ Please write a message.', 'error'); return false; }
      return true;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      setStatus('', '');

      if (!validateForm()) return;

      // Loading state
      btn.disabled = true;
      btnText.textContent = 'Sending…';

      var data = new FormData(form);

      fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        body: data,
        headers: { 'Accept': 'application/json' }
      })
        .then(function (response) {
          if (response.ok) {
            // ✅ Success
            btnText.textContent = '✓ Sent!';
            btn.style.background = 'linear-gradient(135deg, #22c55e, #15803d)';
            setStatus('🎉 Message delivered! I\'ll get back to you soon.', 'success');
            form.reset();
            setTimeout(function () {
              btnText.textContent = 'Send Message';
              btn.style.background = '';
              btn.disabled = false;
              setStatus('', '');
            }, 4000);
          } else {
            // Server returned an error
            return response.json().then(function (data) {
              var errorMsg = (data && data.errors)
                ? data.errors.map(function (err) { return err.message; }).join(', ')
                : 'Something went wrong. Please try again.';
              throw new Error(errorMsg);
            });
          }
        })
        .catch(function (err) {
          // ❌ Network / server error
          setStatus('❌ ' + (err.message || 'Failed to send. Check your connection.'), 'error');
          btnText.textContent = 'Send Message';
          btn.style.background = '';
          btn.disabled = false;
        });
    });
  }

  // ----- Navigation toggle & dropdown -----
  function initNav() {
    const toggle = document.querySelector('.nav-toggle');
    const menu = document.querySelector('.nav-menu');
    if (toggle && menu) {
      toggle.addEventListener('click', function () {
        const isOpen = menu.classList.toggle('open');
        toggle.setAttribute('aria-expanded', isOpen);
      });

      // close mobile menu when a link is clicked
      menu.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () {
          menu.classList.remove('open');
        });
      });

      // dropdown on small screens
      const dropdownItem = menu.querySelector('.nav-item-dropdown');
      if (dropdownItem) {
        dropdownItem.addEventListener('click', function (e) {
          if (window.innerWidth <= 768) {
            e.preventDefault();
            const isActive = dropdownItem.classList.toggle('active');
            const link = dropdownItem.querySelector('a');
            if (link) link.setAttribute('aria-expanded', isActive);
          }
        });
      }

      // click outside to close mobile menu / dropdown
      document.addEventListener('click', function (e) {
        if (menu.classList.contains('open') && !menu.contains(e.target) && !toggle.contains(e.target)) {
          menu.classList.remove('open');
          toggle.setAttribute('aria-expanded', false);
        }
        if (dropdownItem && dropdownItem.classList.contains('active') && !dropdownItem.contains(e.target)) {
          dropdownItem.classList.remove('active');
          const link = dropdownItem.querySelector('a');
          if (link) link.setAttribute('aria-expanded', false);
        }
      });
    }
  }

  // ----- Update footer copyright year -----
  function updateFooterYear() {
    const copy = document.querySelector('.footer-copy');
    if (copy) {
      const year = new Date().getFullYear();
      copy.textContent = `\u00A9 ${year} Portfolio. All rights reserved.`;
    }
  }

  // ----- Submenu flip cards clickable -----
  function initFlipCardLinks() {
    document.querySelectorAll('.flip-card').forEach(function (card) {
      card.addEventListener('click', function () {
        const url = card.getAttribute('data-link');
        if (url) {
          window.open(url, '_blank');
        }
      });
    });
  }

  // ----- Project card flip & code display -----
  function initProjectCards() {
    // initialize code content and wire Code button to toggle back view
    document.querySelectorAll('.project-card').forEach(function (card) {
      const project = card.getAttribute('data-project') || '';
      const codeEl = card.querySelector('.project-code');
      const codeBtn = card.querySelector('.btn-code');
      if (codeEl) {
        codeEl.textContent = `// ${project} example code\nconsole.log('This is the ${project} project');`;
      }
      if (codeBtn) {
        codeBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          card.classList.toggle('flipped');
        });
      }
    });
  }

  // ----- Proximity hover effect: rotate when cursor is near the card -----
  function initProjectProximity() {
    const cards = Array.from(document.querySelectorAll('.project-card'));
    if (!cards.length) return;

    // on global mousemove compute proximity to each card
    window.addEventListener('mousemove', function (e) {
      const mx = e.clientX;
      const my = e.clientY;
      cards.forEach(function (card) {
        const rect = card.getBoundingClientRect();
        // compute distance from mouse to card center
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = mx - cx;
        const dy = my - cy;
        const dist = Math.hypot(dx, dy);

        const threshold = Math.max(150, Math.min(window.innerWidth / 6, 220));
        if (dist < threshold) {
          // normalized proximity (0 at center, 1 at edge)
          const p = 1 - (dist / threshold);
          // rotate a bit based on pointer offset
          const ry = (dx / rect.width) * 12 * p; // rotateY
          const rx = -(dy / rect.height) * 8 * p; // rotateX
          card.style.setProperty('--rx', rx + 'deg');
          card.style.setProperty('--ry', ry + 'deg');
          card.classList.add('prox-active');

          // add gentle shake when very close
          if (p > 0.9) {
            card.classList.add('shake');
          } else {
            card.classList.remove('shake');
          }
        } else {
          card.classList.remove('prox-active');
          card.classList.remove('shake');
          card.style.removeProperty('--rx');
          card.style.removeProperty('--ry');
        }
      });
    });
  }

  // ----- Run on DOM ready -----
  function init() {
    initTilt();
    initReveal();
    initParallax();
    initHeroTilt();
    initSmoothScroll();
    initContactForm();
    initNav();
    initFlipCardLinks();
    initProjectCards();
    initProjectProximity();
    updateFooterYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
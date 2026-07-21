(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------
     Sticky header: solid background once hero is scrolled past
     --------------------------------------------------------- */
  function initHeaderSolid() {
    var header = document.querySelector('[data-header]');
    var hero = document.querySelector('.hero');
    if (!header || !hero) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        header.classList.toggle('is-solid', !entry.isIntersecting);
      });
    }, { rootMargin: '-90% 0px 0px 0px' });

    io.observe(hero);
  }

  /* ---------------------------------------------------------
     Mobile nav toggle
     --------------------------------------------------------- */
  function initMobileNav() {
    var toggle = document.querySelector('[data-nav-toggle]');
    var panel = document.querySelector('[data-mobile-nav]');
    if (!toggle || !panel) return;
    var label = toggle.querySelector('.sr-only');

    function close() {
      toggle.setAttribute('aria-expanded', 'false');
      panel.hidden = true;
      if (label) label.textContent = 'Άνοιγμα μενού πλοήγησης';
    }
    function open() {
      toggle.setAttribute('aria-expanded', 'true');
      panel.hidden = false;
      if (label) label.textContent = 'Κλείσιμο μενού πλοήγησης';
    }

    toggle.addEventListener('click', function () {
      var expanded = toggle.getAttribute('aria-expanded') === 'true';
      expanded ? close() : open();
    });

    panel.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') close();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        close();
        toggle.focus();
      }
    });

    // Collapse mobile panel automatically if viewport grows past desktop breakpoint
    var mq = window.matchMedia('(min-width: 900px)');
    mq.addEventListener('change', function (e) {
      if (e.matches) close();
    });
  }

  /* ---------------------------------------------------------
     Scroll reveal (IntersectionObserver) + hand-drawn underline
     path-drawing, tied to the same reveal moment.
     --------------------------------------------------------- */
  function initReveals() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    // Prep underline paths for drawing, unless reduced motion —
    // in that case leave them as the CSS default (fully solid/visible).
    var underlinePaths = [];
    if (!reduceMotion) {
      document.querySelectorAll('.underline path').forEach(function (path) {
        var len = path.getTotalLength();
        path.style.strokeDasharray = len;
        path.style.strokeDashoffset = len;
        underlinePaths.push(path);
      });
    }

    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');

        var underline = entry.target.querySelector('.underline path');
        if (underline) underline.style.strokeDashoffset = '0';

        obs.unobserve(entry.target);
      });
    }, { threshold: 0, rootMargin: '0px 0px 20% 0px' });

    items.forEach(function (item) { io.observe(item); });
  }

  /* ---------------------------------------------------------
     Hero film-grain flicker — throttled attribute mutation,
     paused off-screen / tab-hidden / reduced-motion.
     --------------------------------------------------------- */
  function initGrainFlicker() {
    var filterEl = document.querySelector('#liogerma-grain feTurbulence');
    var hero = document.querySelector('.hero');
    if (!filterEl || !hero || reduceMotion) return;

    var seed = 2;
    var last = 0;
    var rafId = null;
    var isVisible = false;

    function tick(ts) {
      if (ts - last > 180) {
        seed = (seed % 40) + 1;
        filterEl.setAttribute('seed', String(seed));
        last = ts;
      }
      rafId = requestAnimationFrame(tick);
    }
    function sync() {
      var shouldRun = isVisible && !document.hidden;
      if (shouldRun && !rafId) rafId = requestAnimationFrame(tick);
      if (!shouldRun && rafId) { cancelAnimationFrame(rafId); rafId = null; }
    }

    new IntersectionObserver(function (entries) {
      isVisible = entries[0].isIntersecting;
      sync();
    }, { threshold: 0 }).observe(hero);

    document.addEventListener('visibilitychange', sync);
  }

  /* ---------------------------------------------------------
     Contact form — demo submit with JS success state
     (no backend; per project spec).
     --------------------------------------------------------- */
  function initContactForm() {
    var form = document.querySelector('[data-contact-form]');
    if (!form) return;
    var successMsg = form.querySelector('[data-form-success]');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      form.classList.add('is-sent');
      if (successMsg) {
        successMsg.hidden = false;
        successMsg.focus ? successMsg.setAttribute('tabindex', '-1') : null;
        successMsg.focus();
      }
      form.reset();
    });
  }

  /* ---------------------------------------------------------
     Correct a deep-link hash (e.g. loading index.html#orario
     directly) once web fonts have swapped in — font swap can
     shift text layout enough after the browser's one-time
     on-load scroll attempt to land short of the target.
     --------------------------------------------------------- */
  function initHashCorrection() {
    if (!location.hash) return;
    var target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    var reflow = function () { target.scrollIntoView(); };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(reflow);
    } else {
      window.addEventListener('load', reflow);
    }
  }

  /* ---------------------------------------------------------
     Init
     --------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', function () {
    initReveals();
    initHeaderSolid();
    initMobileNav();
    initGrainFlicker();
    initContactForm();
    initHashCorrection();
  });
})();

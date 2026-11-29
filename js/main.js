(function () {
  'use strict';

  // ---------- Mobile nav toggle ----------
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    var setOpen = function (open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    };
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });
  }

  // ---------- Hero carousel ----------
  var hero = document.querySelector('.hero');
  if (!hero) return;
  var slides = Array.prototype.slice.call(hero.querySelectorAll('.slide'));
  var dotsWrap = hero.querySelector('.hero-dots');
  var index = 0;
  var timer = null;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var INTERVAL = 6000;

  var dots = slides.map(function (_, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Go to slide ' + (i + 1));
    b.addEventListener('click', function () { show(i); restart(); });
    dotsWrap.appendChild(b);
    return b;
  });

  function show(i) {
    index = (i + slides.length) % slides.length;
    slides.forEach(function (s, n) {
      var active = n === index;
      s.classList.toggle('is-active', active);
      s.setAttribute('aria-hidden', String(!active));
      if (active) {
        var img = s.querySelector('img');
        if (img) img.loading = 'eager';
      }
    });
    dots.forEach(function (d, n) {
      d.setAttribute('aria-current', String(n === index));
    });
  }

  function start() {
    if (reduceMotion || timer) return;
    timer = setInterval(function () { show(index + 1); }, INTERVAL);
  }
  function stop() { clearInterval(timer); timer = null; }
  function restart() { stop(); start(); }

  hero.querySelector('.hero-prev').addEventListener('click', function () { show(index - 1); restart(); });
  hero.querySelector('.hero-next').addEventListener('click', function () { show(index + 1); restart(); });

  hero.addEventListener('mouseenter', stop);
  hero.addEventListener('mouseleave', start);
  hero.addEventListener('focusin', stop);
  hero.addEventListener('focusout', start);
  hero.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { show(index - 1); restart(); }
    if (e.key === 'ArrowRight') { show(index + 1); restart(); }
  });

  // Swipe
  var startX = null;
  hero.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener('touchend', function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) { show(index + (dx < 0 ? 1 : -1)); restart(); }
  }, { passive: true });

  // Pause when tab is hidden
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });

  show(0);
  start();
})();

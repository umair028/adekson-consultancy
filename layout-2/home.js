/* Homepage interactions: scroll reveals, word-split headings, parallax,
   sticky header, scroll progress, magnetic buttons, card spotlight,
   process line, FAQ accordion and CTA cursor. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* split headings into words for a line-by-line reveal */
  document.querySelectorAll('[data-split]').forEach(function (el) {
    var i = 0;
    var walk = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span');
            w.className = 'w';
            var inner = document.createElement('span');
            inner.textContent = part;
            inner.style.setProperty('--i', i++);
            w.appendChild(inner);
            frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1) {
          walk(child);
        }
      });
    };
    walk(el);
  });

  /* stagger sibling reveals inside grids */
  document.querySelectorAll('.serve-grid, .service-list, .steps, .roots-grid, .project-grid, .creds, .speaker-overlay').forEach(function (group) {
    group.querySelectorAll('[data-reveal]').forEach(function (el, idx) {
      el.style.setProperty('--rd', (idx * 90) + 'ms');
    });
  });

  /* reveal on scroll */
  var targets = document.querySelectorAll('[data-reveal], [data-split]');
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
    targets.forEach(function (el) { io.observe(el); });
  }

  /* scroll-driven effects */
  var header = document.querySelector('.site-header');
  var progress = document.querySelector('.scroll-progress');
  var parallax = document.querySelectorAll('[data-parallax]');
  var steps = document.querySelector('.steps');
  var stepEls = steps ? steps.querySelectorAll('.step') : [];
  var lastY = window.scrollY;
  var ticking = false;

  function onScroll() {
    var y = window.scrollY;
    var vh = window.innerHeight;
    var max = document.documentElement.scrollHeight - vh;

    progress.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';

    header.classList.toggle('scrolled', y > 40);
    header.classList.toggle('hide', y > 500 && y > lastY && !header.classList.contains('menu-open'));
    lastY = y;

    if (!reduce) {
      parallax.forEach(function (img) {
        var r = img.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var speed = parseFloat(img.getAttribute('data-parallax')) || 0.1;
        var offset = (r.top + r.height / 2 - vh / 2) * -speed;
        img.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0)';
      });
    }

    if (steps) {
      var sr = steps.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (vh * 0.75 - sr.top) / (sr.height + vh * 0.2)));
      steps.style.setProperty('--p', p.toFixed(3));
      stepEls.forEach(function (s, idx) { s.classList.toggle('lit', p >= idx / stepEls.length + 0.02); });
    }

    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* magnetic buttons */
  if (!reduce) {
    document.querySelectorAll('.magnetic').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        btn.style.transform = 'translate(' + (x * 0.25).toFixed(1) + 'px,' + (y * 0.35).toFixed(1) + 'px)';
      });
      btn.addEventListener('mouseleave', function () {
        btn.style.transition = 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)';
        btn.style.transform = '';
        setTimeout(function () { btn.style.transition = ''; }, 600);
      });
    });
  }

  /* spotlight fill follows the cursor into "who we serve" cards */
  document.querySelectorAll('.serve-card').forEach(function (card) {
    card.addEventListener('mouseenter', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* FAQ accordion */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    var q = item.querySelector('.faq-q');
    q.addEventListener('click', function () {
      var open = !item.classList.contains('active');
      document.querySelectorAll('.faq-item.active').forEach(function (o) {
        o.classList.remove('active');
        o.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
      });
      if (open) { item.classList.add('active'); q.setAttribute('aria-expanded', 'true'); }
    });
  });

  /* "Let's work together" cursor */
  var cta = document.querySelector('.cta-final');
  var cursor = cta && cta.querySelector('.cta-cursor');
  if (cursor) {
    cta.addEventListener('mousemove', function (e) {
      var r = cta.getBoundingClientRect();
      cursor.style.left = (e.clientX - r.left) + 'px';
      cursor.style.top = (e.clientY - r.top) + 'px';
    });
  }

  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();

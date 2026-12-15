/* ==========================================================================
   5ATWA FOOTWEAR — app.js
   Links-first landing page. Progressive enhancement:
   · works with zero JS (everything visible, every link functional)
   · adds fitted display type, masked intro, reveals, depth parallax,
     active-section nav, sticky mobile action bar, copy/share helpers
   · GSAP + ScrollTrigger are local vendor files; if they fail the page
     falls back to CSS-only visibility (html.no-anim).
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var prefersReduced = reduceMQ.matches;
  var hasGSAP = typeof window.gsap !== 'undefined';
  var hasST = hasGSAP && typeof window.ScrollTrigger !== 'undefined';
  var animOK = hasGSAP && !prefersReduced;
  var COLLAPSE_MQ = '(max-width: 1199px)';
  var FINE_MQ = '(hover: hover) and (pointer: fine)';

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  /* ------------------------------------------------------------------
     1. FITTED DISPLAY TYPE
     ------------------------------------------------------------------ */
  var headline = $('.hero__headline');
  var word = $('.hero__word');
  var heroFontSize = 0;

  function fitHeadline() {
    if (!headline || !word) return;
    var cs = window.getComputedStyle(headline);
    var avail = headline.clientWidth - parseFloat(cs.paddingLeft || 0) - parseFloat(cs.paddingRight || 0);
    if (avail <= 0) return;

    var prevDisplay = word.style.display;
    var prevSize = word.style.fontSize;
    word.style.display = 'inline-flex';
    word.style.fontSize = '100px';
    var natural = word.getBoundingClientRect().width;
    word.style.display = prevDisplay;
    word.style.fontSize = prevSize;
    if (!natural) return;

    var size = (avail * 0.988 / natural) * 100;
    size = Math.max(64, Math.min(size, 640));
    headline.style.fontSize = size + 'px';
    heroFontSize = size;
  }

  function fitGiant() {
    var wrap = $('.footer__giant-wrap');
    var giant = $('.footer__giant');
    if (!wrap || !giant) return;
    var cs = window.getComputedStyle(wrap);
    var avail = wrap.clientWidth - parseFloat(cs.paddingLeft || 0) - parseFloat(cs.paddingRight || 0);
    if (avail <= 0) return;

    var prevDisplay = giant.style.display;
    var prevSize = wrap.style.fontSize;
    giant.style.display = 'inline-block';
    wrap.style.fontSize = '100px';
    var natural = giant.getBoundingClientRect().width;
    giant.style.display = prevDisplay;
    wrap.style.fontSize = prevSize;
    if (!natural) return;

    var size = (avail * 0.995 / natural) * 100;
    size = Math.max(80, Math.min(size, 620));
    wrap.style.fontSize = size + 'px';
  }

  /* Collapsed layout: pull the shoe + plinth up so the shoe overlaps the
     wordmark the same way it does in the desktop poster. */
  function updateHeroPull() {
    var visual = $('.hero__visual');
    if (!visual || !headline) return;
    if (!window.matchMedia(COLLAPSE_MQ).matches) {
      visual.style.removeProperty('--visual-pull');
      return;
    }
    var img = $('.hero__shoe img');
    var vh = visual.getBoundingClientRect().height;
    var ih = img ? img.getBoundingClientRect().height : 0;
    var r = visual.getBoundingClientRect();
    if (r.width <= 0 || vh <= 0) return;
    if (!ih && img && img.naturalWidth) {
      ih = r.width * 0.96 * (img.naturalHeight / img.naturalWidth);
    }
    var F = parseFloat(window.getComputedStyle(headline).fontSize) || heroFontSize || 100;
    // Shoe bottom sits at 20.3% of the visual box height (see styles.css)
    var shoeTopOffset = vh * (1 - 0.203) - ih;
    var overlap = F * 0.86 * 0.42; // ~42% of cap height overlaps the wordmark
    var pull = Math.max(0, shoeTopOffset + overlap);
    visual.style.setProperty('--visual-pull', pull.toFixed(1) + 'px');
  }

  function relayout() {
    fitHeadline();
    fitGiant();
    updateHeroPull();
    updateBar();
  }

  var resizeRaf = 0;
  window.addEventListener('resize', function () {
    if (resizeRaf) return;
    resizeRaf = window.requestAnimationFrame(function () {
      resizeRaf = 0;
      relayout();
    });
  });

  relayout();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      relayout();
      if (hasST) window.ScrollTrigger.refresh();
    });
  }
  window.addEventListener('load', function () {
    relayout();
    if (hasST) window.ScrollTrigger.refresh();
  });

  /* ------------------------------------------------------------------
     2. REVEALS (IntersectionObserver — independent from GSAP)
     ------------------------------------------------------------------ */
  var revealEls = $$('[data-line], [data-reveal]');

  if ('IntersectionObserver' in window && !prefersReduced) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-inview');
          revealIO.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.06 });
    revealEls.forEach(function (el) { revealIO.observe(el); });

    // Safety net: anything near the first viewport is revealed after load
    window.setTimeout(function () {
      revealEls.forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight * 1.05) el.classList.add('is-inview');
      });
    }, 700);
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-inview'); });
  }

  /* ------------------------------------------------------------------
     3. INTRO + DEPTH (GSAP)
     ------------------------------------------------------------------ */
  function initIntro() {
    if (!animOK) {
      root.classList.add('no-anim');
      window.clearTimeout(window.__introTimer);
      return;
    }
    root.classList.remove('no-anim');
    window.__introStarted = true;
    window.clearTimeout(window.__introTimer);

    try {
      var gsap = window.gsap;
      var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      // CSS holds the letters at translateY(118%) until GSAP takes over;
      // read that computed offset and animate it to 0 (masked rise).
      tl.to('.hero__letter', {
        y: 0,
        duration: 1.05,
        ease: 'power4.out',
        stagger: 0.065
      }, 0.06);

      tl.from('.hero__plinth', {
        yPercent: 26,
        opacity: 0,
        duration: 1.05,
        ease: 'power3.out'
      }, 0.26);

      tl.from('.hero__shoe', {
        y: 74,
        opacity: 0,
        scale: 0.94,
        duration: 1.2,
        ease: 'power3.out'
      }, 0.38);

      var headerItems = $$('.site-header [data-intro]');
      if (headerItems.length) {
        tl.from(headerItems, { y: -14, opacity: 0, duration: 0.65, stagger: 0.05, ease: 'power2.out' }, 0.02);
      }

      var cardItems = $$('.hero__promo, .hero__stats, .hero__socials, .hero__actions').filter(function (el) {
        return el.getClientRects().length > 0;
      });
      if (cardItems.length) {
        tl.from(cardItems, {
          y: 22,
          opacity: 0,
          duration: 0.78,
          stagger: 0.065,
          ease: 'power2.out'
        }, 0.66);
      }

      tl.eventCallback('onComplete', function () {
        if (!reduceMQ.matches) {
          gsap.to('.hero__shoe', {
            y: -9,
            duration: 3.4,
            yoyo: true,
            repeat: -1,
            ease: 'sine.inOut'
          });
        }
      });
    } catch (err) {
      root.classList.add('no-anim');
    }
  }

  function initDepth() {
    if (!animOK) return;
    var gsap = window.gsap;

    // Pointer parallax on the hero (depth-1 glow + depth-3 shoe)
    if (window.matchMedia(FINE_MQ).matches) {
      var hero = $('.hero');
      var glow = $('.hero__glow');
      var shoeEnter = $('.hero__shoe-enter');
      if (hero && glow && shoeEnter) {
        var sx = gsap.quickTo(glow, 'x', { duration: 0.9, ease: 'power3' });
        var sy = gsap.quickTo(glow, 'y', { duration: 0.9, ease: 'power3' });
        var tx = gsap.quickTo(shoeEnter, 'x', { duration: 0.8, ease: 'power3' });
        var ty = gsap.quickTo(shoeEnter, 'y', { duration: 0.8, ease: 'power3' });
        var pRaf = 0, pnx = 0, pny = 0;

        hero.addEventListener('pointermove', function (e) {
          var r = hero.getBoundingClientRect();
          if (r.width <= 0 || r.height <= 0) return;
          pnx = ((e.clientX - r.left) / r.width - 0.5) * 2;
          pny = ((e.clientY - r.top) / r.height - 0.5) * 2;
          if (pRaf) return;
          pRaf = window.requestAnimationFrame(function () {
            pRaf = 0;
            sx(pnx * 13); sy(pny * 9);
            tx(pnx * 12); ty(pny * 7);
          });
        });
        hero.addEventListener('pointerleave', function () {
          sx(0); sy(0); tx(0); ty(0);
        });
      }
    }

    // Scroll depth (ScrollTrigger)
    if (hasST) {
      gsap.registerPlugin(window.ScrollTrigger);
      var mm = gsap.matchMedia();

      mm.add('(min-width: 1200px) and (prefers-reduced-motion: no-preference)', function () {
        var st = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.5 };
        gsap.to('.hero__visual', { y: 78, ease: 'none', scrollTrigger: st });
        gsap.to('.hero__headline', { y: -42, ease: 'none', scrollTrigger: st });
      });

      mm.add('(max-width: 1199px) and (prefers-reduced-motion: no-preference)', function () {
        gsap.to('.hero__headline', {
          y: -24,
          ease: 'none',
          scrollTrigger: { trigger: '.hero', start: 'top top', end: '55% top', scrub: 0.5 }
        });
      });
    }
  }

  /* ------------------------------------------------------------------
     4. ACTIVE NAV LINK
     ------------------------------------------------------------------ */
  function initNavSpy() {
    var links = $$('.site-nav__link');
    if (!links.length) return;

    function setActive(id) {
      links.forEach(function (a) {
        var on = a.getAttribute('data-nav') === id;
        a.classList.toggle('is-active', on);
        if (on) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    }

    if ('IntersectionObserver' in window) {
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
      ['links', 'visit'].forEach(function (id) {
        var sec = document.getElementById(id);
        if (sec) spy.observe(sec);
      });
    }

    links.forEach(function (a) {
      a.addEventListener('click', function () {
        var id = a.getAttribute('data-nav');
        if (id) setActive(id);
      });
    });
  }

  /* ------------------------------------------------------------------
     5. STICKY MOBILE ACTION BAR
     ------------------------------------------------------------------ */
  var bar = $('#mobileBar');
  var heroEl = $('#home');
  var footerEl = $('#footer');
  var barRaf = 0;

  function updateBar() {
    if (!bar || !heroEl || !footerEl) return;
    var isNarrow = window.matchMedia(COLLAPSE_MQ).matches;
    var vh = window.innerHeight || 0;
    var heroBottom = heroEl.getBoundingClientRect().bottom;
    var footerTop = footerEl.getBoundingClientRect().top;
    var show = isNarrow && heroBottom < vh * 0.55 && footerTop > vh - 16;
    if (show === bar.classList.contains('is-visible')) return;
    bar.classList.toggle('is-visible', show);
    if (show) bar.removeAttribute('inert');
    else bar.setAttribute('inert', '');
  }

  function onScroll() {
    if (barRaf) return;
    barRaf = window.requestAnimationFrame(function () {
      barRaf = 0;
      updateBar();
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ------------------------------------------------------------------
     6. TOAST, COPY, SHARE
     ------------------------------------------------------------------ */
  var toast = $('#toast');
  var toastText = $('#toastText');
  var toastTimer = 0;

  function showToast(message) {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.add('is-show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-show');
    }, 2800);
  }

  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:-200px;left:0;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (err) {
      return false;
    }
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(
        function () { return true; },
        function () { return legacyCopy(text); }
      );
    }
    return Promise.resolve(legacyCopy(text));
  }

  function pageUrl() {
    return window.location.href.split('#')[0];
  }

  function initShare() {
    var shareBtn = $('#shareBtn');
    var copyBtn = $('#copyBtn');
    var copyAddrBtn = $('#copyAddressBtn');

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        copyText(pageUrl()).then(function (ok) {
          showToast(ok ? 'Link copied — paste it anywhere.' : 'Could not copy. Long-press the address bar instead.');
        });
      });
    }

    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        var payload = {
          title: '5ATWA Footwear — Every link in one place',
          text: 'Shop 5ATWA online, follow the drops, or come try a pair on in Cairo.',
          url: pageUrl()
        };
        if (navigator.share) {
          navigator.share(payload).catch(function (err) {
            if (err && err.name === 'AbortError') return;
            copyText(pageUrl()).then(function (ok) {
              showToast(ok ? 'Link copied — ready to share.' : 'Could not share automatically.');
            });
          });
        } else {
          copyText(pageUrl()).then(function (ok) {
            showToast(ok ? 'Link copied — ready to share.' : 'Could not copy. Long-press the address bar instead.');
          });
        }
      });
    }

    if (copyAddrBtn) {
      var label = $('span', copyAddrBtn);
      var defaultLabel = label ? label.textContent : 'Copy address';
      var labelTimer = 0;
      copyAddrBtn.addEventListener('click', function () {
        var addr = copyAddrBtn.getAttribute('data-address') || '';
        copyText(addr).then(function (ok) {
          if (!ok) {
            showToast('Could not copy the address.');
            return;
          }
          showToast('Address copied to clipboard.');
          copyAddrBtn.classList.add('is-copied');
          if (label) label.textContent = 'Copied!';
          window.clearTimeout(labelTimer);
          labelTimer = window.setTimeout(function () {
            copyAddrBtn.classList.remove('is-copied');
            if (label) label.textContent = defaultLabel;
          }, 2200);
        });
      });
    }
  }

  /* ------------------------------------------------------------------
     7. BOOT
     ------------------------------------------------------------------ */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  initNavSpy();
  initShare();
  initIntro();
  initDepth();
  updateBar();
})();

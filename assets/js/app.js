/* ==========================================================================
   5ATWA FOOTWEAR — Single-Screen 2.5D Link Hub (app.js)
   Progressive enhancement:
   · Works cleanly without JS (html.no-anim fallback)
   · Masked display letter rise + 2.5D depth parallax (desktop fine-pointer)
   · Copy link / copy address / Web Share API with live toast feedback
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var coarseMQ = window.matchMedia('(pointer: coarse)');
  var fineMQ = window.matchMedia('(hover: hover) and (pointer: fine)');
  var prefersReduced = reduceMQ.matches;
  var isLowPower = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;
  var perfLite = coarseMQ.matches || prefersReduced || isLowPower;
  var hasGSAP = typeof window.gsap !== 'undefined';

  if (perfLite) root.classList.add('perf-lite');

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  /* ------------------------------------------------------------------
     1. CARD REVEALS (IntersectionObserver — immediate on single screen)
     ------------------------------------------------------------------ */
  var revealEls = $$('[data-reveal]');

  if ('IntersectionObserver' in window && !prefersReduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-inview');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0.04 });
    revealEls.forEach(function (el) { io.observe(el); });

    window.setTimeout(function () {
      revealEls.forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight * 1.1) {
          el.classList.add('is-inview');
        }
      });
    }, 350);
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-inview'); });
  }

  /* ------------------------------------------------------------------
     2. INTRO + 2.5D DEPTH PARALLAX (GSAP)
     ------------------------------------------------------------------ */
  function initIntro() {
    if (!hasGSAP || prefersReduced) {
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

      tl.to('.hero__letter', {
        y: 0,
        duration: 0.85,
        ease: 'power4.out',
        stagger: 0.05
      }, 0.05);

      tl.from('.plinth', {
        yPercent: 20,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out'
      }, 0.2);

      tl.from('.shoe-float', {
        y: 36,
        opacity: 0,
        scale: 0.94,
        duration: 0.95,
        ease: 'power3.out'
      }, 0.28);

      var topItems = $$('[data-intro="top"]');
      if (topItems.length) {
        tl.from(topItems, {
          y: -10,
          opacity: 0,
          duration: 0.55,
          stagger: 0.05,
          ease: 'power2.out'
        }, 0.04);
      }

      tl.eventCallback('onComplete', function () {
        $$('.hero__letter, .plinth, .shoe-float').forEach(function (el) {
          el.style.willChange = 'auto';
        });
      });
    } catch (err) {
      root.classList.add('no-anim');
    }
  }

  function initDepthParallax() {
    if (!hasGSAP || perfLite || !fineMQ.matches) return;

    var gsap = window.gsap;
    var stage = $('.scene.stage');
    var glow = $('.stage__glow');
    var gridBg = $('.showcase__grid-bg');
    var shoe = $('.shoe-float img');
    var sparks = $$('.spark');

    if (!stage || !glow || !shoe) return;

    var gX = gsap.quickTo(glow, 'x', { duration: 0.9, ease: 'power3' });
    var gY = gsap.quickTo(glow, 'y', { duration: 0.9, ease: 'power3' });
    var bX = gridBg ? gsap.quickTo(gridBg, 'x', { duration: 0.85, ease: 'power3' }) : null;
    var bY = gridBg ? gsap.quickTo(gridBg, 'y', { duration: 0.85, ease: 'power3' }) : null;
    var sX = gsap.quickTo(shoe, 'x', { duration: 0.75, ease: 'power3' });
    var sY = gsap.quickTo(shoe, 'y', { duration: 0.75, ease: 'power3' });
    var spX = sparks.length ? gsap.quickTo(sparks, 'x', { duration: 0.65, ease: 'power3' }) : null;
    var spY = sparks.length ? gsap.quickTo(sparks, 'y', { duration: 0.65, ease: 'power3' }) : null;

    var rafId = 0;
    var nx = 0;
    var ny = 0;

    stage.addEventListener('pointermove', function (e) {
      var rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

      if (rafId) return;
      rafId = window.requestAnimationFrame(function () {
        rafId = 0;
        gX(nx * 14); gY(ny * 10);
        if (bX && bY) { bX(nx * 7); bY(ny * 5); }
        sX(nx * 10); sY(ny * 7);
        if (spX && spY) { spX(nx * -12); spY(ny * -8); }
      });
    });

    stage.addEventListener('pointerleave', function () {
      gX(0); gY(0);
      if (bX && bY) { bX(0); bY(0); }
      sX(0); sY(0);
      if (spX && spY) { spX(0); spY(0); }
    });
  }

  /* ------------------------------------------------------------------
     3. TOAST, COPY & SHARE HELPERS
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

  function handleShare() {
    var payload = {
      title: '5ATWA Footwear — Every link in one place',
      text: 'Shop 5ATWA online, follow the drops, or visit the store in Cairo.',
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
  }

  function initActions() {
    var copyBtn = $('#copyBtn');
    var shareBtns = [$('#shareBtn'), $('#shareBtnTop')];
    var copyAddrBtn = $('#copyAddressBtn');

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        copyText(pageUrl()).then(function (ok) {
          showToast(ok ? 'Link copied — paste it anywhere.' : 'Could not copy. Long-press the address bar instead.');
        });
      });
    }

    shareBtns.forEach(function (btn) {
      if (btn) btn.addEventListener('click', handleShare);
    });

    if (copyAddrBtn) {
      var label = $('span', copyAddrBtn);
      var defaultLabel = label ? label.textContent : 'Copy Address';
      var labelTimer = 0;

      copyAddrBtn.addEventListener('click', function () {
        var addr = copyAddrBtn.getAttribute('data-address') || '';
        copyText(addr).then(function (ok) {
          if (!ok) {
            showToast('Could not copy the address.');
            return;
          }
          showToast('Store address copied to clipboard.');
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
     4. BOOT
     ------------------------------------------------------------------ */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  initActions();
  initIntro();
  initDepthParallax();
})();

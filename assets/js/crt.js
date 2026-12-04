/*
 * CRT Phosphor — front-end effects
 * - Injects the animated noise overlay (graceful if CSS-only fallback is used).
 * - Applies typewriter effect to any element with [data-typewriter] or the
 *   site title / first h1 on a page.
 * - Adds a blinking block cursor where requested via [data-cursor].
 *
 * All effects respect prefers-reduced-motion.
 */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Ensure a .crt-noise layer exists even on older WP versions that don't
  // fire wp_body_open for us.
  if (!document.querySelector('.crt-noise')) {
    var noise = document.createElement('div');
    noise.className = 'crt-noise';
    noise.setAttribute('aria-hidden', 'true');
    document.body.appendChild(noise);
  }

  /* ---------- Typewriter ---------- */
  function typewrite(el, opts) {
    opts = opts || {};
    var speed = opts.speed || 28;
    var text = el.getAttribute('data-typewriter-text') || el.textContent.trim();
    if (!text) return;
    el.textContent = '';
    el.classList.add('is-typewriter');
    var i = 0;
    (function tick() {
      if (i <= text.length) {
        el.textContent = text.slice(0, i);
        i += 1;
        setTimeout(tick, speed + (Math.random() * 30 - 15));
      } else {
        // Keep trailing cursor for a beat, then remove it so the page
        // settles into a static state.
        setTimeout(function () {
          el.classList.remove('is-typewriter');
        }, 1200);
      }
    })();
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (reduced) return;

    // Explicit opt-in
    document.querySelectorAll('[data-typewriter]').forEach(function (el) {
      typewrite(el);
    });

    // Cursor opt-in
    document.querySelectorAll('[data-cursor]').forEach(function (el) {
      if (!el.querySelector('.crt-cursor')) {
        var c = document.createElement('span');
        c.className = 'crt-cursor';
        c.setAttribute('aria-hidden', 'true');
        el.appendChild(c);
      }
    });

    // Auto-apply typewriter to the first page title — but never to a
    // `.wp-block-post-title` that wraps a link (e.g. `ls -la posts/` rows
    // on /blog/). The typewriter replaces textContent and would strip the
    // anchor, making the row non-clickable.
    if (!document.body.classList.contains('home')) {
      var title = document.querySelector('h1.entry-title, h1.wp-block-heading');
      if (title && !title.hasAttribute('data-typewriter') && title.textContent.trim().length < 80) {
        typewrite(title);
      }
    }
  });

  /* ---------- Power-on flash (first load only) ---------- */
  try {
    if (!sessionStorage.getItem('crtBooted') && !reduced) {
      sessionStorage.setItem('crtBooted', '1');
      var flash = document.createElement('div');
      flash.style.cssText = [
        'position:fixed', 'inset:0', 'background:#fff',
        'opacity:0.85', 'z-index:99999', 'pointer-events:none',
        'transition:opacity 280ms ease-out'
      ].join(';');
      document.documentElement.appendChild(flash);
      requestAnimationFrame(function () {
        flash.style.opacity = '0';
      });
      setTimeout(function () { flash.remove(); }, 420);
    }
  } catch (e) { /* sessionStorage disabled — skip silently */ }
})();

/* ---------- Clickable `ls -la` rows ----------
   The post-title anchor only covers the title text; make the whole row
   clickable so users can click perms/links/date too. */
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.crt-ls__row').forEach(function (row) {
    var link = row.querySelector('a');
    if (!link || !link.href) return;
    row.style.cursor = 'pointer';
    row.addEventListener('click', function (e) {
      if (e.target.closest('a')) return; // real anchor handles itself
      window.location.href = link.href;
    });
  });
})();

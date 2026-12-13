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

  var reduced = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || false;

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

  /* ---------- Boot log (first load only) ----------
     Replaces the old power-on flash. First load per session shows a short
     fake boot sequence, then settles. Non-blocking (pointer-events:none),
     skipped entirely for prefers-reduced-motion and when sessionStorage is
     unavailable. Decorative — no fake stats, no claims, just the look. */
  try {
    if (!sessionStorage.getItem('crtBooted') && !reduced) {
      sessionStorage.setItem('crtBooted', '1');
      var boot = document.createElement('div');
      boot.className = 'crt-boot';
      boot.setAttribute('aria-hidden', 'true');
      boot.style.cssText = [
        'position:fixed', 'left:14px', 'bottom:14px',
        'max-width:min(28rem, 90vw)',
        'background:rgba(2,8,4,0.88)',
        'border:1px solid var(--crt-muted, #2a5a36)',
        'padding:0.5rem 0.75rem',
        'font-family:"JetBrains Mono", ui-monospace, monospace',
        'font-size:0.75rem', 'line-height:1.55',
        'color:var(--crt-fg, #33ff66)',
        'z-index:99999', 'pointer-events:none',
        'transition:opacity 400ms ease-out'
      ].join(';');
      document.documentElement.appendChild(boot);
      var bootLines = [
        'crt-phosphor — loading theme...',
        '[ ok ] theme: CRT Phosphor',
        '[ ok ] fonts: JetBrains Mono',
        '[ ok ] session ready'
      ];
      var li = 0;
      (function nextLine() {
        if (li < bootLines.length) {
          var line = document.createElement('div');
          line.textContent = bootLines[li];
          boot.appendChild(line);
          li += 1;
          setTimeout(nextLine, 260);
        } else {
          setTimeout(function () {
            boot.style.opacity = '0';
            setTimeout(function () { boot.remove(); }, 450);
          }, 520);
        }
      })();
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
    row.setAttribute('tabindex', '0');
    row.setAttribute('role', 'link');
    var title = link.textContent ? link.textContent.trim() : '';
    row.setAttribute('aria-label', title ? 'Open: ' + title : 'Open post');
    row.addEventListener('click', function (e) {
      if (e.target.closest('a')) return; // real anchor handles itself
      window.location.href = link.href;
    });
    row.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        window.location.href = link.href;
      }
    });
  });
});

/* ---------- CRT style picker ----------
   Lets visitors preview the theme's saved style variations (green, amber,
   modern) without touching Site Editor. A compact row of swatches placed
   inside the header (below the nav) instead of a fixed pill that clashed
   with the WordPress.com subscribe button. `?theme=amber` in the URL selects
   the variation on load; the choice persists in localStorage. The site's
   saved style (green) is the highlighted default — picking it clears the
   stored override, matching the no-override behavior. */
(function () {
  'use strict';

  var THEMES = {
    green: {
      root: {
        '--crt-bg': '#040805',
        '--crt-fg': '#33ff66',
        '--crt-fg-dim': '#1fa843',
        '--crt-accent': '#ffb000',
        '--crt-muted': '#2a5a36',
        '--crt-scanline-opacity': '0.18',
        '--crt-flicker-strength': '0.03',
        '--crt-glow': '0 0 2px rgba(51,255,102,0.55), 0 0 8px rgba(51,255,102,0.25)'
      },
      extra: ''
    },
    amber: {
      root: {
        '--crt-bg': '#100600',
        '--crt-fg': '#ffb000',
        '--crt-fg-dim': '#b07800',
        '--crt-accent': '#ff7a00',
        '--crt-muted': '#5a3a00',
        '--crt-scanline-opacity': '0.18',
        '--crt-flicker-strength': '0.03',
        '--crt-glow': '0 0 2px rgba(255,176,0,0.55), 0 0 8px rgba(255,176,0,0.25)'
      },
      extra: ''
    },
    modern: {
      root: {
        '--crt-bg': '#0d0f14',
        '--crt-fg': '#c9d1d9',
        '--crt-fg-dim': '#8b98a8',
        '--crt-accent': '#7ee787',
        '--crt-muted': '#232a33',
        '--crt-scanline-opacity': '0.05',
        '--crt-flicker-strength': '0.005',
        '--crt-glow': 'none'
      },
      extra: 'body { text-shadow: none; } body::after { animation: none; opacity: 0.4; } .crt-noise { display: none; }'
    }
  };
  var ORDER = ['green', 'amber', 'modern'];
  var DEFAULT_THEME = 'green';
  var STORAGE = 'crt-theme';

  var current = load();
  function load() {
    try {
      var u = new URLSearchParams(window.location.search);
      var fromUrl = u.get('theme');
      if (fromUrl && THEMES[fromUrl]) {
        try { localStorage.setItem(STORAGE, fromUrl); } catch (e) {}
        return fromUrl;
      }
      var saved = localStorage.getItem(STORAGE);
      return THEMES[saved] ? saved : DEFAULT_THEME;
    } catch (e) {
      return DEFAULT_THEME;
    }
  }
  function persist(theme) {
    try {
      if (theme === DEFAULT_THEME) localStorage.removeItem(STORAGE);
      else localStorage.setItem(STORAGE, theme);
    } catch (e) {}
  }

  function styleTag() {
    var el = document.getElementById('crt-theme-vars');
    if (!el) {
      el = document.createElement('style');
      el.id = 'crt-theme-vars';
      document.head.appendChild(el);
    }
    return el;
  }

  function apply(theme) {
    var css = '';
    if (THEMES[theme]) {
      var vars = '';
      Object.keys(THEMES[theme].root).forEach(function (k) {
        vars += '  ' + k + ': ' + THEMES[theme].root[k] + ';\n';
      });
      css = ':root {\n' + vars + '}\n' + THEMES[theme].extra;
    }
    styleTag().textContent = css;
    var buttons = document.querySelectorAll('.crt-style-picker__btn');
    buttons.forEach(function (btn) {
      var active = btn.getAttribute('data-theme') === theme;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.classList.toggle('is-active', active);
    });
  }

  function build() {
    var header = document.querySelector('.crt-site-header') || document.body;
    var picker = document.createElement('div');
    picker.className = 'crt-style-picker';
    picker.setAttribute('role', 'group');
    picker.setAttribute('aria-label', 'Theme preview');
    var label = document.createElement('span');
    label.className = 'crt-style-picker__label';
    label.textContent = '~/style:';
    picker.appendChild(label);
    ORDER.forEach(function (name) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'crt-style-picker__btn crt-style-picker__btn--' + name;
      btn.setAttribute('data-theme', name);
      btn.setAttribute('aria-pressed', 'false');
      btn.textContent = name;
      btn.addEventListener('click', function () {
        current = name;
        persist(current);
        apply(current);
      });
      picker.appendChild(btn);
    });
    header.appendChild(picker);
  }

  function init() {
    build();
    apply(current);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

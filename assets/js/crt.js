/*
 * CRT Phosphor — front-end effects
 * - Ensures the animated noise overlay exists.
 * - Applies typewriter effect to [data-typewriter], .crt-home-intro h1, or
 *   plain single/page/archive titles.
 * - Adds a blinking block cursor where requested via [data-cursor].
 * - Shows a one-per-session boot log on first load.
 * - Makes `ls -la` rows full-row clickable without duplicating Tab stops.
 * - Provides a visitor-side style preview picker in the header.
 *
 * All motion effects respect prefers-reduced-motion.
 */
(function () {
  'use strict';

  var reduced = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || false;

  function onReady(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn);
    } else {
      fn();
    }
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

  onReady(function () {
    // Ensure a .crt-noise layer exists even on older WP versions that don't
    // fire wp_body_open for us.
    if (!document.querySelector('.crt-noise')) {
      var noise = document.createElement('div');
      noise.className = 'crt-noise';
      noise.setAttribute('aria-hidden', 'true');
      document.body.appendChild(noise);
    }

    if (!reduced) {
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

      // Home intro heading (plain text only)
      var homeTitle = document.querySelector('.crt-home-intro h1');
      if (homeTitle && !homeTitle.hasAttribute('data-typewriter') && homeTitle.children.length === 0 && homeTitle.textContent.trim().length < 80) {
        typewrite(homeTitle);
      }

      // Auto-apply typewriter to the primary post/page/archive heading —
      // only when it contains plain text (no child links or inline markup).
      if (!document.body.classList.contains('home')) {
        var title = document.querySelector('h1.wp-block-post-title, h1.wp-block-query-title, h1.entry-title');
        if (title && !title.hasAttribute('data-typewriter') && title.children.length === 0 && title.textContent.trim().length < 80) {
          typewrite(title);
        }
      }

      /* ---------- Boot log (first load only) ----------
         Replaces the old power-on flash. First load per session shows a short
         fake boot sequence, then settles. Non-blocking (pointer-events:none),
         skipped entirely for prefers-reduced-motion and when sessionStorage is
         unavailable. Decorative — no fake stats, no claims, just the look. */
      try {
        if (!sessionStorage.getItem('crtBooted')) {
          sessionStorage.setItem('crtBooted', '1');
          var boot = document.createElement('div');
          boot.className = 'crt-boot';
          boot.setAttribute('aria-hidden', 'true');
          boot.style.cssText = [
            'position:fixed', 'left:14px', 'bottom:14px',
            'max-width:min(28rem, 90vw)',
            'background:var(--crt-boot-bg, rgba(2,8,4,0.88))',
            'border:1px solid var(--crt-muted, #2a5a36)',
            'padding:0.5rem 0.75rem',
            'font-family:"JetBrains Mono", ui-monospace, monospace',
            'font-size:0.75rem', 'line-height:1.55',
            'color:var(--crt-fg, #33ff66)',
            'z-index:99999', 'pointer-events:none',
            'transition:opacity 400ms ease-out'
          ].join(';');
          document.body.appendChild(boot);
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
    }

    /* ---------- Clickable `ls -la` rows ----------
       The post-title anchor handles keyboard focus (avoiding nested interactive
       controls and duplicate Tab stops); clicking anywhere else on the row
       activates the same link while respecting text selection and modifier keys. */
    document.querySelectorAll('.crt-ls__row').forEach(function (row) {
      var link = row.querySelector('a');
      if (!link || !link.href) return;
      row.style.cursor = 'pointer';
      row.addEventListener('click', function (e) {
        if (e.target.closest('a, button, input, textarea, select')) return;
        if (window.getSelection && window.getSelection().toString()) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey) {
          window.open(link.href, '_blank', 'noopener');
        } else {
          window.location.href = link.href;
        }
      });
      row.addEventListener('auxclick', function (e) {
        if (e.button !== 1 || e.target.closest('a')) return;
        e.preventDefault();
        window.open(link.href, '_blank', 'noopener');
      });
    });
  });

  /* ---------- CRT style picker ----------
     Lets visitors preview the theme's saved style variations (green, amber,
     modern) without touching Site Editor. A compact row of swatches placed
     inside the header (below the nav). `?theme=amber` in the URL selects
     the variation on load; the choice persists in localStorage. The site's
     saved style (detected from --crt-bg) is the highlighted default — picking
     it clears the stored override so the site's native CSS applies untouched. */
  var THEMES = {
    green: {
      root: {
        '--crt-bg': '#040805',
        '--crt-fg': '#33ff66',
        '--crt-fg-dim': '#1fa843',
        '--crt-accent': '#ffb000',
        '--crt-muted': '#2a5a36',
        '--crt-surface': 'rgba(51, 255, 102, 0.04)',
        '--crt-surface-subtle': 'rgba(51, 255, 102, 0.02)',
        '--crt-surface-hover': 'rgba(51, 255, 102, 0.08)',
        '--crt-callout-bg': 'rgba(255, 176, 0, 0.04)',
        '--crt-boot-bg': 'rgba(2, 8, 4, 0.88)',
        '--crt-img-filter': 'saturate(0.7) hue-rotate(60deg) brightness(0.9) contrast(1.1)',
        '--crt-img-blend': 'screen',
        '--crt-scanline-opacity': '0.18',
        '--crt-flicker-strength': '0.03',
        '--crt-glow': '0 0 2px rgba(51,255,102,0.55), 0 0 8px rgba(51,255,102,0.25)',
        '--wp--preset--color--background': '#040805',
        '--wp--preset--color--foreground': '#33ff66',
        '--wp--preset--color--foreground-dim': '#1fa843',
        '--wp--preset--color--accent': '#ffb000',
        '--wp--preset--color--muted': '#2a5a36',
        '--wp--preset--color--danger': '#ff4141'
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
        '--crt-surface': 'rgba(255, 176, 0, 0.04)',
        '--crt-surface-subtle': 'rgba(255, 176, 0, 0.02)',
        '--crt-surface-hover': 'rgba(255, 176, 0, 0.08)',
        '--crt-callout-bg': 'rgba(255, 122, 0, 0.06)',
        '--crt-boot-bg': 'rgba(16, 6, 0, 0.9)',
        '--crt-img-filter': 'sepia(0.85) hue-rotate(-10deg) saturate(1.4) brightness(0.9) contrast(1.08)',
        '--crt-img-blend': 'screen',
        '--crt-scanline-opacity': '0.18',
        '--crt-flicker-strength': '0.03',
        '--crt-glow': '0 0 2px rgba(255,176,0,0.55), 0 0 8px rgba(255,176,0,0.25)',
        '--wp--preset--color--background': '#100600',
        '--wp--preset--color--foreground': '#ffb000',
        '--wp--preset--color--foreground-dim': '#b07800',
        '--wp--preset--color--accent': '#ff7a00',
        '--wp--preset--color--muted': '#5a3a00',
        '--wp--preset--color--danger': '#ff4141'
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
        '--crt-surface': 'rgba(201, 209, 217, 0.04)',
        '--crt-surface-subtle': 'rgba(201, 209, 217, 0.02)',
        '--crt-surface-hover': 'rgba(201, 209, 217, 0.08)',
        '--crt-callout-bg': 'rgba(126, 231, 135, 0.05)',
        '--crt-boot-bg': 'rgba(13, 15, 20, 0.92)',
        '--crt-img-filter': 'none',
        '--crt-img-blend': 'normal',
        '--crt-scanline-opacity': '0.05',
        '--crt-flicker-strength': '0.005',
        '--crt-glow': 'none',
        '--wp--preset--color--background': '#0d0f14',
        '--wp--preset--color--foreground': '#c9d1d9',
        '--wp--preset--color--foreground-dim': '#8b98a8',
        '--wp--preset--color--accent': '#7ee787',
        '--wp--preset--color--muted': '#232a33',
        '--wp--preset--color--danger': '#ff7b72'
      },
      extra: 'body { text-shadow: none; } body::after { animation: none; opacity: 0.4; } .crt-noise { display: none; }'
    }
  };
  var ORDER = ['green', 'amber', 'modern'];
  var STORAGE = 'crt-theme';

  function hasTheme(name) {
    return typeof name === 'string' && Object.prototype.hasOwnProperty.call(THEMES, name);
  }

  function detectSiteDefault() {
    try {
      var bg = getComputedStyle(document.documentElement).getPropertyValue('--crt-bg').trim().toLowerCase();
      if (bg === '#100600') return 'amber';
      if (bg === '#0d0f14') return 'modern';
    } catch (e) {}
    return 'green';
  }

  var siteDefault = 'green';
  var current = 'green';

  function load() {
    try {
      var u = new URLSearchParams(window.location.search);
      var fromUrl = (u.get('theme') || '').toLowerCase();
      if (hasTheme(fromUrl)) {
        persist(fromUrl);
        return fromUrl;
      }
      var saved = localStorage.getItem(STORAGE);
      return hasTheme(saved) ? saved : siteDefault;
    } catch (e) {
      return siteDefault;
    }
  }

  function persist(theme) {
    try {
      if (theme === siteDefault) localStorage.removeItem(STORAGE);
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
    if (theme !== siteDefault && hasTheme(theme)) {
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

  onReady(function () {
    siteDefault = detectSiteDefault();
    current = load();
    build();
    apply(current);
  });
})();

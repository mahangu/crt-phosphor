# CRT Phosphor

A WordPress block theme inspired by monochrome CRT terminals. It ships with the classic phosphor-green look — scanlines, blinking cursor, and terminal-prompt navigation — plus Amber and Modern Subtle style variations.

## Features

- Scanlines, subtle flicker, barrel curvature, noise, and a blinking block cursor
- JetBrains Mono bundled (Regular, Bold, Italic)
- Block theme with full Site Editor support
- Three style variations: Green (default), Amber, and Modern Subtle
- Custom templates: `index`, `page-blog`, `single`, `page`, `archive`, `search`, `404`
- Block patterns: home intro, see-also (blogroll), terminal code, echo callout, cat quote, ascii divider, file grid
- Respects `prefers-reduced-motion`. Flicker and animation turn off
- Visitor-side style picker (`~/style:`) inside the header, applies the saved variations (green → amber → modern) as a preview without touching Site Editor — persists per visitor, switchable via `?theme=green` in the URL
- Live footer status line (`status: N posts · last updated ... · theme v...`) via the `[crt_status]` shortcode
- Power-on boot log on first load (respects `prefers-reduced-motion`, per-session)

## Screenshots

| Green (default) | Amber | Modern Subtle |
| --- | --- | --- |
| ![Green](screenshots/green.png) | ![Amber](screenshots/amber.png) | ![Modern Subtle](screenshots/modern.png) |

> Screenshots show the theme rendering a dummy Lorem Ipsum page — not any real site.

## Install

1. Download the zip, or clone this repo
2. In WP Admin, open Appearance → Themes → Add New → Upload Theme
3. Upload and activate
4. Open Site Editor → Styles to switch between Green, Amber, and Modern Subtle

## Nav and prompt

- The header prompt reads `you@wordpress:~$ cd ~/ && ls -la`
- Menu items look like filesystem entries. Use labels like `~/`, `~/blog`, `~/writing`, `linkedin@`, and `github@`
- Assign the menu in Appearance → Menus to the Primary location

## Development

```
crt-phosphor/
├── theme.json           # palette, typography, spacing tokens
├── style.css            # CRT effects, block styles, prompt, cursor
├── functions.php        # enqueue + pattern categories + menu location + shortcodes
├── assets/
│   ├── fonts/           # JetBrains Mono woff2 + OFL 1.1 license
│   └── js/crt.js        # typewriter, boot log, clickable rows, style picker
├── templates/           # block templates
├── parts/               # header + footer
├── patterns/            # reusable block patterns
└── styles/              # amber + modern variations
```

## Content & overrides

This theme is **anonymized** for public release: it ships placeholder content (`Your Name Here`, `you@wordpress`, `jane_doe / example.com`) as placeholders by design.

If you're running it on a site where you want **real** content (e.g. your own blog), do not edit the theme files — that's the wrong layer. Put the content in WordPress.com's database-stored overrides for the template/part:

| Object | What lives there |
| --- | --- |
| `crt-phosphor/index` | Home hero / bio block (`crt-home-intro`), `ls -la posts/` section |
| `crt-phosphor/header` | Prompt (`name@wordpress` style) |
| `crt-phosphor/footer` | Blogroll (`see-also`), logout line, copyright |

WordPress.com gives a `custom` source precedence over the theme file: at render time the DB content wins, so re-deploying the theme replaces nothing in the live site. Pattern metadata (`patternName`) is stripped from the override so the blocks behave as plain site content, not pattern instances that re-sync from the theme.

Deleting an override silently reverts the object to the theme file — which ships placeholders. Do not delete your overrides in the Site Editor.

## License

Theme code: GPL-2.0-or-later. See `LICENSE`.
Fonts: JetBrains Mono is bundled under the SIL Open Font License 1.1 — see `assets/fonts/JetBrainsMono-OFL.txt`.

## Credits

- [JetBrains Mono](https://www.jetbrains.com/lp/mono/), OFL 1.1 (bundled in `assets/fonts/` with its license)
- Built with a lot of help from Claude

## Changelog

- **0.0.15**. Audit & cleanup release: fixed invisible hover text and stray `[ ]` brackets on header style-picker buttons; style picker now detects the site's saved Site Editor variation and syncs WordPress preset colors, surface tints, and image filters across Green, Amber, and Modern Subtle. Fixed block validation issues and blocks nested inside paragraphs across `single`, `archive`, `404`, `index`, `page-blog`, and `home-intro`, fixed the `" suffix"` tag bracket typo in `single.html`, and removed duplicate nested `<header>`/`<footer>` landmarks. Wired `.is-style-crt-callout` and `.is-style-crt-file-grid`, removed duplicate Tab stops on `ls -la` rows (preserving full-row clicks + modifier/middle-click), memoized post stats with singular/plural `[crt_status]`, removed dead symlink/SVG filter code, and resized `screenshot.png` to 1200×900. Version bumped to 0.0.15

- **0.0.14**. The footer shows a live `[crt_status]` line (`status: N posts · last updated … · theme v0.0.14`). The old fixed theme-switcher pill is replaced by a `~/style:` swatch row inside the header (green / amber / modern — the site's saved style green is the highlighted default), and the `ls -la` rows are keyboard-focusable (`tabindex`, `role="link"`, `aria-label`, Enter/Space to open). A first-load boot log replaces the white power-on flash. Search renders a static `grep -r "posts/"` prompt. Theme bumped to 0.0.14

- **0.0.13**. Header metadata is no longer placeholder: `Theme URI` now points at the public repository, and `Author`/`Author URI` are filled in instead of `Personal Blog`/`example.com`. `Tested up to` is raised from 6.5 to 7.2 to match the running WordPress. Version bumped to 0.0.13

- **0.0.12**. The `~/whoami` page template and `whoami` pattern are removed. Screenshots are now generated from a dummy Lorem Ipsum page (green/amber/modern) instead of a real site. External links in the nav now open in new tabs via `block_core_navigation_render_inner_blocks` (covers the navigation post, classic menu, and WP_Block_List fallback paths). JetBrains Mono ships with its OFL 1.1 license (`assets/fonts/JetBrainsMono-OFL.txt`). Version bumped to 0.0.12

- **0.0.11**. `/blog/` renders the same `ls -la posts/` listing as the homepage (`templates/page-blog.html`). The whoami `cat<p>.md` title bug is fixed. The link bar now opens in new windows. The `total` line derives from the query instead of a hardcoded 8. The `ls -la posts/` block gets its own dashed borders. The bottom footer dots are removed. The footer links GitHub
- **0.0.10**. `ls -la posts/` rows become full-row clickable via `crt.js`. Clicking a row opens the post
- **0.0.9**. The ls-la listing wraps titles, widens the category column (removed), and uses the current bio in home-intro
- **0.0.8**. The cleanup pass adds keyboard `:focus-visible` outlines for links, buttons, nav, and grid items. Modern dim `#6a7684 → #8b98a8` and amber dim `#a06600 → #b07800` now pass 4.5:1. The dead `.DS_Store` is removed. `.omc/` is now ignored

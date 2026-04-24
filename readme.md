# CRT Phosphor

A WordPress block theme inspired by monochrome CRT terminals — green phosphor glow, scanlines, blinking cursor, JetBrains Mono, and terminal-prompt navigation. Built for [mahangu.org](https://mahangu.org).

## Features

- **Terminal aesthetic** — scanlines, subtle flicker, barrel curvature, noise, and a blinking block cursor
- **JetBrains Mono** bundled (Regular, Bold, Italic)
- **Block theme** — full Site Editor support
- **Three style variations** — Green (default), Amber, Modern Subtle
- **Custom templates** — `index`, `single`, `page`, `page-whoami`, `archive`, `search`, `404`
- **Block patterns** — home intro, see-also (blogroll), terminal code, echo callout, cat quote, ascii divider, file grid, whoami
- **Respects `prefers-reduced-motion`** — flicker and animation disabled for accessibility

## Install

1. Download the zip (or `git clone` this repo)
2. In WP Admin → **Appearance → Themes → Add New → Upload Theme**
3. Upload and **Activate**
4. **Site Editor → Styles** to switch between Green / Amber / Modern Subtle

## Nav & prompt

- Header prompt reads `mahangu@wordpress:~$ cd ~/ && ls -la`
- Menu items styled as filesystem entries — use labels like `~/`, `~/blog`, `~/writing`, `linkedin@`, `github@`
- Edit in **Appearance → Menus** (assign to the *Primary* location)

## The `~/whoami` page template

To use the preset About layout:

1. Create or edit a page (e.g. *About*)
2. In the sidebar → **Template → ~/whoami**
3. The page will render with the `whoami` pattern pre-loaded

## Development

```
crt-phosphor/
├── theme.json           # palette, typography, spacing tokens
├── style.css            # CRT effects, block styles, prompt, cursor
├── functions.php        # enqueue + pattern categories + menu location
├── assets/
│   ├── fonts/           # JetBrains Mono woff2
│   └── js/crt.js        # cursor + boot flicker
├── templates/           # block templates
├── parts/               # header + footer
├── patterns/            # reusable block patterns
└── styles/              # amber + modern variations
```

## License

GPL-2.0-or-later. See `LICENSE`.

## Credits

- [JetBrains Mono](https://www.jetbrains.com/lp/mono/) — OFL 1.1
- Built with a lot of help from Claude

# Liam Neo C. Salcedo — Gentoo + Plan 9 `rio` Developer Portfolio

Personal developer portfolio built for **IT 110 Finals**, combining a minimalist **Gentoo Linux (OpenRC)** purple palette with the **Plan 9 `rio` / `acme`** window manager desktop aesthetic.

## Features

- **Home (`term% gfetch`):** Interactive `9term`-style hero pane with live uptime, Gentoo ASCII logo, hardware specs (`AMD Ryzen 5 5600GT`, `NVIDIA GeForce GTX 970`, `16 GB DDR4`), and edge-to-edge dithered portrait viewer (`/usr/dev/portrait.png`).
- **About & Skills (`/usr/dev/about.md`):** `lazygit`-style pane presenting my bio as a 3rd-Year BSIT student along with a dedicated core tech stack block (`C`, `Python`, `SQL / PostgreSQL`, `Node.js / Express`, `Nuxt / Vue`, `Astro / Tailwind CSS`, `Linux / Bash`).
- **Projects (`/usr/dev/projects`):** Interactive `ranger`-style file tree and detail inspector synced from GitHub via `src/data.yml` (with full support for branch `/tree/<branch>` URLs and offline/404 fallbacks).
- **Contact (`/usr/dev/contact`):** Compact `mutt`-style pane linking to GitHub (`github.com/LemonTheGoat`) and contact channels.
- **Plan 9 `rio` Desktop Chrome:** Slim animated `stats`-style sparkline telemetry rail (desktop), minimal 12-dot analog `clock` widget, click-to-focus overlapping `3px`-bordered windows, desktop drag-by-tagbar, strictly `0px` border-radius, `JetBrains Mono` throughout, and automatic single-column stacking on mobile.

## Tech Stack

- **Framework:** [Astro](https://astro.build)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com) (`@tailwindcss/vite`)
- **Typography:** `@fontsource/jetbrains-mono`
- **Data Pipeline:** YAML (`src/data.yml` + `src/systems.yml`) → generated `src/config.json` via `scripts/sync.ts`
- **Tooling:** TypeScript, Biome, Node.js (`>= 22.12`)

## Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/LemonTheGoat/Personal_Portfolio_V1.git
cd Personal_Portfolio_V1

# 2. Install dependencies
npm install

# 3. Start the local dev server (auto-runs YAML & GitHub sync)
npm run dev

# 4. Run tests & production build
npm test
npm run build
npm run preview
```

## Credits

Adapted and customized from [astro-distro](https://github.com/ansango/astro-distro).

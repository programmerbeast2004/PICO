<div align="center">

<img src="./public/og-image.png" alt="PICO Photobooth Studio" width="760" style="border-radius: 14px;" />

# PICO — Photobooth Studio

**Every shot captures a story.**  
A tactile, editorial, **100% browser-based photobooth & strip studio** — inspired by Asian self-photo booth culture, built with zero backend and zero data collection.

[![Live Site](https://img.shields.io/badge/Live_App-pico.its--apoorv.me-111111?style=for-the-badge)](https://pico.its-apoorv.me/)
[![React](https://img.shields.io/badge/React-18-111111?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5-111111?style=for-the-badge&logo=vite&logoColor=FFD62E)](https://vitejs.dev/)
[![Privacy](https://img.shields.io/badge/Privacy-100%25_Local-be185d?style=for-the-badge)](#privacy-first-by-design)
[![Sponsor](https://img.shields.io/badge/Buy_Me_a_Coffee-Support-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=111111)](https://buymeacoffee.com/its.apoorv)

[Open Live Studio](https://pico.its-apoorv.me/) · [Contribute on GitHub](https://github.com/programmerbeast2004/PICO) · [Sponsor PICO](https://buymeacoffee.com/its.apoorv)

</div>

---

## Why PICO?

Most online photobooths feel cluttered, compress your photos, or upload your moments to unknown servers. **PICO** runs **entirely in your browser** — combining instant camera capture, curated editorial templates, and crisp vector-grade HD exports ready for sharing or physical cutting.

```mermaid
flowchart LR
    A["1. Enter Booth<br/>Camera or Upload (up to 4)"] --> B["2. Grade & Snap<br/>Filters · Sharpness · Saturation"]
    B --> C["3. Strip Studio<br/>Layouts · Templates · Emojis"]
    C --> D["4. Export HD / Print<br/>Lossless PNG · Cut-Ready PDF"]
```

---

## Features at a Glance

### Camera Booth & Upload
- **Live Camera Capture**: Countdown timer (`0s`, `3s`, `5s`, `10s`), front/back camera switching on mobile & multi-cam desktops, and **Snap All** auto-sequencing.
- **Device Upload**: Drag-and-drop or upload up to **4 photos** directly into the studio.
- **Live Grading**: Curated film/aesthetic filters (including Polaroid & 90s looks, B&W, Natural) plus real-time **Sharpness** and **Saturation** controls.

### Strip Studio & Templates
- **8 Editorial & Bento Layouts**: Classic vertical `Strip`, `2×2 Card`, `Wide 1`, `Wide 2`, `Bento 4`, `L-Shape 3`, `Top-L 3`, and `Half 2` — synced across every template.
- **8 Curated Templates**:
  | Template | Style Highlights |
  |---|---|
  | **Classic** | Crisp comic-cafe strip with customizable header, footer, and date |
  | **Queen ♥** | Playing-card crimson frame with pixel hearts & corner `Q♥` indices |
  | **Receipt** | Thermal-paper receipt with session summary & scannable QR keepsake |
  | **Pico Cam** | Vintage cream instant camera ejecting a charcoal film strip |
  | **Magazine** | Editorial cover masthead (`Playfair Display`) with issue callouts & barcode |
  | **Theater Ticket** | Cinema stub with sideways/portrait single-shot modes & perforation line |
  | **Music Player** | Now-playing card with editable track title & player controls |
  | **Polaroid** | Aged paper stock, recessed wells & **Dusty Film Presets** (*Dusty '78*, *Noir Film*, *Sun Faded*, *Retro 600*) |
- **8 Frame Styles & Custom Styling**: `Classic`, `Double`, `Dashed`, `Dotted`, `Rounded`, `Scallop`, `Polaroid`, `Shadow` + background patterns (`Stripe`, `Dots`, `Hatch`, solids), gap, padding, corner radius, and custom colour pickers.
- **Emojis & Kaomoji Tray**: Categorized official emojis + 100+ cute text kaomojis — tap to add, drag to position, resize, and rotate.
- **Lossless HD & Print Sheet Export**: Native HTML5 `<canvas>` rendering (up to `8×` scale) for crisp PNG downloads, native share sheets, and **Print Sheet Studio** with dashed cut guides.

---

## Privacy-First by Design

- **Zero backend, zero accounts, zero tracking.**
- Camera streams and uploaded photos never leave your device — everything stays in local browser memory until you export or close the tab.

---

## Quick Start (Local Development)

**Requirements:** Node.js `18+`

```bash
git clone https://github.com/programmerbeast2004/PICO.git
cd PICO
npm install
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser.  
*(Browser camera access requires `localhost` or `HTTPS`.)*

```bash
# Build for production (outputs to dist/)
npm run build

# Preview production build
npm run preview
```

---

## Project Architecture (For Contributors)

PICO is modular by design — adding a new template or layout automatically syncs with both live preview and HD `<canvas>` export:

```text
src/
├── components/
│   ├── EntryPage.jsx        # Responsive landing hero + How It Works modal
│   ├── BoothPage.jsx        # Live camera, filters, grading & device upload
│   ├── StudioPage.jsx       # Tabbed workbench (Layout, Text, Style, Emojis, Templates)
│   ├── Strip.jsx            # Live preview dispatcher
│   ├── Header.jsx           # Navigation + GitHub / Sponsor links
│   └── DeveloperPage.jsx    # About PICO & creator card
├── templates/
│   ├── index.jsx            # Central STRIP_TEMPLATES registry
│   ├── queenHearts.jsx      # Playing card template
│   ├── receipt.jsx          # Thermal receipt + QR template
│   ├── polaroidCam.jsx      # Instant camera template
│   ├── magazine.jsx         # Editorial cover template
│   ├── theaterTicket.jsx    # Cinema stub template
│   ├── musicPlayer.jsx      # Music player card template
│   └── vintagePolaroid.jsx  # Dusty aged Polaroid + film presets
└── utils/
    ├── layoutPresets.js     # Shared grid/bento slot math (DOM + Canvas)
    ├── exportStrip.js       # High-DPI native Canvas renderer & frame helpers
    └── printSheet.js        # Print-ready sheet layout & cut-line math
```

---

## Contributing

Contributions of all sizes are welcome — from new templates, film presets, and layout ideas to accessibility and mobile polish!

1. **Fork** the repository and create a feature branch (`git checkout -b feat/my-template`).
2. **Follow the modular pattern**:
   - Use helpers from `src/utils/layoutPresets.js` and `src/utils/exportStrip.js` so new templates stay in sync across all 8 layouts, 8 frame styles, and HD exports.
   - Keep everything 100% client-side with zero backend dependencies.
3. **Verify** with `npm run build` before opening a Pull Request.

Have an idea or spotted a bug? [Open an issue](https://github.com/programmerbeast2004/PICO/issues) on GitHub!

---

## Support & Sponsors

PICO is **free, open-source, and ad-free** for everyone. If PICO made your memories a little sweeter or inspired your own creative project, consider supporting its development:

- **Star & Share** the repo on [GitHub](https://github.com/programmerbeast2004/PICO) so more creators find it.
- **Buy Me a Coffee** to help fund hosting, domain costs, and new template drops:  
  [![Buy Me A Coffee](https://img.shields.io/badge/Buy_Me_a_Coffee-its.apoorv-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=111111)](https://buymeacoffee.com/its.apoorv)
- **Sponsor / Collaborate**: Reach out via [LinkedIn](https://www.linkedin.com/in/apoorv-mehrotra/) or [GitHub](https://github.com/programmerbeast2004) for custom brand editions or event collaborations.

---

<div align="center">
  Built with care by <a href="https://github.com/programmerbeast2004">Apoorv Mehrotra</a> · <a href="https://pico.its-apoorv.me/">pico.its-apoorv.me</a>
</div>

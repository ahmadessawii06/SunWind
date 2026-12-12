# 🌻 Sunwind · Aurelia Valley

<p align="center">
  <strong>A scenic browser-based 3D cycling experience built for the web.</strong>
</p>

<p align="center">
  Explore sunflower trails, lakeside roads, windmills, and fantasy landmarks across Aurelia Valley.
</p>

<p align="center">
  <a href="https://ahmadessawii06.github.io/Sunwind/"><strong>▶ Play on GitHub Pages</strong></a>
  ·
  <a href="#features">Features</a>
  ·
  <a href="#screenshots">Screenshots</a>
  ·
  <a href="#controls">Controls</a>
  ·
  <a href="#run-locally">Run locally</a>
</p>

---

![Sunwind hero](docs/assets/hero-banner.png)

## Overview

**Sunwind · Aurelia Valley** is a static 3D cycling game that runs directly in the browser. Ride through handcrafted countryside paths, pass lakes and windmills, cruise through dense sunflower fields, and discover a fantasy skyline with floating landmarks.

The project is designed as a lightweight web experience powered by **JavaScript**, **Three.js**, **HTML**, and **CSS**, with an emphasis on atmosphere, scenic exploration, and smooth in-browser gameplay.

## Features

- 🌻 **Scenic open environments** with sunflower fields, hills, lakes, and village structures.
- 🚴 **Responsive cycling gameplay** with steering, braking, cruising, and momentum.
- 🗺️ **HUD and navigation UI** including a minimap and ride information.
- 🎥 **Cinematic presentation** with strong environmental composition and immersive camera views.
- 🔊 **Ambient presentation controls** for pause/audio and quick screenshot capture.
- 🌐 **Static deployment ready** — no backend required.

## Screenshots

### Gameplay preview

![Gameplay GIF](docs/assets/gameplay-preview.gif)

### Gallery

| Sunflower trail | Windmill lake |
|---|---|
| ![Sunflower trail](docs/assets/sunflower-trail.png) | ![Windmill lake](docs/assets/windmill-lake.png) |

| Rider side view | Rider front view |
|---|---|
| ![Rider side](docs/assets/rider-side.png) | ![Rider front](docs/assets/rider-front.png) |

| Fast ride through sunflower fields |
|---|
| ![Sunflower fields](docs/assets/sunflower-fields.png) |

## Controls

| Key | Action |
|---|---|
| `W` | Pedal |
| `A` / `D` | Steer |
| `S` | Brake |
| `Space` | Cruise |
| `V` | Cinema mode |

## Tech Stack

- **JavaScript**
- **Three.js**
- **HTML5**
- **CSS3**

## Project Structure

```text
Sunwind/
├─ index.html
├─ src/
│  ├─ engine/
│  ├─ game/
│  ├─ rider/
│  ├─ ui/
│  ├─ world/
│  └─ assets/
├─ vendor/
├─ docs/
│  └─ assets/
└─ README.md
```

## Run locally

Because the project uses static assets, it is best served from a local web server.

```bash
# Option 1
python -m http.server 8000

# Option 2
# Use the VS Code Live Server extension
```

Then open `http://localhost:8000` in your browser.

## Deployment

The project can be deployed directly with **GitHub Pages**.

1. Push the repository to GitHub.
2. Open **Settings → Pages**.
3. Set **Source** to **Deploy from a branch**.
4. Select **main** and **/ (root)**.
5. Save the configuration.

## Notes

- The GIF in this README was generated from the gameplay video you provided.
- The selected screenshots were cropped and prepared specifically for repository presentation.
- If you update visuals later, you can simply replace the files inside `docs/assets/`.

<div align="center">

# 🌻 Sunwind · Aurelia Valley

**A scenic, browser-based 3D cycling experience.**

Explore winding country roads, sunflowers, alpine lakes and the quiet villages of Aurelia Valley.

![World models](docs/previews/world-models.webp)

[**▶ Play on GitHub Pages**](https://ahmadessawii906.github.io/Sunwind/) · [Features](#features) · [Controls](#controls) · [Run locally](#run-locally)

</div>

> The play link becomes available after GitHub Pages is enabled. The preview above is an offline rendering of the game geometry, not a gameplay screenshot.

## Overview

Sunwind is a relaxed cycling simulation set in a stylized 3D valley. Ride manually, switch to cruise control, explore the scenery with different camera angles, or enjoy a cinematic ride. The project uses a static, modular architecture with local assets and no build step.

## Features

- **Cycling simulation:** pedal, brake, steer and follow the trail in cruise mode.
- **Scenic 3D world:** streamed terrain, vegetation, villages, lakes and wildlife.
- **Camera modes:** four selectable views, mouse orbit, zoom and cinematic mode.
- **Ride dashboard:** speed, distance, minimap and route map.
- **Audio:** ambient sound, bicycle bell and cinematic music.
- **Responsive controls:** keyboard, mouse and on-screen touch controls.
- **Graphics settings:** adjustable fidelity and adaptive rendering quality.

## Visual gallery

![Landscape texture atlases](docs/previews/landscape-atlases.webp)

Asset previews of the world geometry and landscape textures.

## Controls

| Input | Action |
| --- | --- |
| `W` / `S` | Pedal / brake |
| `A` / `D` | Steer |
| `Space` | Cruise control |
| `C` | Change camera |
| `V` | Cinema ride |
| `B` | Ring bell |
| `M` | Toggle sound |
| `H` | Hide HUD |
| `Tab` | Trail map |
| `Esc` | Pause / resume |
| `Q` | Graphics settings |
| Mouse drag / scroll | Look around / zoom |

## Technology

- HTML5, CSS and native JavaScript ES modules
- Three.js r170 (vendored locally)
- WebGL rendering and custom GLSL shaders
- Web Audio for sound and music
- Local WebP textures and gzip-compressed binary geometry

## Run locally

Use a recent desktop browser with WebGL 2 and `DecompressionStream` support. No package installation or build is required. Serve the repository rather than opening `index.html` via `file://`.

```bash
python -m http.server 8000
```

Open <http://localhost:8000/>. On Windows, `py -m http.server 8000` also works. The VS Code Live Server extension is another option.

To check the JavaScript modules (Node.js required):

```bash
npm run check
```

## Project structure

```text
Sunwind/
├── index.html                 # Game entry point
├── styles/
│   └── game.css               # HUD and responsive interface
├── src/
│   ├── main.js                # Ordered startup / error handling
│   ├── assets/                # Mesh catalog, loader and atlas URLs
│   ├── audio/                 # Ambient audio, bell and music
│   ├── engine/                # Three.js helpers and cinematic pipeline
│   ├── game/                  # Session, camera, water and wildlife
│   ├── rider/                 # Bicycle physics and rider animation
│   ├── ui/                    # HUD and map
│   ├── vendor/                # Bundled Three.js
│   └── world/                 # Terrain, vegetation and world props
├── assets/
│   ├── models/meshes.bin      # Gzip-compressed geometry package
│   └── textures/              # Four WebP texture atlases
├── docs/previews/             # Game asset previews for README
├── scripts/check.mjs          # Syntax check
├── .nojekyll                  # Serve static files as-is on Pages
└── README.md                  # Project overview and usage
```

## Deploy to GitHub Pages

1. Push the repository to GitHub on the `main` branch.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Choose **main**, then **/ (root)**, and save.
5. Open the URL GitHub provides. All runtime asset references are relative, so project-subdirectory hosting is supported by the layout.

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

<a href="https://ahmadessawii06.github.io/Sunwind/">
  <img src="docs/assets/hero-banner.png" alt="Cycling through Aurelia Valley with sunflower fields, a turquoise lake and a floating castle" width="100%">
</a>

## Welcome to Aurelia Valley

A winding road, a bicycle, and a valley worth exploring. Ride past sunflower fields and quiet windmills, follow the lakeside trails, or take in the floating castle above the mountains. There is no rush — enjoy the ride at your own pace.

<h2 id="features">✨ Features</h2>

| | |
| :--- | :--- |
| 🌻 **The Valley** | Sunflower fields, winding trails, lakes, windmills and fantasy landmarks. |
| 🚲 **The Ride** | Pedal, steer, brake and cruise with responsive cycling physics. |
| 🎥 **Cinema Mode** | Switch to a cinematic camera for a different perspective on the valley. |
| 🧭 **Navigation** | Keep track of your speed, distance and position with the in-game HUD and minimap. |
| 🎧 **Atmosphere** | Ambient audio, animated scenery and a lively countryside. |

<h2 id="screenshots">📸 Screenshots</h2>

<table>
  <tr>
    <td width="50%"><img src="docs/assets/sunflower-trail.png" alt="Cycling along a sunflower-lined trail" width="100%"></td>
    <td width="50%"><img src="docs/assets/rider-side.png" alt="Cinematic side view of the cyclist by the lake" width="100%"></td>
  </tr>
  <tr>
    <td align="center"><sub>Sunflower trails</sub></td>
    <td align="center"><sub>Cinema mode</sub></td>
  </tr>
</table>

<h2 id="controls">🎮 Controls</h2>

| Key | Action |
| :---: | :--- |
| <kbd>W</kbd> | Pedal |
| <kbd>A</kbd> <kbd>D</kbd> | Steer |
| <kbd>S</kbd> | Brake |
| <kbd>Space</kbd> | Cruise |
| <kbd>V</kbd> | Cinema mode |

## 🛠️ Built with

<p>
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&amp;logo=javascript&amp;logoColor=black">
  <img alt="Three.js" src="https://img.shields.io/badge/Three.js-20232A?style=flat-square&amp;logo=threedotjs&amp;logoColor=white">
  <img alt="HTML5" src="https://img.shields.io/badge/HTML5-E34F26?style=flat-square&amp;logo=html5&amp;logoColor=white">
  <img alt="CSS3" src="https://img.shields.io/badge/CSS3-1572B6?style=flat-square&amp;logo=css3&amp;logoColor=white">
  <img alt="GitHub Pages" src="https://img.shields.io/badge/GitHub_Pages-222222?style=flat-square&amp;logo=github&amp;logoColor=white">
</p>

Sunwind runs entirely in the browser, with no backend or build step required.

<details>
<summary><strong>Project structure</strong></summary>

```text
Sunwind/
├── assets/
│   ├── models/
│   └── textures/
├── docs/
│   └── assets/
├── scripts/
├── src/
│   ├── assets/
│   ├── audio/
│   ├── engine/
│   ├── game/
│   ├── rider/
│   ├── ui/
│   ├── vendor/
│   ├── world/
│   └── main.js
├── styles/
├── index.html
├── package.json
└── README.md
```

</details>

<h2 id="run-locally">🚀 Run locally</h2>

Clone the repository and start a local HTTP server:

```bash
git clone https://github.com/ahmadessawii06/Sunwind.git
cd Sunwind
python -m http.server 8000
```

Open [localhost:8000](http://localhost:8000) in your browser. Alternatively, open `index.html` using the VS Code Live Server extension.

For static hosting, deploy the `main` branch from `/ (root)` using GitHub Pages.

---

<p align="center">
  🌻 <strong>Enjoy the ride.</strong><br>
  <a href="https://ahmadessawii06.github.io/Sunwind/">Explore Aurelia Valley →</a>
</p>

// Initialize the imported modules in the original dependency order.
import { create as createThree } from "./vendor/three.js";
import { create as createCore } from "./engine/core.js";
import { create as createMeshCatalog } from "./assets/mesh-catalog.js";
import { create as createMeshLoader } from "./assets/mesh-loader.js";
import { create as createTextureAtlases } from "./assets/texture-atlases.js";
import { create as createTowerData } from "./world/tower-data.js";
import { create as createTerrain } from "./world/terrain.js";
import { create as createVegetation } from "./world/vegetation.js";
import { create as createCitadel } from "./world/citadel.js";
import { create as createValley } from "./world/valley.js";
import { create as createRiderAnimation } from "./rider/animation.js";
import { create as createRidePhysics } from "./rider/physics.js";
import { create as createHud } from "./ui/hud.js";
import { create as createWindAudio } from "./audio/wind.js";
import { create as createCinema } from "./engine/cinema.js";
import { create as createSession } from "./game/session.js";
async function start() {
    const __three = createThree();
    const __core = createCore(__three);
    const __vault = createMeshCatalog();
    const __assets = await createMeshLoader(__core, __vault);
    const __plates = createTextureAtlases();
    const __towers = createTowerData();
    const __land = createTerrain(__core);
    const __flora = createVegetation(__core, __assets, __plates);
    const __citadel = createCitadel(__core, __assets, __towers);
    const __valley = createValley(__core, __assets, __plates);
    const __rider = createRiderAnimation(__core, __vault, __assets);
    const __ride = createRidePhysics(__core);
    const __hud = createHud(__core, __ride);
    const __wind = createWindAudio(__core, __assets, __ride);
    const __cinema = createCinema(__core);
    const __game = createSession(__core, __land, __flora, __citadel, __valley, __rider, __ride, __hud, __wind, __cinema);
}
start().catch(error => {
    console.error(error);
    document.querySelector('#loading').textContent = 'Could not load the 3D scene. Serve the project over HTTP in a WebGL-capable browser.';
});

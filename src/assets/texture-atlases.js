export function create() {
    const __plates = (() => {
        const cover = new URL('../../assets/textures/ground-cover-atlas.webp', import.meta.url).href;
        const helio = new URL('../../assets/textures/sunflower-atlas.webp', import.meta.url).href;
        const forest = new URL('../../assets/textures/forest-atlas.webp', import.meta.url).href;
        return { cover, helio, forest };
    })();
    return __plates;
}

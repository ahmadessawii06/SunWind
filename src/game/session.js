export function create(__core, __land, __flora, __citadel, __valley, __rider, __ride, __hud, __wind, __cinema) {
    const __game = (() => {
        const { T, V, world, camera, clock, focus, sceneryLoads, wrap, PI, TAU, min, max, abs, sat, clamp, damping, cos, sin, elevation, path } = __core;
        const { land, sun } = __land;
        const { valley, repel } = __valley;
        const { citadel } = __citadel;
        const { flora } = __flora;
        const { bike, animateRider } = __rider;
        const { rider: r, drive, snapshot, sample, restart, keys, returnToPath, cruise } = __ride;
        const { resetCharms, wind, audio, bell, isMuted, sound, score } = __wind;
        const { $, hud, map, notify, showHints } = __hud;
        const { pipeline } = __cinema;
        // Aurelia • alpine lakes. A single oblique reflection is shared by the
        // nearest visible water surface. Distant tarns sample the cloud atlas.
        const lakes = (() => {
            const { T, world, camera, clock, V, waterline, shore, channel, basins, rand, mesh, Batch, sin, cos, floor, min, max, smooth, PI, TAU, noise, elevation, atmosphere } = __core;
            const { clouds } = __land;
            const rt = new T.WebGLRenderTarget(544, 306, { depthBuffer: true }), mirror = camera.clone(), projector = new T.Matrix4(), plane = new T.Plane();
            mirror.layers.set(1);
            const reflected = { value: -999 }, intensity = { value: 0 };
            const ripples = Array.from({ length: 5 }, () => new T.Vector2(-10000, -10000));
            const data = new Uint8Array(256 * 256 * 4);
            const octave = (a, b, n) => {
                const u = (a + 256) % 256 / 256, v = (b + 256) % 256 / 256, x = u * n, y = v * n;
                return (noise(x, y) * (1 - u) + noise(x - n, y) * u) * (1 - v) + (noise(x, y - n) * (1 - u) + noise(x - n, y - n) * u) * v;
            };
            for (let y = 0; y < 256; y++)
                for (let x = 0; x < 256; x++) {
                    const k = (y * 256 + x) * 4;
                    data[k] = 255 * octave(x, y, 17);
                    data[k + 1] = 255 * octave(x + 33, y + 147, 23);
                    data[k + 2] = 255 * octave(x + 78, y, 45);
                    data[k + 3] = 255 * octave(x, y + 35, 8);
                }
            const swell = new T.DataTexture(data, 256, 256);
            swell.wrapS = swell.wrapT = T.RepeatWrapping;
            swell.generateMipmaps = true;
            swell.magFilter = T.LinearFilter;
            swell.minFilter = T.LinearMipmapLinearFilter;
            swell.needsUpdate = true;
            const glaze = new T.ShaderMaterial({
                uniforms: { surface: { value: rt.texture }, billows: { value: clouds }, swell: { value: swell }, projector: { value: projector }, t: clock, reflected, intensity, swans: { value: ripples } },
                side: T.DoubleSide,
                vertexShader: `
 attribute float depthBank;
 uniform mat4 projector;uniform float t;
 varying float bank;varying vec3 wp;varying vec4 scout;
 void main(){
  bank=depthBank;
  wp=(modelMatrix*vec4(position,1.)).xyz;
  scout=projector*vec4(wp,1.);
  vec3 v=wp;
  v.y+=smoothstep(.05,1.6,bank)*(.013*sin(wp.z*2.+t*1.9+wp.x)+.021*sin(wp.x*1.8+wp.z*.44-t*1.13));
  gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
 }`,
                fragmentShader: atmosphere + `
 uniform float t,reflected,intensity;uniform sampler2D surface,billows,swell;
 uniform vec2 swans[5];varying float bank;varying vec3 wp;varying vec4 scout;
 void main(){
  vec2 p=wp.xz;vec3 v=cameraPosition-wp;
  float range=length(v); v=normalize(v);
  vec2 q=mat2(.958,-.287,.287,.958)*p;
  vec4 a=texture2D(swell,q*vec2(.029,.116)+vec2(.004,-.012)*t);
  vec4 b=texture2D(swell,p*vec2(.051,.16)+vec2(-.008,.024)*t);
  vec4 c=texture2D(swell,p*.013+vec2(.003,.001)*t);
  float edge=bank+(b.b-.5)*.146+(a.r-.5)*.13;
  if(edge<-.017)discard;
  vec2 n=((a.rg+b.gr-1.)*vec2(.079,.137)+.022*(b.ba-.5))*(1.-.68*smoothstep(18.,106.,range));
  float wake=0.;
  if(range<80.)for(int i=0;i<5;i++){
    vec2 d=p-swans[i];float k=length(d);
    float r=(1.-smoothstep(.23,1.68,k))*smoothstep(.06,.36,k);
    float phase=k*21.-t*6.8+a.r;
    wake+=pow(max(sin(phase),0.),6.)*r;
    n+=.07*cos(phase)*r*d/max(k,.02);
  }
  vec3 N=normalize(vec3(n.x,1.,n.y)),R=reflect(-v,N);
  float fresnel=pow(1.-max(0.,dot(v,N)),4.);
  float angle=atan(R.x,-R.z);
  vec4 clouds=texture2D(billows,vec2(.5+(angle-t*.00097)/6.283185,.107+asin(clamp(R.y,-.1,.78))*1.09135));
  vec3 sky=mix(vec3(.77,.916,.954),vec3(.173,.571,.831),smoothstep(.0,.54,R.y));
  sky=mix(sky,clouds.rgb*.91+.12,clouds.a*(1.-smoothstep(.67,.81,R.y)));
  vec2 uv=scout.xy/max(scout.w,.0001)*.5+.5;
  float mask=smoothstep(.0,.08,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
  float blend=mask*intensity*(1.-step(.01,abs(wp.y-reflected)));
  vec3 mirror=texture2D(surface,clamp(uv+vec2(n.x,-n.y)*vec2(.122,.206),.003,.997)).rgb;
  sky=mix(sky,mirror,blend*.94);
  vec3 deep=mix(vec3(.028,.374,.489),vec3(.029,.706,.739),c.a*.83+.17*a.r);
  float clear=1.-smoothstep(.12,4.9,edge*(.76+.38*c.g));
  vec2 cell=(texture2D(swell,p*.093+n*.125).ga-.5);
  float caustic=pow(max(0.,1.-abs(cell.x+cell.y)*6.),3.);
  vec3 bottom=mix(vec3(.089,.79,.789),vec3(.786,.819,.59),exp(-max(0.,edge)*2.2));
  bottom+=.115*caustic+.073*(a.a-.5);
  vec3 water=mix(deep,bottom,clear);
  vec3 color=mix(water,sky,clamp(.18+.56*fresnel+.19*(1.-v.y)-clear*.145,.08,.81));
  vec3 key=normalize(vec3(-.807,.627,-1.));
  float sun=max(0.,dot(key,R));
  float glint=pow(sun,154.)*.72+pow(sun,975.)*2.9;
  float scatter=pow(max(0.,dot(normalize(vec3(n.x*2.6,1.,n.y*3.1)),normalize(v+key))),132.);
  float spark=smoothstep(.692,.877,.63*a.b+.37*b.g)*smoothstep(.35,.83,c.r)*.67;
  color+=vec3(1.,.95,.704)*(glint+scatter*.44+spark);
  float foam=(1.-smoothstep(.008,.13,abs(edge-.085-.042*sin(t*1.9+p.x))))*(.18+.59*a.g);
  color=mix(color,vec3(.936,1.,.96),clamp(foam+wake*.54,0.,.9));
  gl_FragColor=vec4(haze(color,range),1.);
 }`
            });
            const pools = new Map(), reedsMat = new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true });
            reedsMat.onBeforeCompile = s => {
                s.uniforms.clockLake = clock;
                s.vertexShader = 'uniform float clockLake;\n' + s.vertexShader.replace('#include <begin_vertex>', `
 #include <begin_vertex>
 float h=smoothstep(.08,.85,position.y);
 transformed.x+=h*.095*sin(2.65*clockLake-position.x*.55+position.z*.83);
 transformed.z+=h*.05*sin(clockLake*2.1+position.x*1.39);
 `);
            };
            function* build(id) {
                const i = (id % 5 + 5) % 5, [cx, s0, rx, rz] = basins[i], cs = s0 + 508 * floor(id / 5), y = waterline(cs);
                const R = rand((id + 125) * 35253), p = [], idx = [], dep = [];
                const step = .59, nx = Math.ceil((rx + 7) * 2 / step), nz = Math.ceil((rz + 3) * 2 / step);
                const shores = [];
                for (let j = 0; j <= nz; j++)
                    for (let k = 0; k <= nx; k++) {
                        if (!k && j % 5 === 4)
                            yield;
                        const x = cx + (k - .5 * nx) * step, s = cs + (j - .5 * nz) * step, d = shore(x, s);
                        p.push(x, 0, -s);
                        dep.push(d);
                        if (k && j) {
                            let a = dep.length - 1, b = a - nx - 1;
                            if (max(d, dep[a - 1], dep[b], dep[b - 1]) > -.21)
                                idx.push(b - 1, b, a - 1, b, a, a - 1);
                        }
                        if (d > -.27 && d < .57 && R() < .28)
                            shores.push([x, -s, d]);
                    }
                let g = new T.BufferGeometry();
                g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
                g.setAttribute('depthBank', new T.Float32BufferAttribute(dep, 1));
                g.setIndex(idx);
                const o = new T.Mesh(g, glaze);
                o.position.y = y;
                o.name = 'Tarn ' + id;
                g.computeBoundingSphere();
                const pack = new Batch();
                let cursor = 0;
                for (const [x, z, d] of shores) {
                    if ((++cursor % 7) === 0)
                        yield;
                    if (R() < .53) {
                        let sz = .095 + .43 * R() ** 3;
                        pack.ball(R() < .3 ? 0x607359 : 0x80817a, x, -.13 * d, z, sz * 1.3, sz * .69, sz, 6, [R() * .36, R() * 6, R() * .41]);
                        continue;
                    }
                    if (d > .31 && R() > .48) {
                        for (let j = 0; j < 6; j++) {
                            const u = x + R() * .84 - .42, w = z + R() * .84 - .42;
                            if (shore(u, -w) < .13)
                                continue;
                            const r = .09 + R() * .12;
                            pack.ball(j % 2 ? 0x548c44 : 0x728f33, u, .021, w, r, .012, r * .89, 7);
                            if (j === 2) {
                                for (let k = 0; k < 9; k++) {
                                    const a = k * TAU / 9;
                                    pack.ball(0xffcee0, u + .046 * sin(a), .056, w + .046 * cos(a), .026, .018, .052, 6, [-.5, a, 0]);
                                }
                                pack.ball(0xffbb46, u, .074, w, .034, .024, .034, 6);
                            }
                        }
                    }
                    else {
                        const h = .27 + R() * .83;
                        for (let k = 0; k < 13; k++) {
                            const a = R() * TAU, f = .08 + R() * .27, r = .15 * R(), u = x + r * sin(a), w = z + r * cos(a);
                            const H = h * (.46 + .53 * R());
                            pack.rod(k % 2 ? 0x718e38 : 0x99ac43, [u, -.25, w], [u + f * sin(a), H, w + f * cos(a)], .026, .003, 3);
                            if (k % 7 === 0) {
                                const tip = [u + .036, H + .14, w];
                                pack.rod(0x778633, [u, -.18, w], tip, .011, .006, 4);
                                pack.rod(0x844624, tip, [u + .042, H + .285, w], .02, .017, 6);
                            }
                        }
                    }
                }
                let clumps = pack.done(world, false, reedsMat);
                if (clumps) {
                    clumps.position.y = y;
                    clumps.layers.enable(1);
                    clumps.name = 'Reed beds';
                }
                world.add(o);
                return { o, clumps, cx, cs, rx, rz, y };
            }
            let queueIndex = -999;
            const pending = new Map();
            const frustum = new T.Frustum(), tmp = new T.Matrix4(), normal = V(), aim = V(), vector = new T.Vector4(), q = new T.Vector4();
            function render(renderer, x, s, quality) {
                const key = floor((s + 17) / 508) * 5 + channel(s);
                if (key !== queueIndex) {
                    for (let [id, w] of pools)
                        if (Math.abs(id - key) > 7) {
                            for (let obj of [w.o, w.clumps])
                                if (obj) {
                                    world.remove(obj);
                                    obj.geometry.dispose();
                                }
                            pools.delete(id);
                        }
                    for (const id of pending.keys())
                        if (Math.abs(id - key) > 7)
                            pending.delete(id);
                    for (let n = key - 7; n <= key + 7; n++)
                        if (!pools.has(n) && !pending.has(n))
                            pending.set(n, build(n));
                    queueIndex = key;
                }
                if (pending.size) {
                    const deadline = performance.now() + .68;
                    for (let [id, gen] of pending) {
                        const i = (id % 5 + 5) % 5, p = basins[i], far = Math.abs(s - 508 * floor(id / 5) - p[1]) > 560 + p[3];
                        let step;
                        do {
                            step = gen.next();
                        } while (!step.done && (!far || performance.now() < deadline));
                        if (step.done) {
                            pending.delete(id);
                            pools.set(id, step.value);
                        }
                    }
                }
                camera.updateMatrixWorld();
                frustum.setFromProjectionMatrix(tmp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
                let nearest = null, best = 90;
                for (const w of pools.values()) {
                    const d = Math.hypot(max(0, Math.abs(x - w.cx) - w.rx), max(0, Math.abs(s - w.cs) - w.rz));
                    w.o.visible = d < 518;
                    if (w.clumps)
                        w.clumps.visible = d < 138;
                    if (d < best && camera.position.y > w.y + .1 && frustum.intersectsObject(w.o)) {
                        nearest = w;
                        best = d;
                    }
                }
                intensity.value = 0;
                if (!nearest || quality === 2)
                    return;
                const y = reflected.value = nearest.y;
                intensity.value = 1 - smooth(40, 90, best);
                mirror.position.copy(camera.position);
                mirror.position.y = 2 * y - mirror.position.y;
                camera.getWorldDirection(aim);
                aim.y *= -1;
                mirror.up.set(0, 1, 0).applyQuaternion(camera.quaternion);
                mirror.up.y *= -1;
                mirror.lookAt(aim.add(mirror.position));
                mirror.updateMatrixWorld();
                const proj = mirror.projectionMatrix.copy(camera.projectionMatrix), e = proj.elements;
                projector.multiplyMatrices(proj, mirror.matrixWorldInverse);
                plane.set(normal.set(0, 1, 0), -y + .03).applyMatrix4(mirror.matrixWorldInverse);
                vector.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
                q.set((Math.sign(vector.x) + e[8]) / e[0], (Math.sign(vector.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
                const den = vector.dot(q);
                if (den <= .01) {
                    intensity.value = 0;
                    return;
                }
                vector.multiplyScalar(2 / den);
                e[2] = vector.x;
                e[6] = vector.y;
                e[10] = vector.z + 1;
                e[14] = vector.w;
                mirror.projectionMatrixInverse.copy(proj).invert();
                const target = renderer.getRenderTarget(), active = renderer.shadowMap.enabled;
                renderer.shadowMap.enabled = false;
                try {
                    renderer.setRenderTarget(rt);
                    renderer.render(world, mirror);
                }
                finally {
                    renderer.setRenderTarget(target);
                    renderer.shadowMap.enabled = active;
                }
            }
            return { render, ripples };
        })();
        // Procedural bestiary • articulated meshes, indexed lofts and flight rigs.
        const bestiary = (() => {
            const { T, V, world, camera, group, mesh, Batch, waterline, shore, rand, sin, cos, abs, floor, clamp, min, max, smooth, PI, TAU, path, road, elevation, basins, channel } = __core;
            const skin = new T.MeshStandardMaterial({ vertexColors: true, roughness: .58, side: T.DoubleSide });
            skin.onBeforeCompile = s => {
                s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
 float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
 outgoingLight+=vec3(.17,.10,.041)*rim+diffuseColor.rgb*.129;
 #include <opaque_fragment>`);
            };
            function sculpture() {
                const xyz = [], ink = [], indices = [], weights = [], joints = [], color = new T.Color();
                let link = () => [0, 0, 0];
                function point(p, col, k = 1) {
                    const i = xyz.length / 3;
                    xyz.push(p.x, p.y, p.z);
                    color.set(col);
                    ink.push(color.r * k, color.g * k, color.b * k);
                    const [a, b, t] = link(p);
                    joints.push(a, b, 0, 0);
                    weights.push(1 - t, t, 0, 0);
                    return i;
                }
                function sheet(n, m, fn, loop = false) {
                    const base = xyz.length / 3;
                    for (let j = 0; j <= m; j++)
                        for (let i = 0; i < (loop ? n : n + 1); i++) {
                            const v = fn(i / n, j / m, i, j);
                            point(...v);
                        }
                    const w = loop ? n : n + 1;
                    for (let j = 0; j < m; j++)
                        for (let i = 0; i < n; i++) {
                            const a = base + j * w + i, b = base + j * w + (i + 1) % w;
                            indices.push(a, b, a + w, a + w, b, b + w);
                        }
                }
                function oval(c, x, y, z, w, h, d, n = 9, rot = [0, 0, 0]) {
                    const Q = new T.Quaternion().setFromEuler(new T.Euler(...rot)), p = V(x, y, z);
                    sheet(n, max(5, floor(n * .64)), (u, v) => {
                        const a = u * TAU, b = (v - .5) * 3.141;
                        return [V(w * sin(a) * cos(b), h * sin(b), d * cos(a) * cos(b)).applyQuaternion(Q).add(p), c, .8 + .24 * v];
                    }, true);
                }
                function stem(c, coordinates, radii, n = 8, steps = 0, under = null) {
                    const pts = coordinates.map(p => p.isVector3 ? p : V(...p)), line = new T.CatmullRomCurve3(pts, false, 'catmullrom', .45);
                    const m = steps || max(2, (pts.length - 1) * 2);
                    let U = V(1, 0, 0), W, L;
                    sheet(n, m, (u, t, i, j) => {
                        if (i === 0) {
                            L = line.getPoint(t);
                            const tangent = line.getTangent(t);
                            if (abs(tangent.dot(U)) > .998)
                                U.set(0, 1, 0);
                            W = U.clone().cross(tangent).normalize();
                            U = tangent.clone().cross(W).normalize();
                        }
                        const f = t * (radii.length - 1), a = min(floor(f), radii.length - 2), r = radii[a], s = radii[a + 1], b = f - a;
                        const w = Array.isArray(r) ? r[0] * (1 - b) + s[0] * b : r * (1 - b) + s * b;
                        const h = Array.isArray(r) ? r[1] * (1 - b) + s[1] * b : w;
                        const offset = U.clone().multiplyScalar(w * sin(TAU * u)).addScaledVector(W, h * cos(TAU * u));
                        const tone = under && offset.y < -.38 * h ? under : typeof c === 'function' ? c(t, u) : c;
                        return [L.clone().add(offset), tone, .91 + .13 * offset.y / max(.0001, h)];
                    }, true);
                }
                function finish() {
                    const g = new T.BufferGeometry();
                    g.setIndex(indices);
                    g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
                    g.setAttribute('color', new T.Float32BufferAttribute(ink, 3));
                    g.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4));
                    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(joints, 4));
                    g.computeVertexNormals();
                    g.computeBoundingSphere();
                    return g;
                }
                return { oval, stem, sheet, finish, weight: f => link = f };
            }
            const ivory = 0xffdfa1, gold = 0xe69d39, ochre = 0xbe6125, ink = 0x211428;
            function rig() {
                const bones = [], pivots = [];
                function joint(id, p, parent) {
                    const o = new T.Bone(), v = V(...p);
                    o.name = id;
                    o.position.copy(v);
                    if (parent !== undefined) {
                        bones[parent].add(o);
                        o.position.sub(pivots[parent]);
                    }
                    bones.push(o);
                    pivots.push(v);
                    return bones.length - 1;
                }
                function attach(g, name) {
                    const o = new T.SkinnedMesh(g, skin);
                    o.name = name;
                    o.add(bones[0]);
                    o.bind(new T.Skeleton(bones));
                    o.castShadow = true;
                    o.receiveShadow = true;
                    o.layers.enable(1);
                    o.boundingSphere = g.boundingSphere.clone();
                    o.boundingSphere.radius *= 1.33;
                    world.add(o);
                    return o;
                }
                joint('Keel', [0, 0, 0]);
                return { joint, bones, attach };
            }
            function dragon(index) {
                const { joint, bones, attach } = rig(), { stem, oval, sheet, finish, weight } = sculpture();
                const [back, belly, crest, outer, inner, veins, scale] = [
                    [0x215265, 0xffce85, 0xce4222, 0x7f2730, 0xff9635, 0x61323b, 0x2d8990],
                    [0x772c39, 0xf8c775, 0xf1ab3e, 0x123d52, 0x68d6ce, 0x18394b, 0xcc5129],
                    [0x3e4270, 0xffede1, 0xffac55, 0x382e5a, 0xff7847, 0x4a254a, 0x708ab2]
                ][index];
                const neck = joint('Neck', [0, .1, -1.12], 0), skull = joint('Crown', [0, .39, -2.88], neck);
                const tail = [];
                for (let i = 0; i < 9; i++)
                    tail.push(joint('Spine ' + i, [0, 0, 1.05 + i * .71], i ? tail[i - 1] : 0));
                function spine(p) {
                    if (p.z < -.93) {
                        if (p.z < -2.36)
                            return [neck, skull, smooth(2.36, 3.07, -p.z)];
                        return [0, neck, smooth(.93, 1.69, -p.z)];
                    }
                    const k = clamp((p.z - .71) / .71, 0, 8.9999), j = floor(k);
                    return [j ? tail[j - 1] : 0, tail[j], k - j];
                }
                weight(spine);
                const body = [[0, .52, -3.47], [0, .43, -3.07], [0, .268, -2.58], [0, .123, -2.08], [0, .131, -1.46], [0, .145, -.85], [0, .07, -.29], [0, .075, .39], [0, .08, 1.08], [0, .069, 1.44], [0, .036, 2.11], [0, -.07, 3.05], [0, -.172, 4.26], [0, -.22, 5.44], [0, -.065, 6.72], [0, .21, 7.48]];
                const widths = [[.2, .17], [.31, .309], [.275, .328], [.33, .402], [.478, .528], [.721, .672], [.79, .805], [.622, .602], [.58, .558], [.462, .413], [.336, .281], [.231, .189], [.152, .142], [.091, .088], [.056, .057], [.002, .003]];
                stem(back, body, widths, 22, 76, belly);
                const spline = new T.CatmullRomCurve3(body.map(p => V(...p)), false, 'catmullrom', .45);
                for (let j = 0; j < 39; j++) {
                    const t = (j + .58) / 39, f = t * 15, i = floor(f), p = spline.getPoint(t);
                    const r = widths[i][1] * (1 - f + i) + widths[i + 1][1] * (f - i), h = (.116 + r * .47) * (.76 + .28 * sin(j * 1.67)) * (1 - t * .6);
                    stem(j % 4 ? crest : gold, [[0, p.y + r * .75, p.z - .079], [0, p.y + r + h * .57, p.z + .083], [0, p.y + r + h * 1.31, p.z + .12 + .65 * h]], [h * .39, h * .236, .003], 6, 4);
                    if (j < 30)
                        for (let side of [-1, 1]) {
                            const x = side * min(r * .91, widths[i][0] * .88);
                            oval(j % 4 ? scale : gold, x, p.y + .32 * r, p.z, r * .182, .22 * r, r * .24 + .056, 7, [.27, 0, side * -.44]);
                        }
                }
                // Broad brow, keeled muzzle, open jaw, nostrils, four swept horns and whiskers.
                oval(back, 0, .56, -3.38, .423, .414, .572, 18, [.14, 0, 0]);
                stem(back, [[0, .596, -3.52], [0, .553, -3.92], [0, .56, -4.188], [0, .547, -4.26]], [[.377, .284], [.234, .143], [.183, .124], [.043, .026]], 14, 12, belly);
                oval(ink, 0, .387, -3.93, .205, .055, .336, 10);
                oval(belly, 0, .296, -3.835, .235, .082, .456, 12, [-.109, 0, 0]);
                for (const j of [-1, 1]) {
                    oval(gold, j * .359, .653, -3.649, .076, .097, .136, 12, [.15, -j * .38, 0]);
                    oval(ink, j * .411, .658, -3.683, .031, .081, .039, 8);
                    oval(ink, j * .137, .642, -4.123, .044, .026, .078, 8);
                    stem(scale, [[j * .206, .66, -3.94], [j * .342, .786, -3.65], [j * .463, .81, -3.39], [j * .66, .927, -3.03]], [.038, .106, .099, .001], 8);
                    stem(t => t > .64 ? ivory : gold, [[j * .229, .808, -3.41], [j * .415, 1.04, -3.19], [j * .642, 1.17, -2.87], [j * .737, 1.45, -2.46]], [.167, .118, .07, .003], 10, 14);
                    stem(gold, [[j * .32, .44, -3.44], [j * .599, .339, -3.157], [j * .798, .408, -2.8]], [.097, .073, .003], 8);
                    for (let v = 0; v < 4; v++)
                        stem(ivory, [[j * (.16 + v * .017), .45, -4.11 + v * .107], [j * (.149 + v * .017), .322 + v * .009, -4.09 + v * .107]], [.032, .002], 5, 1);
                    stem(ivory, [[j * .16, .507, -4.04], [j * .401, .384, -4.17], [j * .856, .57, -3.65], [j * 1.13, .45, -2.7], [j * .848, .24, -1.95]], [.031, .027, .021, .015, .002], 6, 16);
                    for (let k = 0; k < 3; k++)
                        stem(crest, [[j * .27, .595 - k * .09, -3.33], [j * .547, .6 - k * .18, -3.01], [j * (.874 - k * .096), .756 - k * .24, -2.46 + k * .13]], [.081, .149, .003], 7);
                    sheet(7, 13, (v, u) => [V(j * (.037 + sin(PI * u) * v * (.31 + .53 * u)), -.134 + u * .36 + .107 * sin(v * PI + u * 4), 5.79 + u * 1.91 + v * u * .61), v > .82 ? gold : crest, .81 + .23 * v]);
                    // Folded, articulated-looking legs with carpal spurs and three ivory talons.
                    for (let k = 0; k < 2; k++) {
                        const z = k ? .977 : -.994, y = k ? -.181 : -.263;
                        stem(back, [[j * .4, y + .21, z], [j * .56, y - .36, z - .022], [j * .62, y - .66, z + .401], [j * .655, y - .678, z + .767], [j * .712, y - .848, z + .843]], [.232, .248, .147, .099, .114], 10, 12, belly);
                        for (let a = -1; a <= 1; a++) {
                            let x = j * (.71 + a * .108);
                            stem(ochre, [[j * .687, y - .793, z + .751], [x, y - .954, z + .882], [x, y - .985, z + 1.045]], [.081, .062, .038], 6);
                            stem(ivory, [[x, y - .98, z + 1.018], [x, y - 1.082, z + 1.09], [x, y - 1.163, z + 1.028]], [.049, .033, .002], 6);
                        }
                    }
                }
                const wings = [];
                for (const j of [-1, 1]) {
                    const shoulder = joint('Humerus ' + j, [j * .39, .26, -.864], 0);
                    const elbow = joint('Elbow ' + j, [j * 2.13, .594, -.127], shoulder);
                    const wrist = joint('Wrist ' + j, [j * 4.08, .911, -1.582], elbow);
                    wings.push([j, shoulder, elbow, wrist]);
                    weight(p => {
                        const a = abs(p.x);
                        if (a < 1.29)
                            return [0, shoulder, smooth(.39, 1.18, a)];
                        if (a < 3.05)
                            return [shoulder, elbow, smooth(1.65, 2.57, a)];
                        return [elbow, wrist, smooth(3.59, 4.69, a)];
                    });
                    const M = (x, y, z) => V(x * j, y, z), start = M(.458, .24, -1.012), ankle = M(2.13, .594, -.127), palm = M(4.08, .911, -1.582);
                    const tips = [M(8.88, .327, -.639), M(8.09, .01, 1.283), M(6.29, -.05, 2.458), M(4.296, .023, 3.096), M(2.65, .036, 3.043), M(1.31, .081, 2.624), M(.34, .025, 1.66), start, ankle];
                    const dark = new T.Color(outer), lit = new T.Color(inner), fringe = new T.Color(gold);
                    for (let i = 0; i < tips.length - 1; i++) {
                        const A = tips[i], B = tips[i + 1];
                        const surface = (u, v) => {
                            const edge = A.clone().lerp(B, v), dent = sin(v * PI);
                            edge.lerp(palm, i < 6 ? .109 * dent : 0);
                            const p = palm.clone().lerp(edge, u);
                            p.y += sin(PI * u) * .235 + dent * (.153 + .112 * sin(PI * u)) * u;
                            return p;
                        };
                        sheet(12, 20, (v, u) => {
                            let light = clamp(sin(PI * v) * .54 + .44 * u - .09 + .11 * sin(v * 15 + u * 6), 0, 1);
                            let col = dark.clone().lerp(lit, light);
                            if (u > .932)
                                col.lerp(fringe, u > .988 ? .98 : .44);
                            if ((u > .806 && u < .862 && sin(v * PI) > .2) || v < .05)
                                col.lerp(dark, .86);
                            return [surface(max(.001, u), v), col, .91 + .105 * sin(v * PI)];
                        });
                        if (i < 7) {
                            const points = Array.from({ length: 7 }, (_, k) => surface(k / 6, 0));
                            stem(veins, points, [i ? .099 : .181, .066, .047, .032, .021, .014, .004], 7, 9);
                            stem(gold, Array.from({ length: 11 }, (_, k) => surface(1, k / 10)), [.014, .019, .014], 5, 11);
                        }
                        if (i < 6)
                            for (let v of [.21, .45, .69]) {
                                const a = surface(.749 - .057 * sin(PI * v), v);
                                oval(ivory, a.x, a.y, a.z, .05, .02, .119, 6, [0, j * (i * .4 - 1.1), 0]);
                            }
                    }
                    stem(back, [start, M(1.44, .53, -.327), ankle, M(3.3, .781, -1.094), palm, M(6.21, .957, -1.446), tips[0]], [.323, .225, .184, .137, .134, .081, .003], 11, 25);
                    stem(gold, [palm, M(4.21, 1.15, -1.895), M(4.48, 1.28, -2.227)], [.143, .091, .002], 9);
                    stem(crest, [ankle, M(2.23, .804, .12), M(2.41, .947, .815)], [.122, .075, .002], 7);
                }
                const o = attach(finish(), ['Dawn • Naluri', 'Tide • Taar', 'Dusk • Aster'][index]);
                return { o, bones, neck, skull, tail, wings };
            }
            const dragons = [dragon(0), dragon(1), dragon(2)];
            function soar(t, x, s) {
                for (const [i, d] of dragons.entries()) {
                    const { o, bones, neck, skull, tail, wings } = d;
                    const center = [59, 164, 340][i];
                    const tile = Math.round((s - center) / 508);
                    const a = t * [.217, .135, -.142][i] + [-.851, 1.403, 1.868][i] + tile * .43;
                    const rx = [34, 74, 57][i], rz = [30, 65, 81][i], cx = [9, 14, -8][i];
                    const cx0 = cx + rx * sin(a), cs = center + 508 * tile - rz * cos(a), sgn = i === 2 ? -1 : 1;
                    const beat = t * (2.66 + i * .234) + i * 1.9, glide = smooth(-.81, .44, sin(t * .73 + i + .94));
                    let y = [18.1, 28.6, 22.1][i] + 3.2 * sin(a * 2 + .7) + .41 * cos(beat - .38) * glide + 1.84 * cos(a * 3.22);
                    // Bank up to clear the nearest mill and the actual wire span, even on a high ridge.
                    for (const [X, Z] of [[29, 75], [-42, 117]]) {
                        const S = Z + Math.round((cs - Z) / 163) * 163, d = Math.hypot(cx0 - X, cs - S);
                        if (d < 38)
                            y += max(0, elevation(X, S) + 24 - y) * (1 - smooth(13, 38, d));
                    }
                    const line = floor((cs - 33) / 68), f = (cs - 33) / 68 - line;
                    const A = __core.pylonX(line), B = __core.pylonX(line + 1);
                    const gap = abs(cx0 - A - (B - A) * f);
                    if (gap < 30) {
                        const wire = elevation(A, line * 68 + 33) * (1 - f) + elevation(B, line * 68 + 101) * f;
                        y += max(0, wire + 30.5 - y) * (1 - smooth(6, 17, gap));
                    }
                    const size = [1.1, 1.44, .94][i] * (1 - smooth(182, 250, abs(s - center - 508 * tile))) * (1 - smooth(236, 385, abs(x - cx0)));
                    o.visible = size > .002;
                    if (!o.visible)
                        continue;
                    o.scale.setScalar(size);
                    o.position.set(cx0, y, -cs);
                    o.rotation.set(.079 * cos(2 * a + .7) + .036 * sin(beat - .64) * glide, -Math.atan2(sgn * rx * cos(a), sgn * rz * sin(a)), sgn * (.29 + .158 * cos(a * 2)) + .063 * sin(t * 1.1), 'YXZ');
                    o.castShadow = (cx0 - x) ** 2 + (cs - s) ** 2 < 70 * 70;
                    bones[neck].rotation.set(.076 * sin(t * 1.06) - .06, .17 * sin(a * 2) - .082 * sgn, .07 * sin(t * .9));
                    bones[skull].rotation.set(-.119 + .063 * sin(beat) * glide, .187 * cos(a) - .052 * sgn, -.14 * sin(t * .46));
                    for (const [sign, arm, fore, hand] of wings) {
                        const phase = beat + .063 * sign;
                        bones[arm].rotation.z = sign * (.123 + .057 * cos(t * .81) + glide * (.565 * sin(phase) - .052));
                        bones[fore].rotation.z = sign * (-.043 + glide * (.247 * sin(phase - 1.02) - .036));
                        bones[hand].rotation.z = sign * (-.069 + .305 * glide * sin(phase - 1.81));
                        bones[hand].rotation.y = sign * (-.12 - .146 * glide * cos(phase - .72));
                        bones[fore].rotation.x = .077 * glide * sin(phase + .88);
                    }
                    for (let k = 0; k < tail.length; k++) {
                        const u = k / tail.length;
                        bones[tail[k]].rotation.set(.071 * cos(beat - .54 * k) * glide + .04 * sin(a * 6 - .5 * k), (.046 + .114 * u) * sin(t * 1.66 - .58 * k) + sgn * .023, .059 * sin(t - .7 * k));
                    }
                }
            }
            // A grazer's head pivots at the shoulder. The near and far limbs
            // have individual joints so the legs can follow the grade at the bank.
            function hart(antlers) {
                const { joint, bones, attach } = rig(), { stem, oval, weight, finish } = sculpture();
                const tan = antlers ? 0x92502e : 0xb66735, cream = 0xf8deb0, mid = 0xc98143, dark = 0x422c29, hoof = 0x30212a;
                const neck = joint('Shoulder', [0, .931, -.366], 0), head = joint('Head', [0, 1.416, -.698], neck), tail = joint('Flag', [0, 1.033, .578], 0);
                const ears = [], legs = [];
                stem(tan, [[0, .932, -.591], [0, .938, -.427], [0, .924, -.187], [0, .947, .16], [0, .98, .411], [0, .989, .589], [0, .998, .637]], [[.03, .065], [.196, .296], [.245, .268], [.232, .226], [.214, .246], [.141, .187], [.045, .068]], 14, 17, cream);
                oval(cream, 0, .951, .565, .17, .159, .103, 10);
                weight(() => [tail, 0, 0]);
                stem(cream, [[0, 1.061, .549], [0, 1.047, .729], [0, .932, .833]], [.068, .085, .004], 9);
                for (let j of [-1, 1]) {
                    weight(() => [0, 0, 0]);
                    for (let i = 0; i < (antlers ? 5 : 17); i++) {
                        const z = -.31 + i * .049, r = .021 + .007 * cos(i);
                        oval(cream, j * (.235 - .124 * (z + .07) ** 2), 1.007 + sin(i * 4) * .048, z, r * .372, r * .681, r, 6);
                    }
                    for (const hind of [0, 1]) {
                        const x = j * .138, z = hind ? .387 : -.372;
                        const leg = joint('Leg ' + legs.length, [x, .931, z], 0);
                        legs.push({ leg, x, z });
                        weight(p => [leg, 0, smooth(.75, 1.023, p.y)]);
                        stem(tan, [[x, 1.097, z], [x, .94, z], [x, .684, z - .093], [x, .53, z + (hind ? .068 : .012)], [x, .436, z + (hind ? .111 : .026)], [x, .275, z + .042], [x, .115, z], [x, .035, z + .006]], [.101, .138, hind ? .109 : .068, .054, .044, .034, .034, .029], 9, 16);
                        oval(hoof, x, .044, z - .022, .044, .057, .074, 8, [.081, 0, 0]);
                    }
                }
                weight(p => [0, neck, smooth(.92, 1.17, p.y)]);
                stem(tan, [[0, .903, -.365], [0, 1.079, -.443], [0, 1.276, -.553], [0, 1.428, -.696]], [[.16, .217], [.149, .204], [.112, .146], [.092, .123]], 13, 12, cream);
                weight(() => [head, 0, 0]);
                oval(tan, 0, 1.476, -.752, .124, .163, .166, 13);
                stem(tan, [[0, 1.506, -.776], [0, 1.462, -.88], [0, 1.36, -1.015], [0, 1.355, -1.061]], [[.111, .119], [.097, .086], [.069, .059], [.055, .049]], 11, 10, cream);
                oval(dark, 0, 1.373, -1.057, .065, .042, .049, 10);
                for (let j of [-1, 1]) {
                    weight(() => [head, 0, 0]);
                    oval(dark, j * .103, 1.505, -.839, .032, .037, .043, 9);
                    oval(0xfffbdf, j * .131, 1.518, -.85, .006, .009, .007, 6);
                    if (antlers) {
                        const a = j * .08;
                        stem(ivory, [[a, 1.58, -.748], [a * 1.68, 1.718, -.719], [a * 2.52, 1.895, -.566], [a * 3.31, 2.018, -.471], [a * 3.84, 2.16, -.404]], [.033, .03, .024, .018, .002], 7);
                        for (let k = 0; k < 3; k++) {
                            const y = 1.719 + k * .131, z = -.71 + k * .119, x = a * (1.642 + k * .823);
                            stem(ivory, [[x, y, z], [x + .061 * j, y + .116, z - .084], [x + .059 * j, y + .22 + .03 * sin(k * 3), z - .116]], [.024, .017, .002], 6);
                        }
                    }
                    const ear = joint('Ear ' + j, [j * .089, 1.55, -.713], head);
                    ears.push(ear);
                    weight(() => [ear, head, 0]);
                    stem(tan, [[.079 * j, 1.541, -.724], [j * .187, 1.647, -.677], [j * .273, 1.732, -.631]], [[.029, .024], [.069, .051], [.003, .003]], 9, 6);
                    oval(0xd89c7c, j * .185, 1.646, -.718, .043, .092, .017, 8, [.34, 0, -j * .721]);
                }
                const o = attach(finish(), antlers ? 'Red hart' : 'Fallow deer');
                return { o, bones, neck, head, tail, ears, legs };
            }
            function bird() {
                const { stem, oval, finish } = sculpture();
                const white = 0xfff1d7;
                oval(white, 0, .141, .059, .183, .184, .419, 11);
                stem(white, [[0, .108, -.124], [0, .313, -.224], [0, .486, -.193], [0, .61, -.238], [0, .599, -.311]], [.107, .067, .041, .049, .062], 9, 14);
                oval(white, 0, .61, -.304, .068, .069, .093, 9);
                oval(0xd77020, 0, .583, -.416, .043, .026, .103, 9, [.186, 0, 0]);
                for (let j of [-1, 1]) {
                    oval(ink, j * .047, .615, -.351, .016, .018, .026, 6);
                    oval(0xfff8ea, j * .131, .226, .123, .087, .12, .288, 10, [-.29, 0, j * .31]);
                    for (let i = 0; i < 5; i++)
                        oval(0xffefd9, j * .166, .207 + i * .026, .162 + i * .027, .04, .045, .203, 7, [-.21 - i * .037, j * .25, 0]);
                }
                return finish();
            }
            const deer = Array.from({ length: 8 }, (_, i) => hart(i % 4 === 0 || i === 3));
            const waterbird = bird();
            const swans = Array.from({ length: 5 }, (_, i) => {
                const o = mesh(world, waterbird, skin, 0, 0, 0, true);
                o.name = 'Trumpeter swan';
                o.layers.enable(1);
                o.scale.setScalar(i < 2 ? 1.38 : .83);
                return o;
            });
            const stations = [[9.2, 4.16, 1.22, 1.03], [14.68, 3.7, .72, .91], [10.69, 6.9, 1.49, .64], [14.34, 7.41, 1.96, .97]];
            function herd(x, s, t) {
                for (let i = 0; i < deer.length; i++) {
                    const { o, bones, neck, head, tail, ears, legs } = deer[i], j = i % 4;
                    const [z, off, yaw, k] = stations[j], cell = 2 * Math.round((s - z - (i > 3 ? 127 : 0)) / 254) + (i > 3 ? 1 : 0);
                    const S = z + cell * 127, X = path(S) + off;
                    const d = Math.hypot(s - S, x - X), scale = k * (1 - smooth(76, 118, d));
                    o.visible = scale > .02 && (shore(X, S) < -.9) && road(X, S) > 2.85;
                    if (!o.visible)
                        continue;
                    const angle = yaw + .051 * sin(S), h = elevation(X, S);
                    o.position.set(X, h - .016, -S);
                    o.scale.setScalar(scale);
                    o.rotation.y = angle;
                    o.castShadow = d < 40;
                    const alert = 1 - smooth(5, 13, d), u = t * .89 + i * 2.1;
                    const graze = (1 - alert) * smooth(-.61, .63, sin(u * .62 - 2.09));
                    bones[neck].rotation.set(-1.72 * graze + .048 * sin(u * 2.19), .13 * sin(u) + alert * clamp(Math.atan2(X - x, s - S) - angle, -.51, .51), .054 * cos(u));
                    bones[head].rotation.set(.371 * graze - .079 + .073 * sin(u * 1.74), .141 * cos(u * .71), .082 * sin(2 * u));
                    bones[tail].rotation.y = sin(u * 11) * max(0, sin(u)) ** 9 * .62;
                    for (let j = 0; j < ears.length; j++)
                        bones[ears[j]].rotation.x = .41 * sin(u * 13 + j) * max(0, cos(u * .9 + j)) ** 9 - alert * .208;
                    for (let { leg, x: a, z: b } of legs) {
                        const dx = (a * cos(angle) + b * sin(angle)) * scale, dz = (b * cos(angle) - a * sin(angle)) * scale;
                        const y = elevation(X + dx, S - dz);
                        bones[leg].scale.y = clamp(1 + (h - y) / scale, .67, 1.31);
                    }
                }
            }
            // Search for a deep, unobstructed cove once per basin, then swim a loop there.
            let last = null, cove;
            function glide(x, s, t) {
                const i = channel(s), tile = floor((s + 17) / 508), id = tile * 5 + i;
                if (id !== last) {
                    last = id;
                    const [X, S, rx, rz] = basins[i], z = S + 508 * tile, h = waterline(z);
                    let best = -100;
                    cove = null;
                    for (let a = X - rx; a <= X + rx; a += 2)
                        for (let b = z - rz; b <= z + rz; b += 2) {
                            const depth = shore(a, b), score = min(depth, 7) - .11 * abs(a - path(b)) - .026 * abs(b - z);
                            if (depth > 3 && score > best) {
                                best = score;
                                cove = [a, b, h, min(4, depth * .46)];
                            }
                        }
                    if (id === 0)
                        cove = [-7.19, 17.2, h, 3.59];
                }
                for (let k = 0; k < swans.length; k++) {
                    const o = swans[k], ring = lakes.ripples[k];
                    if (!cove) {
                        o.visible = false;
                        ring.set(90000, 90000);
                        continue;
                    }
                    const [cx, z, h, a] = cove, phi = t * .224 + id * .5 + k * .415 + 1.13;
                    const r = a * (1 - .105 * (k % 2)), X = cx + r * cos(phi), S = z + r * .82 * sin(phi);
                    const opacity = (1 - smooth(24, 34, abs(s - z))) * smooth(.24, .79, shore(X, S));
                    o.visible = opacity > .02;
                    o.scale.setScalar((k < 2 ? 1.41 : .87) * opacity);
                    o.position.set(X, h + .016 * sin(t * 2 + k) + .009, -S);
                    o.rotation.set(.037 * sin(t * 2.07 + i) + .013, Math.atan2(sin(phi), .82 * cos(phi)), .043 * cos(t * 1.51 + k), 'YXZ');
                    if (o.visible)
                        ring.set(X, -S);
                    else
                        ring.set(90000, 90000);
                }
            }
            const wings = new Batch();
            wings.ball(0x39191d, .033, 0, -.006, .034, .0037, .036, 10, [0, .37, 0]);
            wings.ball(0x4e2526, .024, 0, .029, .026, .003, .022, 9);
            wings.ball(0xff9229, .031, .0019, -.006, .03, .003, .032, 9, [0, .37, 0]);
            wings.ball(0xffc659, .024, .002, .028, .022, .0026, .019, 9);
            for (let j = 0; j < 5; j++)
                wings.ball(0xffedd6, .059 - .004 * j, .0022, -.02 + .011 * j, .003, .0018, .003, 6);
            wings.ball(0x271519, 0, 0, .003, .004, .004, .036, 6);
            const wingGeo = wings.done(new T.Group()).geometry;
            const monarchs = new T.InstancedMesh(wingGeo, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), 96);
            monarchs.frustumCulled = false;
            world.add(monarchs);
            const dummy = new T.Object3D(), up = V(0, 1, 0), rotation = new T.Quaternion();
            function flutter(x, s, t) {
                const begin = floor(s / 2.4) - 21;
                let index = 0;
                for (let i = begin; i < begin + 48; i++) {
                    const a = i * 4.146 + t * (.91 + .26 * sin(i)), b = t * 1.07 + i * 36;
                    const S = i * 2.4 + cos(a) * 1.46, X = path(S) + (i % 2 ? 1 : -1) * (2.4 + sin(i * 9.14) + sin(a) * 1.61);
                    const distance = Math.hypot(X - x, S - s);
                    if (distance > 32)
                        continue;
                    const f = smooth(1, 2.2, distance) * (1 - smooth(19, 31, distance)) * (.97 + .38 * sin(i));
                    const y = max(elevation(X, S), shore(X, S) > 0 ? waterline(S) : -80) + 1.32 + .376 * sin(b) + .09 * cos(b * 4.6);
                    dummy.position.set(X, y, -S);
                    rotation.setFromAxisAngle(up, -a - 1.57);
                    for (let j of [-1, 1]) {
                        dummy.rotation.set(.127 * sin(a), j > 0 ? 0 : PI, .44 + .81 * sin(t * 39.5 + i * 7), 'YXZ');
                        dummy.quaternion.premultiply(rotation);
                        dummy.scale.setScalar(f);
                        dummy.updateMatrix();
                        monarchs.setMatrixAt(index++, dummy.matrix);
                    }
                }
                monarchs.count = index;
                monarchs.instanceMatrix.needsUpdate = true;
            }
            return (x, s, t) => { soar(t, x, s); herd(x, s, t); glide(x, s, t); flutter(x, s, t); };
        })();
        const screen = $('scene'), style = document.body.classList;
        let renderer;
        try {
            renderer = new T.WebGLRenderer({ canvas: screen, antialias: true, powerPreference: 'high-performance', alpha: false });
        }
        catch (e) {
            $('loading').textContent = 'Sunwind needs WebGL 2. Enable graphics acceleration in your browser and reload.';
            throw e;
        }
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = T.PCFSoftShadowMap;
        renderer.setClearColor(0x78bcdc);
        let preset = matchMedia('(pointer: fine)').matches ? 1 : 0, density = 1, quality = 1, frame = 0, elapsed = 0, previous = 0, accumulator = 0, paused = false, mode = 0, drag = null, orbit = 0, pitch = 0, zoom = 1, camYaw = r.yaw, grade = 0, height = 0, lastDrag = -100, pose = 0, exposure = 0, tab = 'menu', finished = false;
        const film = pipeline(renderer);
        if (preset === 0)
            film.sampleMode(0);
        let focusRange = 5, cinematic = false, take = 0;
        let width = 0, heightPx = 0;
        function resize() {
            width = innerWidth;
            heightPx = innerHeight;
            camera.aspect = width / heightPx;
            density = min(window.devicePixelRatio || 1, 2, Math.sqrt([3720000, 8420000, 1460000][preset] / (width * heightPx)));
            renderer.setPixelRatio(density * quality);
            renderer.setSize(width, heightPx, false);
            film.size();
            camera.updateProjectionMatrix();
        }
        $('setting').textContent = ['Auto', 'Ultra', 'Light'][preset];
        resize();
        addEventListener('resize', () => { resize(); if (paused)
            film.develop(focusRange, 0); });
        function fidelity() {
            preset = (preset + 1) % 3;
            $('setting').textContent = ['Auto', 'Ultra', 'Light'][preset];
            film.sampleMode(preset);
            quality = 1;
            resize();
            if (paused)
                film.develop(focusRange, cinematic ? 1 : mode === 3 ? 1.38 : 0);
            else
                notify(['Adaptive resolution', 'Ultra resolution', 'Light rendering'][preset]);
        }
        $('fidelity').onclick = fidelity;
        function clean(value = true) {
            style.toggle('clean', value);
            if (value)
                style.remove('show-touch');
            $('hudBtn').textContent = value ? 'Show display' : 'Hide display';
        }
        let oldHUD = false, hadCruise = false;
        function director(next = !cinematic) {
            if (next === cinematic)
                return;
            cinematic = next;
            if (cinematic) {
                take = clock.value;
                oldHUD = style.contains('clean');
                hadCruise = r.cruise;
                if (!r.cruise)
                    cruise();
                keys.clear();
                clean(true);
            }
            else {
                if (!hadCruise && r.cruise)
                    cruise();
                clean(oldHUD);
                camYaw = r.yaw;
            }
            $('directBtn').textContent = next ? 'End cinema' : 'Cinema ride';
            style.toggle('directing', cinematic);
            lastDrag = clock.value;
        }
        $('directBtn').onclick = () => { director(); togglePause(false); };
        function togglePause(next = !paused, pane = 'menu') {
            paused = next;
            tab = pane;
            keys.clear();
            drag = null;
            $('overlay').hidden = !paused;
            style.toggle('waiting', paused);
            $('overlay').classList.toggle('map-view', pane === 'map');
            $('atlas').hidden = pane !== 'map';
            $('dialogTitle').textContent = pane === 'map' ? 'Trail map' : 'Ride paused';
            $('summary').textContent = (r.meters / 1000).toFixed(2) + ' km ridden  ·  ' + r.chimes + ' sunflower' + (r.chimes === 1 ? '' : 's') + ' collected';
            if (paused) {
                if (pane === 'map')
                    map(true);
                $('resume').focus({ preventScroll: true });
            }
            else {
                screen.focus({ preventScroll: true });
                previous = performance.now();
            }
            sound(paused);
            score(cinematic && !paused);
        }
        // Exact critically damped spring for pointer packets arriving between frames.
        const simulation = r;
        function axis(value = 0) {
            let x = value, v = 0;
            return {
                reset(n = 0) { x = n; v = 0; },
                follow(target, dt, w, angle = false) {
                    const d = angle ? wrap(x - target) : x - target, k = v + w * d, e = Math.exp(-w * dt);
                    v = (v - w * k * dt) * e;
                    x = target + (d + k * dt) * e;
                    return x;
                }
            };
        }
        const az = axis(), el = axis(), lens = axis(1), lift = axis();
        function settle() { az.reset(); el.reset(); lens.reset(1); lift.reset(); }
        function resetView() {
            settle();
            accumulator = 0;
            drive(.0001);
            snapshot();
            orbit = pitch = pose = mode = 0;
            zoom = 1;
            camYaw = r.yaw;
            grade = 0;
            lastDrag = -100;
            height = elevation(r.x, r.s);
        }
        function restorePath() { director(false); returnToPath(); resetView(); togglePause(false); notify('Back on the trail'); }
        $('pauseBtn').onclick = () => togglePause(true);
        $('resume').onclick = () => togglePause(false);
        $('mapBtn').onclick = () => togglePause(true, 'map');
        $('backBtn').onclick = restorePath;
        $('startBtn').onclick = () => { director(false); restart(); showHints(); resetView(); resetCharms(); clean(false); togglePause(false); };
        $('hudBtn').onclick = () => { director(false); clean(!style.contains('clean')); togglePause(false); };
        $('restore').onclick = () => { director(false); clean(false); };
        $('fullBtn').onclick = async () => {
            try {
                if (document.fullscreenElement)
                    await document.exitFullscreen();
                else
                    await document.documentElement.requestFullscreen();
                togglePause(false);
            }
            catch {
                $('fullBtn').textContent = 'Unavailable';
            }
        };
        document.addEventListener('fullscreenchange', () => $('fullBtn').textContent = document.fullscreenElement ? 'Windowed' : 'Fullscreen');
        function cameraMode() { director(false); settle(); mode = (mode + 1) % 4; orbit = pitch = 0; zoom = 1; notify(['Chase camera', 'Wide camera', 'Side camera', 'Mira · portrait'][mode]); }
        $('cameraBtn').onclick = cameraMode;
        function toggleAudio() {
            let on = audio();
            $('soundBtn').querySelector('use').setAttribute('href', on ? '#sound' : '#mute');
            $('soundBtn').setAttribute('aria-label', on ? 'Mute sound' : 'Enable sound');
            if (on)
                bell();
        }
        $('soundBtn').onclick = toggleAudio;
        $('auto').onclick = $('touchCruise').onclick = () => { cruise(); hud(clock.value + .11); };
        function ring() { if (isMuted())
            toggleAudio();
        else
            bell(); }
        const buttons = { KeyW: 'go', ArrowUp: 'go', KeyS: 'back', ArrowDown: 'back', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right' };
        window.addEventListener('keydown', e => {
            if (e.altKey || e.ctrlKey || e.metaKey)
                return;
            if (e.code === 'Escape' || e.code === 'KeyP') {
                e.preventDefault();
                if (!e.repeat)
                    togglePause();
                return;
            }
            if (e.code === 'Tab' && (!paused || tab === 'map')) {
                e.preventDefault();
                if (!e.repeat)
                    togglePause(!paused, 'map');
                return;
            }
            if (paused)
                return;
            if (buttons[e.code]) {
                director(false);
                e.preventDefault();
                keys.add(buttons[e.code]);
                return;
            }
            if (e.repeat)
                return;
            switch (e.code) {
                case 'Space':
                    e.preventDefault();
                    if (cinematic) {
                        director(false);
                        if (r.cruise)
                            cruise();
                    }
                    else
                        cruise();
                    break;
                case 'KeyV':
                    director();
                    break;
                case 'KeyQ':
                    fidelity();
                    break;
                case 'KeyC':
                    cameraMode();
                    break;
                case 'KeyH':
                    if (cinematic) {
                        director(false);
                        clean(false);
                        break;
                    }
                    clean(!style.contains('clean'));
                    break;
                case 'KeyB':
                    ring();
                    break;
                case 'KeyR':
                    restorePath();
                    break;
                case 'KeyM':
                    toggleAudio();
                    break;
                case 'KeyF':
                    $('fullBtn').click();
                    break;
            }
        });
        window.addEventListener('keyup', e => keys.delete(buttons[e.code]));
        window.addEventListener('blur', () => { keys.clear(); drag = null; });
        document.addEventListener('visibilitychange', () => { if (document.hidden && finished && !paused && r.v > .2)
            togglePause(true); });
        for (let b of document.querySelectorAll('[data-drive]')) {
            b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); keys.add(b.dataset.drive); b.classList.add('down'); };
            b.onpointerup = b.onlostpointercapture = b.onpointercancel = () => { keys.delete(b.dataset.drive); b.classList.remove('down'); };
        }
        // Mouse drag is independent on each axis. Preserve the touch gesture and scroll wheel.
        const reversed = {};
        for (const axis of ['X', 'Y']) {
            const button = $('mouse' + axis), storageKey = axis === 'X' ? 'sunwind.horizon.mouseX' : 'sunwind.horizon.mouseY.v2';
            reversed[axis] = axis === 'X';
            try {
                const saved = localStorage.getItem(storageKey);
                if (saved !== null)
                    reversed[axis] = saved === '1';
            }
            catch { }
            const reflect = () => button.setAttribute('aria-pressed', String(reversed[axis]));
            button.onclick = () => {
                reversed[axis] = !reversed[axis];
                reflect();
                try {
                    localStorage.setItem(storageKey, reversed[axis] ? '1' : '0');
                }
                catch { }
            };
            reflect();
        }
        screen.oncontextmenu = e => e.preventDefault();
        screen.onpointerdown = e => {
            if (paused || drag)
                return;
            if (cinematic) {
                director(false);
                clean(false);
                return;
            }
            screen.setPointerCapture(e.pointerId);
            const mouse = e.pointerType === 'mouse';
            drag = { x: e.clientX, y: e.clientY, a: orbit, b: pitch, id: e.pointerId, dx: mouse && reversed.X ? 1 : -1, dy: mouse && reversed.Y ? -1 : 1 };
            lastDrag = clock.value;
            if (e.pointerType === 'touch' && style.contains('clean'))
                style.toggle('show-touch');
        };
        screen.onpointermove = e => {
            if (drag && drag.id === e.pointerId) {
                orbit = wrap(drag.a + drag.dx * (e.clientX - drag.x) * .007);
                pitch = clamp(drag.b + drag.dy * (e.clientY - drag.y) * .006, -.22, .91);
                lastDrag = clock.value;
            }
        };
        screen.onpointerup = screen.onpointercancel = screen.onlostpointercapture = e => { if (drag?.id === e.pointerId) {
            drag = null;
            lastDrag = clock.value;
        } };
        screen.ondblclick = () => { orbit = pitch = 0; zoom = 1; };
        screen.onwheel = e => { e.preventDefault(); zoom = clamp(zoom * Math.exp(e.deltaY * .00081), .67, 1.88); };
        // Six moving shots. The camera is independent from the path follower.
        function track(t, portrait, r) {
            let u = (t - take) % 43, angle, d, y, aim, fov, side = 0, bank = 0;
            if (u < 9) {
                let q = u / 9;
                angle = -.228 + .45 * q;
                d = 5.38 - 1.01 * q;
                y = 2.07 - .64 * q;
                aim = 2.112 - .55 * q;
                fov = 58 - 6.7 * q;
            }
            else if (u < 16) {
                let q = (u - 9) / 7;
                angle = 1.088 + .93 * q;
                d = 2.846 + .062 * cos(q * PI);
                y = 1.15 + .43 * q;
                aim = .971 + .081 * q;
                fov = 50.1;
                side = .037;
            }
            else if (u < 25) {
                let q = (u - 16) / 9;
                angle = .73 - .98 * q;
                d = 8.15 + 2.64 * q;
                y = 4.26 + 4.57 * q;
                aim = 1.83 + 1.46 * q;
                fov = 48.2;
                bank = -.025;
            }
            else if (u < 32) {
                let q = (u - 25) / 7;
                angle = PI + .483 - .72 * q;
                d = 4.05 - .617 * q;
                y = 1.197 + .354 * q;
                aim = 1.017;
                fov = 43.8;
            }
            else {
                let q = (u - 32) / 11;
                angle = -.49 + .622 * q;
                d = 3.94 + 3.17 * q;
                y = 1.27 + 1.73 * q;
                aim = 1.42 + .784 * q;
                fov = 49.1 + 4.84 * q;
            }
            if (u >= 29 && u < 32) {
                let q = (u - 29) / 3;
                angle = PI + .32 + .61 * q;
                d = 1.37 + .64 * q;
                y = 1.558 + .059 * sin(PI * q);
                aim = 1.52 - .169 * q;
                fov = 32. + 6.5 * q;
                side = .094;
            }
            if (portrait) {
                fov += 14;
                side = 0;
            }
            let theta = (u >= 29 && u < 32 ? r.yaw : camYaw) + angle;
            let x = r.x - d * sin(theta), z = -r.s + d * cos(theta);
            const rail = height + y - d * cos(angle) * grade * (u >= 29 && u < 32 ? .24 : .72);
            camera.position.set(x, max(elevation(x, -z) + .68, rail), z);
            camera.lookAt(r.x + sin(r.yaw) * side, height + aim, -r.s - cos(r.yaw) * side);
            camera.rotateZ(.024 * r.lean + bank);
            camera.fov = fov;
            camera.updateProjectionMatrix();
            focusRange = camera.position.distanceTo(V(r.x, height + (u >= 29 && u < 32 ? 1.53 : 1.1), -r.s));
        }
        function view(dt, t, r = simulation) {
            const sp = sat(abs(r.v) / 10);
            let portrait = camera.aspect < .9;
            camYaw = wrap(camYaw + wrap(r.yaw - camYaw) * (1 - Math.exp(-4.95 * dt)));
            grade = damping(grade, r.grade, 3.15, dt);
            height = r.y;
            if (cinematic) {
                track(t, portrait, r);
                return;
            }
            if (mode !== 3 && !drag && t - lastDrag > 1.67 && abs(r.v) > .15) {
                const gain = clamp((t - lastDrag - 1.67) * 2.4, 0, 1);
                orbit = damping(orbit, 0, 3.2 * gain, dt);
                pitch = damping(pitch, 0, 3.5 * gain, dt);
            }
            const turn = az.follow(orbit, dt, 59, true), tilt = el.follow(pitch, dt, 59), magnification = lens.follow(zoom, dt, 34);
            if (mode === 3) {
                const theta = r.yaw + PI + .554 + turn;
                const length = (portrait ? 1.59 : 1.33) * magnification, eye = 1.495 + .057 * sin(t * .62);
                let cx = r.x + .065 * sin(r.yaw), cz = -r.s - .065 * cos(r.yaw);
                const y = height + eye + length * (tilt + .031 + .6 * grade);
                camera.position.set(cx - length * sin(theta), y, cz + length * cos(theta));
                camera.lookAt(cx, height + 1.49 + .012 * sin(t * .57), cz);
                camera.rotateZ(.06 * r.lean);
                camera.fov = portrait ? 42 : 33.5;
                camera.updateProjectionMatrix();
                focusRange = length - .021;
                return;
            }
            pose = damping(pose, [0, 1, 2][mode], 5.5, dt);
            let wide = max(0, 1 - abs(1 - pose)), side = max(0, pose - 1);
            let bias = (portrait ? .145 : .26) - .144 * sp - .042 * wide;
            let theta = camYaw - bias + turn - side * 1.512;
            let dist = (4.65 + 2.27 * wide - 1.19 * side + .25 * sp) * magnification;
            let uphill = grade * .36;
            let alt = .214 + tilt - uphill + .091 * wide;
            let d = dist * cos(alt);
            let x = r.x - d * sin(theta), z = -r.s + d * cos(theta);
            const base = height + 1.06 + dist * sin(alt), floorY = elevation(x, -z);
            const offset = lift.follow(max(0, floorY + .49 - base), dt, 20);
            const y = max(floorY + .17, base + offset);
            camera.position.set(x, y, z);
            focusRange = dist;
            let aim = (portrait ? 1.85 : 1.886) + .29 * wide - .635 * side - .08 * sp;
            camera.lookAt(r.x, height + aim, -r.s);
            camera.rotateZ(.013 * r.lean);
            camera.fov = 58.6 + sp * 3.2 + (portrait ? 8 : 0) + wide * 2 - side * 11;
            camera.updateProjectionMatrix();
        }
        function draw(dt, r = simulation) {
            const t = clock.value;
            focus.value.set(r.x, r.y, -r.s);
            view(dt, t, r);
            land(r.x, r.y, r.s, r.yaw);
            valley(r.x, r.s, t);
            citadel(r.x, r.s, t);
            flora(r.x, r.s);
            bike.position.set(r.x, r.y, -r.s);
            bike.rotation.set(r.grade, -r.yaw, r.lean, 'YXZ');
            animateRider(t, r.v, r.odo, r.phase, r.steer, r.lean);
            wind(t, () => { bell(true); notify('Sunflower ' + simulation.chimes + '  ·  Tailwind!'); }, r);
            sound(false);
            score(cinematic);
            bestiary(r.x, r.s, t);
            lakes.render(renderer, r.x, r.s, preset);
            hud(t);
            film.develop(focusRange, cinematic ? (focusRange < 2.24 ? 1.57 : focusRange < 4.1 ? .75 : .24) : mode === 3 ? 1.62 : 0);
        }
        function loop(now) {
            requestAnimationFrame(loop);
            if (paused)
                return;
            let real = (now - previous) * .001;
            previous = now;
            let dt = clamp(real, 0, .12);
            clock.value += dt;
            accumulator += dt;
            while (accumulator >= .01) {
                snapshot();
                drive(.01, repel);
                accumulator -= .01;
            }
            draw(dt, sample(accumulator * 100));
            if (!finished) {
                finished = true;
                style.add('active');
                setTimeout(() => $('intro').hidden = true, 650);
            }
            frame++;
            elapsed += real;
            if (elapsed > 3) {
                let fps = frame / elapsed, change = fps < 30 ? -.125 : fps > 56 ? .0625 : 0;
                if (!preset && now > 5000 && change && frame > 6) {
                    let q = clamp(quality + change, .6875, 1);
                    if (q !== quality) {
                        quality = q;
                        resize();
                    }
                }
                frame = elapsed = 0;
            }
        }
        drive(0.0001);
        snapshot();
        grade = 0;
        Promise.all(sceneryLoads).then(() => {
            previous = performance.now();
            requestAnimationFrame(loop);
        }).catch(e => {
            console.error(e);
            $('loading').textContent = 'The landscape could not load. Reload the file in Chrome or Edge.';
        });
        return {};
    })();
    return __game;
}

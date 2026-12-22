import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// 1 birlik = 10 sm. Stol usti y = 0.
const SCREEN = { w: 3.5, h: 2.66, y: 3.62, z: 0.28 };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

function seeded(seed) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const woodTexture = () => canvasTexture(1024, 512, (g, w, h) => {
  const r = seeded(11);
  g.fillStyle = '#d9cbb8'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 520; i++) {
    const y = r() * h, a = r() * 0.11;
    g.strokeStyle = r() > 0.45 ? `rgba(120,95,70,${a})` : `rgba(255,250,240,${a * 1.6})`;
    g.lineWidth = 0.5 + r() * 2.4;
    const x = r() * w - 200;
    g.beginPath(); g.moveTo(x, y);
    g.bezierCurveTo(x + 200, y + r() * 8 - 4, x + 400, y + r() * 8 - 4, x + 300 + r() * 700, y);
    g.stroke();
  }
});

// Vertikal lenta (belbog' va medal tasmasi uchun): xz tekisligidagi yo'l bo'ylab balandlik beriladi
function strip(points, thickness, height) {
  const left = [], right = [];
  points.forEach((p, i) => {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)];
    const d = new THREE.Vector2(b.x - a.x, b.y - a.y).normalize();
    left.push(new THREE.Vector2(p.x - d.y * thickness / 2, p.y + d.x * thickness / 2));
    right.push(new THREE.Vector2(p.x + d.y * thickness / 2, p.y - d.x * thickness / 2));
  });
  const geo = new THREE.ExtrudeGeometry(new THREE.Shape([...left, ...right.reverse()]), { depth: height, bevelEnabled: false, curveSegments: 1 });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

export function createScene(host, { photos, reduced, onPick, onHover }) {
  const phone = Math.min(innerWidth, innerHeight) < 600;
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.92;
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#2a6fbe');
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.42;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);

  const sun = new THREE.DirectionalLight('#fff3df', 3.1);
  sun.position.set(-9, 15, 13);
  sun.target.position.set(0, 0, -1);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(phone ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 13, bottom: -13, near: 1, far: 50 });
  sun.shadow.radius = 5; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);
  const fill = new THREE.PointLight('#9fd0ff', 26, 24, 1.6);
  fill.position.set(8, 7, 5);
  scene.add(fill);

  const mat = (color, roughness = 0.6, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
  const M = {
    plastic: mat('#dcd9cf', 0.55), plasticDark: mat('#bdbab0', 0.6), dark: mat('#20242c', 0.5),
    navy: mat('#121a33', 0.38, { metalness: 0.35 }), metal: mat('#9aa3ad', 0.35, { metalness: 0.8 }),
    red: mat('#b8141f', 0.85), gold: mat('#e2a92e', 0.28, { metalness: 0.95 }), white: mat('#f3f3ef', 0.7),
    wood: mat('#ffffff', 0.62, { map: woodTexture() }), pipe: mat('#a81a22', 0.35),
  };
  const add = (geo, material, x = 0, y = 0, z = 0, parent = scene) => {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z); m.castShadow = m.receiveShadow = true;
    parent.add(m); return m;
  };
  const rbox = (w, h, d, r = 0.1, s = 4) => new RoundedBoxGeometry(w, h, d, s, r);
  const picks = [];
  const pickable = (obj, name) => { obj.userData.pick = name; picks.push(obj); return obj; };

  // --- Xona: egasining ish xonasidagi ikki xil ko'k devor va qizil quvur
  const wallZ = -4.6;
  add(new THREE.PlaneGeometry(90, 30), mat('#1b62bd', 0.9), 0, 16.6, wallZ);
  add(new THREE.PlaneGeometry(90, 14), mat('#5fa3d3', 0.85), 0, -5.4, wallZ + 0.01);
  const floor = add(new THREE.PlaneGeometry(90, 60), mat('#8d9aa6', 0.8), 0, -7.5, 20);
  floor.rotation.x = -Math.PI / 2;
  add(new THREE.CylinderGeometry(0.32, 0.32, 40, 24), M.pipe, -11.6, 8, wallZ + 0.55);
  for (const y of [-4, 3.4, 11]) add(new THREE.CylinderGeometry(0.42, 0.42, 0.5, 24), M.pipe, -11.6, y, wallZ + 0.55);

  // --- Stol
  add(rbox(18.5, 0.4, 8.4, 0.06), M.wood, 0, -0.2, -0.1);
  for (const x of [-8.7, 8.7]) for (const z of [-3.8, 3.6]) add(new THREE.BoxGeometry(0.4, 7.1, 0.4), M.dark, x, -3.95, z);
  add(new THREE.BoxGeometry(17, 2.6, 0.12), M.dark, 0, -1.8, -3.6);

  // --- Kompyuter
  const pc = new THREE.Group(); scene.add(pc); pickable(pc, 'computer');
  add(rbox(5.3, 1.15, 4.4, 0.12), M.plastic, 0, 0.62, -1.5, pc);
  add(rbox(1.7, 0.36, 0.06, 0.03), M.plasticDark, 1.55, 0.82, 0.7, pc);
  add(new THREE.BoxGeometry(1.4, 0.05, 0.05), M.dark, 1.55, 0.84, 0.72, pc);
  for (let i = 0; i < 9; i++) add(new THREE.BoxGeometry(0.06, 0.5, 0.04), M.plasticDark, -0.9 + i * 0.16, 0.6, 0.7, pc);
  const power = add(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 24), M.plasticDark, -2.15, 0.62, 0.72, pc); power.rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(1.15, 1.45, 0.5, 40), M.plasticDark, 0, 1.4, -1.5, pc);

  const bezel = new THREE.Shape();
  const rr = (p, w, h, r, cy = 0) => {
    const x = -w / 2, y = cy - h / 2;
    p.moveTo(x + r, y); p.lineTo(x + w - r, y); p.quadraticCurveTo(x + w, y, x + w, y + r);
    p.lineTo(x + w, y + h - r); p.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    p.lineTo(x + r, y + h); p.quadraticCurveTo(x, y + h, x, y + h - r);
    p.lineTo(x, y + r); p.quadraticCurveTo(x, y, x + r, y);
  };
  rr(bezel, 4.35, 3.95, 0.16, -0.2);
  const hole = new THREE.Path(); rr(hole, SCREEN.w + 0.1, SCREEN.h + 0.1, 0.1); bezel.holes.push(hole);
  add(new THREE.ExtrudeGeometry(bezel, { depth: 0.55, bevelSize: 0.07, bevelThickness: 0.09, bevelSegments: 4, curveSegments: 10 }), M.plastic, 0, SCREEN.y, SCREEN.z - 0.4, pc);
  const back = rbox(4.3, 3.8, 3.2, 0.15, 5);
  const bp = back.attributes.position;
  for (let i = 0; i < bp.count; i++) if (bp.getZ(i) < 0) { bp.setX(i, bp.getX(i) * 0.72); bp.setY(i, bp.getY(i) * 0.74); }
  back.computeVertexNormals();
  add(back, M.plastic, 0, SCREEN.y - 0.2, SCREEN.z - 2, pc);
  const led = add(new THREE.CircleGeometry(0.045, 16), new THREE.MeshBasicMaterial({ color: '#7dff9b' }), 1.85, SCREEN.y - 1.79, SCREEN.z + 0.245, pc);
  led.castShadow = false;
  // Monitor pastidagi kichik belbog' belgisi
  add(rbox(0.7, 0.09, 0.03, 0.01), M.red, -1.55, SCREEN.y - 1.79, SCREEN.z + 0.25, pc);

  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 1400; screenCanvas.height = 1064;
  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace; screenTex.anisotropy = 8;
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN.w, SCREEN.h), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }));
  glass.position.set(0, SCREEN.y, SCREEN.z); pc.add(glass);
  add(new THREE.PlaneGeometry(SCREEN.w + 0.2, SCREEN.h + 0.2), M.dark, 0, SCREEN.y, SCREEN.z - 0.02, pc);

  // --- Klaviatura
  const kb = new THREE.Group(); kb.position.set(-0.2, 0.16, 2.35); kb.rotation.x = 0.05; scene.add(kb); pickable(kb, 'computer');
  add(rbox(5, 0.22, 1.75, 0.07), M.plastic, 0, 0, 0, kb);
  const keys = [];
  const rows = [Array(15).fill(1), [1.5, ...Array(12).fill(1), 1.5], [1.8, ...Array(11).fill(1), 2.2], [2.3, ...Array(10).fill(1), 2.7], [1.4, 1.2, 1.4, 6.6, 1.4, 1.4, 1.6]];
  rows.forEach((row, ri) => { let x = 0; for (const w of row) { keys.push([-2.36 + (x + w / 2) * 0.24, -0.58 + ri * 0.27, w * 0.24 - 0.03, 0.235, ri]); x += w; } });
  for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) keys.push([1.5 + c * 0.25, -0.58 + r * 0.27, 0.22, 0.235, 9]);
  const inst = new THREE.InstancedMesh(rbox(1, 1, 1, 0.12, 2), new THREE.MeshStandardMaterial({ roughness: 0.6 }), keys.length);
  const mm = new THREE.Matrix4();
  keys.forEach(([x, z, w, d], i) => {
    mm.compose(V(x, 0.16, z), new THREE.Quaternion(), V(w, 0.13, d));
    inst.setMatrixAt(i, mm);
    inst.setColorAt(i, new THREE.Color(i === 0 ? '#c4202f' : w > 0.24 ? '#c6c3b9' : '#f2f0e8'));
  });
  inst.castShadow = inst.receiveShadow = true; kb.add(inst);

  // --- Sichqoncha va simlar
  const mouse = new THREE.Group(); mouse.position.set(3.35, 0, 2.35); mouse.rotation.y = -0.12; scene.add(mouse);
  const body = add(new THREE.SphereGeometry(0.5, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2), M.plastic, 0, 0.01, 0, mouse); body.scale.set(0.8, 0.62, 1.2);
  const cable = (pts, r = 0.045) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, r, 8), M.dark);
  cable([V(3.42, 0.12, 1.8), V(3.5, 0.05, 1.1), V(3.1, 0.05, 0.1), V(3.3, 0.05, -1.5), V(2.4, 0.3, -3.4)]);
  cable([V(-1.6, 0.16, 1.5), V(-2.2, 0.05, 1.25), V(-3, 0.05, 0.2), V(-2.9, 0.05, -2), V(-2, 0.3, -3.5)]);

  // --- Yopiq noutbuk (rasmdagi kabi stolda yotadi)
  const lap = new THREE.Group(); lap.position.set(-6.1, 0, 1.4); lap.rotation.y = 0.28; scene.add(lap);
  add(rbox(3.6, 0.13, 2.5, 0.05), M.navy, 0, 0.09, 0, lap);
  add(rbox(3.6, 0.09, 2.5, 0.04), M.navy, 0, 0.21, 0, lap);

  // --- Qizil belbog': o'ralgan va uchi stolda yotadi
  const belt = new THREE.Group(); belt.position.set(5.7, 0.01, 1.2); scene.add(belt); pickable(belt, 'karate');
  const path = [];
  const turns = 5.2;
  for (let i = 0; i <= 260; i++) { const a = (i / 260) * turns * Math.PI * 2, r = 0.16 + a * 0.027; path.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r)); }
  const end = path.at(-1), before = path.at(-2), dir = end.clone().sub(before).normalize();
  for (let i = 1; i <= 40; i++) { const s = i * 0.055; path.push(new THREE.Vector2(end.x + dir.x * s + Math.sin(s * 2) * 0.12, end.y + dir.y * s)); }
  const coil = add(strip(path, 0.1, 0.62), M.red, 0, 0, 0, belt); coil.rotation.y = 2.2;
  const tail = add(rbox(0.6, 0.07, 3.1, 0.03), M.red, 1.35, 0.04, 0.7, belt); tail.rotation.y = 0.5;

  // --- Krujka
  const mug = new THREE.Group(); mug.position.set(-3.75, 0, 2.6); scene.add(mug);
  add(new THREE.LatheGeometry([[0, 0], [0.42, 0], [0.46, 0.05], [0.46, 0.98], [0.43, 1], [0.4, 0.96], [0.4, 0.1], [0, 0.1]].map(([x, y]) => new THREE.Vector2(x, y)), 48), mat('#f3f3ef', 0.35, { side: THREE.DoubleSide }), 0, 0, 0, mug);
  const tea = add(new THREE.CircleGeometry(0.4, 32), mat('#7a3512', 0.15), 0, 0.82, 0, mug); tea.rotation.x = -Math.PI / 2;
  const handle = add(new THREE.TorusGeometry(0.27, 0.06, 12, 32, Math.PI), M.white, -0.44, 0.5, 0, mug); handle.rotation.z = Math.PI / 2;

  // --- Devordagi rasmlar va medal
  const loader = new THREE.TextureLoader();
  const frame = (url, w, h, focusY, name) => {
    const g = new THREE.Group();
    add(rbox(w + 0.36, h + 0.36, 0.16, 0.04), M.white, 0, 0, 0, g);
    const pic = new THREE.MeshStandardMaterial({ color: '#dfe6ee', roughness: 0.5 });
    add(new THREE.PlaneGeometry(w, h), pic, 0, 0, 0.09, g).castShadow = false;
    loader.load(url, (t) => {
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      const ia = t.image.width / t.image.height, fa = w / h;
      if (ia > fa) { t.repeat.set(fa / ia, 1); t.offset.set((1 - fa / ia) / 2, 0); }
      else { t.repeat.set(1, ia / fa); t.offset.set(0, (1 - ia / fa) * focusY); }
      pic.map = t; pic.color.set('#ffffff'); pic.needsUpdate = true; dirty = true;
    });
    scene.add(g); return pickable(g, name);
  };
  const frames = [frame(photos.gi, 1.7, 2.4, 0.95, 'childhood'), frame(photos.podium, 1.7, 2.4, 0.95, 'childhood'), frame(photos.work, 2.9, 2.25, 0.5, 'now')];

  const medal = new THREE.Group(); scene.add(medal); pickable(medal, 'karate');
  ['#2a9d4a', '#f0c419', '#d9262e', '#2b57b8'].forEach((c, i) => {
    for (const s of [-1, 1]) {
      const m = add(new THREE.BoxGeometry(0.07, 1.75, 0.02), mat(c, 0.75), s * (0.26 + 0) + (i - 1.5) * 0.07, 0.86, s * 0.012, medal);
      m.geometry.translate(0, 0, 0); m.position.x = s * 0.27 + (i - 1.5) * 0.07; m.rotation.z = -s * 0.3;
    }
  });
  const nail = add(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 16), M.metal, 0, 1.68, 0, medal); nail.rotation.x = Math.PI / 2; nail.scale.set(11, 1, 1);
  const disc = add(new THREE.CylinderGeometry(0.48, 0.48, 0.09, 48), M.gold, 0, -0.35, 0.05, medal); disc.rotation.x = Math.PI / 2;
  add(new THREE.TorusGeometry(0.41, 0.035, 10, 48), M.gold, 0, -0.35, 0.1, medal);
  const one = new THREE.Shape([[-0.13, -0.24], [0.15, -0.24], [0.15, -0.15], [0.06, -0.15], [0.06, 0.25], [-0.03, 0.25], [-0.14, 0.14], [-0.09, 0.08], [-0.04, 0.12], [-0.04, -0.15], [-0.13, -0.15]].map(([x, y]) => new THREE.Vector2(x, y)));
  add(new THREE.ExtrudeGeometry(one, { depth: 0.04, bevelEnabled: false }), M.gold, 0, -0.35, 0.08, medal);

  // --- Kamera
  let portrait = false, view = 'far', flight = null, running = true, dirty = true;
  const pointer = new THREE.Vector2(), drift = new THREE.Vector2();
  const pos = V(0, 0, 0), look = V(0, 0, 0);
  const T = Math.tan(THREE.MathUtils.degToRad(16));
  const fit = (w, h) => Math.max(h / (2 * T), w / (2 * T * camera.aspect));

  function pose(name) {
    if (name === 'far') { const d = fit(21, 17); return [V(-0.42, 0.3, 0.86).normalize().multiplyScalar(d).add(V(0, -1.2, 0)), V(0, -1.2, 0)]; }
    if (name === 'desk') {
      if (portrait) return [V(0, 4.9, fit(6.6, 11.5) + 1), V(0, 4.2, 0)];
      return [V(0, 4.7, fit(14.6, 8.3)), V(0, 3.45, 0)];
    }
    const full = isFull();
    const d = full ? Math.min(SCREEN.h / (2 * T), SCREEN.w / (2 * T * camera.aspect)) * 0.96 : fit(SCREEN.w / 0.88, SCREEN.h / 0.84);
    const dy = full ? 0 : -0.1;
    return [V(0, SCREEN.y + dy, SCREEN.z + d), V(0, SCREEN.y + dy, SCREEN.z)];
  }
  const isFull = () => innerWidth < 860 || innerHeight < 560;

  function layout() {
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    portrait = camera.aspect < 0.9;
    const z = wallZ + 0.12;
    const place = (o, x, y, rz = 0, s = 1) => { o.position.set(x, y, z); o.rotation.z = rz; o.scale.setScalar(s); };
    if (portrait) {
      place(frames[0], -2.75, 9.1, 0.015); place(frames[1], -0.35, 9.1, -0.01); place(frames[2], 2.45, 9.1, 0, 0.72); place(medal, 2.5, 6.4, 0, 0.9);
    } else {
      place(frames[0], -7.7, 5.2, 0.015); place(frames[1], -5.3, 5.2, -0.01); place(frames[2], 5.1, 5.2); place(medal, 7.9, 5.05);
    }
    if (flight) flight.to = pose(view);
    else [pos.x, pos.y, pos.z, look.x, look.y, look.z] = pose(view).flatMap((v) => v.toArray());
    dirty = true;
  }

  function go(name, seconds = 2) {
    view = name; running = true;
    return new Promise((done) => {
      if (reduced) { flight = null; layout(); render(0); done(); return; }
      flight = { from: [pos.clone().add(V(drift.x, drift.y, 0)), look.clone()], to: pose(name), t: 0, seconds, done };
      drift.set(0, 0);
    });
  }

  function screenRect() {
    camera.updateMatrixWorld();
    const p = (x, y) => { const v = V(x, SCREEN.y + y, SCREEN.z).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
    const [l, t] = p(-SCREEN.w / 2, SCREEN.h / 2), [r, b] = p(SCREEN.w / 2, -SCREEN.h / 2);
    return { left: l, top: t, width: r - l, height: b - t };
  }

  let last = performance.now(), clock = 0, slow = 0.016, strikes = 0, ratio = Math.min(devicePixelRatio, 2);
  function render(dt) {
    if (flight) {
      flight.t = Math.min(1, flight.t + dt / flight.seconds);
      const k = ease(flight.t);
      pos.lerpVectors(flight.from[0], flight.to[0], k); look.lerpVectors(flight.from[1], flight.to[1], k);
    }
    camera.position.copy(pos);
    if (view === 'desk' && !flight && !reduced) {
      drift.x += (pointer.x * 1.5 - drift.x) * Math.min(1, dt * 2.5); drift.y += (pointer.y * 0.6 - drift.y) * Math.min(1, dt * 2.5);
      camera.position.x += drift.x; camera.position.y += drift.y;
    } else if (view === 'far' && !flight && !reduced) {
      clock += dt; const a = Math.sin(clock * 0.16) * 0.1;
      camera.position.sub(look).applyAxisAngle(V(0, 1, 0), a).add(look);
      drift.set(camera.position.x - pos.x, 0);
    }
    camera.lookAt(look);
    renderer.render(scene, camera);
    if (flight && flight.t === 1) { const d = flight.done; flight = null; d(); }
  }
  renderer.setAnimationLoop(() => {
    const now = performance.now(), real = (now - last) / 1000; last = now;
    if (!running && !dirty) return;
    dirty = false;
    // Sekin qurilmada piksellar sonini bosqichma-bosqich kamaytiramiz
    if (running && real < 0.5) {
      slow = slow * 0.95 + real * 0.05;
      if (slow > 0.032 && ratio > 1 && ++strikes > 30) { ratio = Math.max(1, ratio - 0.5); strikes = 0; slow = 0.016; renderer.setPixelRatio(ratio); }
    }
    render(Math.min(0.25, real));
  });

  const ray = new THREE.Raycaster();
  const hit = (e) => {
    ray.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), camera);
    let o = ray.intersectObjects(picks, true)[0]?.object;
    while (o && !o.userData.pick) o = o.parent;
    return o?.userData.pick;
  };
  renderer.domElement.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') pointer.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
    if (view !== 'desk' || flight) return;
    const p = hit(e); renderer.domElement.style.cursor = p ? 'pointer' : ''; onHover?.(p);
  });
  renderer.domElement.addEventListener('click', (e) => { if (view === 'desk' && !flight) { const p = hit(e); if (p) onPick(p); } });

  layout();
  return {
    go, layout, screenRect, isFull,
    drawScreen(draw) { draw(screenCanvas.getContext('2d'), screenCanvas.width, screenCanvas.height); screenTex.needsUpdate = true; dirty = true; },
    pause() { running = false; },
  };
}

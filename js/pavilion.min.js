/* ZE Architecture: a monochrome museum of architectural study models. */
const stage = document.getElementById('pavilion-stage');
const canvas = document.getElementById('pavilion-canvas');
const controls = document.getElementById('pavilion-controls');
const motionButton = document.getElementById('pavilion-motion');
const resetButton = document.getElementById('walkthrough-reset');
const enterButton = document.getElementById('walkthrough-enter');
const exitButton = document.getElementById('walkthrough-exit');
const visitButton = document.getElementById('visit-enter');
const visitHint = document.getElementById('visit-hint');
const status = document.getElementById('walkthrough-status');
const compact = matchMedia('(max-width: 700px)').matches;
const logo = document.querySelector('.home-atelier .logo img');

if (logo) {
  const fallback = () => logo.parentElement.classList.add('has-fallback');
  logo.addEventListener('error', fallback, { once: true });
  if (logo.complete && !logo.naturalWidth) fallback();
}

if (stage && canvas && !navigator.connection?.saveData) {
  if (status) status.textContent = 'Préparation de la maquette…';
  let context;
  try {
    context = canvas.getContext('webgl2', { alpha: false, antialias: !compact, powerPreference: 'high-performance' });
  } catch { /* The monochrome SVG remains available without WebGL. */ }
  if (context) {
    const boot = () => init(context).catch(() => {
      stage.classList.remove('is-ready');
      controls.hidden = true;
      if (enterButton) enterButton.hidden = true;
      if (status) status.textContent = getText('home.walkthrough.unavailable', 'La maquette 3D est indisponible.');
    });
    if ('requestIdleCallback' in window) requestIdleCallback(boot, { timeout: 700 });
    else setTimeout(boot, 0);
  }
} else if (status) {
  status.textContent = getText('home.walkthrough.unavailable', 'La maquette 3D est indisponible.');
}

function getText(key, fallback) {
  const lang = document.documentElement.lang === 'en' ? 'en' : 'fr';
  return typeof I18N !== 'undefined' ? (I18N[lang]?.[key] || fallback) : fallback;
}

async function init(context) {
  const THREE = await import('./vendor/three.module.min.js');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = document.querySelector('.hero--atelier');
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: false, antialias: !compact });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, compact ? 1.1 : 1.5));
  renderer.setClearColor(0x000000, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = false;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);
  scene.fog = new THREE.Fog(0x000000, 22, 60);
  const camera = new THREE.PerspectiveCamera(37, 1, .05, 60);
  const target = new THREE.Vector3(0, 1.2, .3);
  const orbit = new THREE.Vector3(0, 0, 0);
  const raycaster = new THREE.Raycaster();

  /* Dessin technique ArchiCAD : faces noires, arêtes blanches. */
  const faceMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });
  faceMaterial.polygonOffset = true;
  faceMaterial.polygonOffsetFactor = 1;
  faceMaterial.polygonOffsetUnits = 1;
  const lineMaterial = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .92 });
  const faintLineMaterial = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .28 });
  const highlightMaterial = new THREE.LineBasicMaterial({ color: 0xffffff, opacity: 1 });
  const material = faceMaterial;
  const edgeMaterial = faceMaterial;
  const shadowMaterial = faceMaterial;
  const glassMaterial = faceMaterial;
  const poolMaterial = faceMaterial;
  const blackMaterial = faceMaterial;
  const lineMaterialLegacy = faintLineMaterial;

  function ink(mesh, faint = false) {
    const edges = new THREE.EdgesGeometry(mesh.geometry, 24);
    mesh.add(new THREE.LineSegments(edges, faint ? faintLineMaterial : lineMaterial));
    return mesh;
  }

  function addLightRig() {
    /* Dessin au trait : aucune lumière, les faces restent noires. */
    scene.add(new THREE.AmbientLight(0xffffff, 1));
  }
  addLightRig();

  const post = null;

  function add(mesh, group, cast = true) {
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.material = faceMaterial;
    ink(mesh);
    group.add(mesh);
    return mesh;
  }
  function box(group, x, y, z, width, height, depth, mat = material, cast = true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), mat);
    mesh.position.set(x, y, z);
    return add(mesh, group, cast);
  }

  const model = new THREE.Group();
  model.position.y = .18;
  scene.add(model);
  const foundations = new THREE.Group();
  const structure = new THREE.Group();
  const facades = new THREE.Group();
  const roof = new THREE.Group();
  model.add(foundations, structure, facades, roof);

  /* Centre Estivage El Jadida : plan masse complet — 6 blocs, piscines, plaza, voiries. */
  const gates = [];
  const BLOCKS = [[-8.6, -1.2], [-1.4, .75], [-8.6, 3.6], [-4.0, 5.15], [1.4, 5.0]];
  const BLOC_NAMES = ['BLOC 6', 'BLOC 5', 'BLOC 4', 'BLOC 3', 'BLOC 2', 'BLOC 1'];
  const blocMeshes = [[], [], [], [], [], []];
  function createFoundationModel() {
    box(foundations, -.1, .22, .25, 25, .16, 16.7, shadowMaterial);
    /* Mur de clôture trapézoïdal, percé de trois accès. */
    const bnd = [[-12, -6.5], [-3, -7.5], [7.5, -4.2], [11.8, 2.6], [5, 8], [-5.5, 8], [-12, 4.5]];
    const gapAt = { 0: [[.42, .62]], 2: [[.42, .6]], 4: [[.45, .62]] };
    for (let i = 0; i < bnd.length; i++) {
      const [ax, az] = bnd[i], [bx, bz] = bnd[(i + 1) % bnd.length];
      const spans = (gapAt[i] || []).slice();
      let parts = [[0, 1]];
      for (const [g0, g1] of spans) {
        parts = parts.flatMap(([t0, t1]) => [[t0, t0 + (t1 - t0) * g0], [t0 + (t1 - t0) * g1, t1]]);
        const gx = ax + (bx - ax) * g0 + (bx - ax) * (g1 - g0) / 2;
        const gz = az + (bz - az) * g0 + (bz - az) * (g1 - g0) / 2;
        gates.push([gx, gz, Math.atan2(bz - az, bx - ax)]);
      }
      for (const [t0, t1] of parts) {
        const x0 = ax + (bx - ax) * t0, z0 = az + (bz - az) * t0;
        const x1 = ax + (bx - ax) * t1, z1 = az + (bz - az) * t1;
        const len = Math.hypot(x1 - x0, z1 - z0);
        if (len < .25) continue;
        const seg = box(foundations, (x0 + x1) / 2, 1.3, (z0 + z1) / 2, len, 2.0, .3, material, false);
        seg.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
      }
    }
    /* Piliers de portail. */
    for (const [gx, gz, rot] of gates) {
      const nx = -Math.sin(rot), nz = Math.cos(rot);
      for (const s of [-1, 1]) {
        const p = box(foundations, gx + nx * s * 1.5, 1.6, gz + nz * s * 1.5, .35, 2.6, .35, material);
        p.rotation.y = rot;
      }
    }
    /* Dallage. */
    const pav = [];
    for (let x = -11; x <= 11.2; x += 1.2) pav.push(x, .305, -6.0, x, .305, 7.4);
    for (let z = -6; z <= 7.4; z += 1.2) pav.push(-11, .305, z, 11.2, .305, z);
    strokes(foundations, pav, true);
    /* Voiries extérieures (RN1, rue de Tensift) : pointillés. */
    const road = [];
    dashedPath(road, [[-13, -8.1], [6.6, -4.6]]);
    dashedPath(road, [[8.6, -5.1], [12.7, 3.3]]);
    strokes(foundations, road, true);
    /* Cheminement intérieur en boucle. */
    const loop = [];
    dashedPath(loop, [[-11.0, -5.5], [-5.2, -6.6], [2.8, -4.9], [8.8, -0.9], [10.3, 2.3], [5.7, 7.2], [-4.7, 7.1], [-11.0, 3.8]], .55, .35);
    dashedPath(loop, [[-7.4, -6.55], [-7.4, -4.2]], .55, .35);
    strokes(foundations, loop, true);
    /* Piscine principale + margelles + couloirs de nage. */
    box(foundations, -1.7, .38, -6.35, 6.2, .16, .18, edgeMaterial, false);
    box(foundations, -1.7, .38, -2.05, 6.2, .16, .18, edgeMaterial, false);
    box(foundations, -4.75, .38, -4.2, .18, .16, 4.12, edgeMaterial, false);
    box(foundations, 1.35, .38, -4.2, .18, .16, 4.12, edgeMaterial, false);
    strokes(foundations, [-4.45, .4, -6.05, 1.05, .4, -6.05, 1.05, .4, -6.05, 1.05, .4, -2.35, 1.05, .4, -2.35, -4.45, .4, -2.35, -4.45, .4, -2.35, -4.45, .4, -6.05], true);
    const lanes = [];
    for (const z of [-5.25, -4.2, -3.15]) dashedPath(lanes, [[-4.3, z], [.9, z]], .4, .3);
    strokes(foundations, lanes, true);
    box(foundations, -4.1, .5, -3.4, .7, .3, .5, edgeMaterial, false);
    /* Pataugeoire. */
    box(foundations, 2.6, .36, -5.25, 1.6, .12, .14, edgeMaterial, false);
    box(foundations, 2.6, .36, -3.75, 1.6, .12, .14, edgeMaterial, false);
    box(foundations, 1.87, .36, -4.5, .14, .12, 1.64, edgeMaterial, false);
    box(foundations, 3.33, .36, -4.5, .14, .12, 1.64, edgeMaterial, false);
    strokes(foundations, [2.05, .4, -5.1, 3.15, .4, -5.1, 3.15, .4, -5.1, 3.15, .4, -3.9, 3.15, .4, -3.9, 2.05, .4, -3.9, 2.05, .4, -3.9, 2.05, .4, -5.1], true);
    /* Terrasse piscine + plaza côté pool house. */
    const deck = [];
    for (let x = -5.4; x <= 1.6; x += .7) deck.push(x, .33, -6.7, x, .33, -1.5);
    for (let z = -6.7; z <= -1.5; z += .7) deck.push(-5.4, .33, z, 1.6, .33, z);
    strokes(foundations, deck, true);
    const plaza = [];
    for (let x = 6.6; x <= 10.3; x += .62) plaza.push(x, .33, .4, x, .33, 3.2);
    for (let z = .4; z <= 3.2; z += .62) plaza.push(6.6, .33, z, 10.3, .33, z);
    strokes(foundations, plaza, true);
    /* Parasols terrasse + plaza. */
    for (const [ux, uz] of [[-7.2, -1.1], [-4.4, -1.1], [-1.6, -1.1], [.9, -1.1], [7.4, 1.1], [9.2, .9], [8.3, 2.6], [10.0, 2.4], [2.4, -6.5]]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 2.1, 8), material);
      pole.position.set(ux, 1.35, uz);
      add(pole, foundations, false);
      const canopy = new THREE.Mesh(new THREE.ConeGeometry(.95, .42, 4), material);
      canopy.position.set(ux, 2.52, uz);
      canopy.rotation.y = Math.PI / 4;
      add(canopy, foundations, false);
    }
    /* Transats. */
    for (const [lx, lz, r] of [[-6.9, -2.0, 0], [-5.8, -2.0, 0], [1.9, -1.7, .3], [-5.2, -6.5, Math.PI], [-3.9, -6.5, Math.PI]]) {
      const bed = box(foundations, lx, .4, lz, .6, .08, 1.5, edgeMaterial, false);
      bed.rotation.y = r;
      const back = box(foundations, lx + Math.sin(r) * .7, .55, lz + Math.cos(r) * .7, .6, .34, .08, edgeMaterial, false);
      back.rotation.y = r;
    }
    /* Parkings : ouest près du portail principal, nord-est le long de Tensift. */
    const park = [];
    for (const [px0, pz0, alongZ] of [[-7.8, -6.6, false], [8.2, 1.0, true]]) {
      const bays = alongZ ? 2 : 2;
      for (let b = 0; b <= bays; b++) {
        if (alongZ) park.push(px0, .33, pz0 + b * 3.0, px0 + 1.8, .33, pz0 + b * 3.0);
        else park.push(px0 + b * 1.9, .33, pz0, px0 + b * 1.9, .33, pz0 + 3.6);
      }
      if (alongZ) { park.push(px0, .33, pz0, px0, .33, pz0 + bays * 3.0); park.push(px0 + 1.8, .33, pz0, px0 + 1.8, .33, pz0 + bays * 3.0); }
      else { park.push(px0, .33, pz0, px0 + bays * 1.9, .33, pz0); park.push(px0, .33, pz0 + 3.6, px0 + bays * 1.9, .33, pz0 + 3.6); }
    }
    strokes(foundations, park, true);
    car(-6.85, -4.8, 0, foundations);
    car(9.1, 2.5, Math.PI / 2, foundations);
    car(9.1, 5.5, Math.PI / 2, foundations);
    /* Végétation : palmiers aux abords de la piscine, massifs le long du mur. */
    for (const [px, pz, h] of [[-6.4, -5.6, 3.3], [-6.6, -2.6, 3.0], [3.2, .2, 3.5], [-10.6, -3.8, 3.6], [-10.8, 2.2, 3.2], [-6.8, 6.9, 3.4], [.2, 7.0, 3.1], [10.4, 4.4, 3.4], [4.4, -6.6, 3.2]]) palm(px, pz, h);
    const bushStep = compact ? 3.6 : 2.4;
    for (let i = 0; i < bnd.length; i++) {
      const [ax, az] = bnd[i], [bx, bz] = bnd[(i + 1) % bnd.length];
      const len = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / len, nz = (bx - ax) / len;
      const cx = (ax + bx) / 2 + nx * .8, cz = (az + bz) / 2 + nz * .8; /* pousse vers l'intérieur approximé */
      const dir = (cx * cx + cz * cz) < ((ax + bx) / 2) ** 2 + ((az + bz) / 2) ** 2 ? 1 : -1;
      for (let t = .08; t < .94; t += bushStep / len) {
        const g = gates.some(([gx, gz]) => Math.hypot(ax + (bx - ax) * t - gx, az + (bz - az) * t - gz) < 2.2);
        if (g) continue;
        const bush = new THREE.Mesh(new THREE.SphereGeometry(.3, 7, 5), material);
        bush.position.set(ax + (bx - ax) * t + nx * .6 * dir, .55, az + (bz - az) * t + nz * .6 * dir);
        bush.scale.y = .7;
        add(bush, foundations, false);
      }
    }
    /* Flèche du nord. */
    const north = [];
    const ncx = 10.9, ncz = 6.4;
    for (let k = 0; k < 12; k++) {
      const a0 = (k / 12) * Math.PI * 2, a1 = ((k + 1) / 12) * Math.PI * 2;
      north.push(ncx + Math.cos(a0) * .7, .32, ncz + Math.sin(a0) * .7, ncx + Math.cos(a1) * .7, .32, ncz + Math.sin(a1) * .7);
    }
    north.push(ncx, .32, ncz + .45, ncx, .32, ncz - .75, ncx, .32, ncz - .75, ncx - .22, .32, ncz - .42, ncx, .32, ncz - .75, ncx + .22, .32, ncz - .42);
    strokes(foundations, north);
  }

  function createStructureModel() {
    /* RDC des blocs : barres croisées + fenêtres + portes. */
    BLOCKS.forEach(([cx, cz], i) => {
      blocMeshes[i].push(box(structure, cx, 1.6, cz, 5.6, 2.6, 1.9));
      blocMeshes[i].push(box(structure, cx, 1.6, cz, 1.9, 2.6, 5.6));
    });
    blocMeshes[5].push(box(structure, 8.0, 1.6, 2.1, 4.6, 2.6, 1.9));
    blocMeshes[5].push(box(structure, 6.8, 1.6, 4.35, 3.2, 2.6, 1.9));
    const w = [];
    for (const [cx, cz] of BLOCKS) blocWindows(w, cx, cz, 1.6, true);
    for (const [cx, cz] of [[8.0, 2.1], [6.8, 4.35]]) wingWindows(w, cx, cz, 1.6);
    strokes(structure, w);
  }

  function createFacadeModel() {
    /* Étage des blocs + cages d'escalier nervurées + pool house. */
    BLOCKS.forEach(([cx, cz], i) => {
      blocMeshes[i].push(box(facades, cx, 4.2, cz, 5.6, 2.6, 1.9));
      blocMeshes[i].push(box(facades, cx, 4.2, cz, 1.9, 2.6, 5.6));
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(.5, .55, 6.5, 10), material);
      tower.position.set(cx + 2.95, 3.55, cz);
      add(tower, facades);
      blocMeshes[i].push(tower);
      const rings = [];
      for (let y = .8; y <= 6.8; y += .36) for (let k = 0; k < 8; k++) {
        const a0 = (k / 8) * Math.PI * 2, a1 = ((k + 1) / 8) * Math.PI * 2;
        rings.push(cx + 2.95 + Math.cos(a0) * .51, y, cz + Math.sin(a0) * .51, cx + 2.95 + Math.cos(a1) * .51, y, cz + Math.sin(a1) * .51);
      }
      strokes(facades, rings);
    });
    blocMeshes[5].push(box(facades, 8.0, 4.2, 2.1, 4.6, 2.6, 1.9));
    blocMeshes[5].push(box(facades, 6.8, 4.2, 4.35, 3.2, 2.6, 1.9));
    const w = [];
    for (const [cx, cz] of BLOCKS) blocWindows(w, cx, cz, 4.2, false);
    for (const [cx, cz] of [[8.0, 2.1], [6.8, 4.35]]) wingWindows(w, cx, cz, 4.2);
    strokes(facades, w);
    /* Pool house : volume + angle courbe vers la piscine. */
    box(facades, 6.2, 1.65, -2.6, 3.2, 2.7, 2.2, material);
    const curve = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 2.7, 14), material);
    curve.position.set(4.6, 1.65, -3.7);
    add(curve, facades);
    const gl = [];
    lattice(gl, 6.2, 1.5, -1.48, 2.6, 1.8, .5);
    lattice(gl, 5.2, 1.5, -3.71, 1.2, 1.8, .6);
    strokes(facades, gl);
  }

  function createRoofModel() {
    /* Dalles de toit + acrotères + pergolas. */
    BLOCKS.forEach(([cx, cz], i) => {
      blocMeshes[i].push(box(roof, cx, 5.62, cz, 5.9, .24, 2.2, edgeMaterial, false));
      blocMeshes[i].push(box(roof, cx, 5.62, cz, 2.2, .24, 5.9, edgeMaterial, false));
      const rim = [
        cx - 2.95, 5.86, cz - 1.1, cx + 2.95, 5.86, cz - 1.1, cx + 2.95, 5.86, cz - 1.1, cx + 2.95, 5.86, cz + 1.1,
        cx + 2.95, 5.86, cz + 1.1, cx - 2.95, 5.86, cz + 1.1, cx - 2.95, 5.86, cz + 1.1, cx - 2.95, 5.86, cz - 1.1,
        cx - 1.1, 5.86, cz - 2.95, cx + 1.1, 5.86, cz - 2.95, cx + 1.1, 5.86, cz - 2.95, cx + 1.1, 5.86, cz + 2.95,
        cx + 1.1, 5.86, cz + 2.95, cx - 1.1, 5.86, cz + 2.95, cx - 1.1, 5.86, cz + 2.95, cx - 1.1, 5.86, cz - 2.95];
      strokes(roof, rim, true);
    });
    blocMeshes[5].push(box(roof, 8.0, 5.62, 2.1, 4.9, .24, 2.2, edgeMaterial, false));
    blocMeshes[5].push(box(roof, 6.8, 5.62, 4.35, 3.4, .24, 2.1, edgeMaterial, false));
    box(roof, 6.2, 3.06, -2.6, 3.4, .14, 2.4, edgeMaterial, false);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, .14, 14), material);
    cap.position.set(4.6, 3.06, -3.7);
    add(cap, roof, false);
    /* Pergola du pool house face à la piscine. */
    for (const [px, pz] of [[5.0, -.6], [7.4, -.6]]) box(roof, px, 1.45, pz, .12, 2.4, .12, edgeMaterial, false);
    for (let x = 4.8; x <= 7.6; x += .35) box(roof, x, 2.62, -.55, .1, .07, 1.2, edgeMaterial, false);
  }

  /* Traits fins regroupés en un seul tracé par groupe. */
  function strokes(group, positions, faint = false) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    group.add(new THREE.LineSegments(geo, faint ? faintLineMaterial : lineMaterial));
  }
  function lattice(positions, cx, cy, z, w, h, step) {
    positions.push(cx - w / 2, cy - h / 2, z, cx + w / 2, cy - h / 2, z);
    positions.push(cx + w / 2, cy - h / 2, z, cx + w / 2, cy + h / 2, z);
    positions.push(cx + w / 2, cy + h / 2, z, cx - w / 2, cy + h / 2, z);
    positions.push(cx - w / 2, cy + h / 2, z, cx - w / 2, cy - h / 2, z);
    for (let x = cx - w / 2 + step; x < cx + w / 2 - .001; x += step) positions.push(x, cy - h / 2, z, x, cy + h / 2, z);
    for (let y = cy - h / 2 + step; y < cy + h / 2 - .001; y += step) positions.push(cx - w / 2, y, z, cx + w / 2, y, z);
  }
  function rectZ(pos, cx, cy, z, w, h) {
    pos.push(cx - w / 2, cy - h / 2, z, cx + w / 2, cy - h / 2, z, cx + w / 2, cy - h / 2, z, cx + w / 2, cy + h / 2, z,
      cx + w / 2, cy + h / 2, z, cx - w / 2, cy + h / 2, z, cx - w / 2, cy + h / 2, z, cx - w / 2, cy - h / 2, z);
  }
  function rectX(pos, x, cy, cz, w, h) {
    pos.push(x, cy - h / 2, cz - w / 2, x, cy - h / 2, cz + w / 2, x, cy - h / 2, cz + w / 2, x, cy + h / 2, cz + w / 2,
      x, cy + h / 2, cz + w / 2, x, cy + h / 2, cz - w / 2, x, cy + h / 2, cz - w / 2, x, cy - h / 2, cz - w / 2);
  }
  function dashedPath(pos, pts, dash = .5, gap = .35) {
    for (let i = 0; i + 1 < pts.length; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
      const len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len;
      for (let t = 0; t < len; t += dash + gap) {
        const t2 = Math.min(len, t + dash);
        pos.push(ax + ux * t, .32, az + uz * t, ax + ux * t2, .32, az + uz * t2);
      }
    }
  }
  /* Façades des blocs croisés : deux niveaux de fenêtres, porte côté sud. */
  function blocWindows(pos, cx, cz, cy, door) {
    for (const zo of [-.96, .96]) for (let x = cx - 1.85; x <= cx + 1.86; x += 1.24) rectZ(pos, x, cy, cz + zo, .85, 1.1);
    for (const xo of [-2.81, 2.81]) rectX(pos, cx + xo, cy, cz, .85, 1.1);
    for (const xo of [-.96, .96]) for (let z = cz - 1.85; z <= cz + 1.86; z += 1.24) rectX(pos, cx + xo, cy, z, .85, 1.1);
    for (const zo of [-2.81, 2.81]) rectZ(pos, cx, cy, cz + zo, .85, 1.1);
    if (door) rectZ(pos, cx, 1.25, cz - 2.81, .9, 1.9);
  }
  /* Barres simples du BLOC 1. */
  function wingWindows(pos, cx, cz, cy) {
    for (const zo of [-.96, .96]) {
      const half = cx > 7 ? 1.6 : 1.5;
      for (let x = cx - half; x <= cx + half + .01; x += 1.06) rectZ(pos, x, cy, cz + zo, .8, 1.0);
    }
  }
  function car(x, z, rot, group) {
    const body = box(group, x, .62, z, 3.6, .5, 1.6, edgeMaterial);
    body.rotation.y = rot;
    const cab = box(group, x - Math.sin(rot) * 0 - Math.cos(rot) * .3, 1.12, z - Math.cos(rot) * 0 + Math.sin(rot) * .3, 1.9, .5, 1.45, edgeMaterial);
    cab.rotation.y = rot;
  }
  function palm(px, pz, h) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.06, .09, h, 7), material);
    trunk.position.set(px, .3 + h / 2, pz);
    add(trunk, foundations, false);
    strokes(foundations, [px - .5, .31, pz - .5, px + .5, .31, pz - .5, px + .5, .31, pz - .5, px + .5, .31, pz + .5, px + .5, .31, pz + .5, px - .5, .31, pz + .5, px - .5, .31, pz + .5, px - .5, .31, pz - .5], true);
    const fronds = [];
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const x0 = px + Math.cos(a) * .1, z0 = pz + Math.sin(a) * .1, y0 = .3 + h;
      const x1 = px + Math.cos(a) * .7, z1 = pz + Math.sin(a) * .7, y1 = .3 + h + .25;
      const x2 = px + Math.cos(a) * 1.2, z2 = pz + Math.sin(a) * 1.2, y2 = .3 + h - .35;
      let prev = [x0, y0, z0];
      for (let s = 1; s <= 4; s++) {
        const t = s / 4;
        const p = [
          (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * x1 + t * t * x2,
          (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * y1 + t * t * y2,
          (1 - t) * (1 - t) * z0 + 2 * (1 - t) * t * z1 + t * t * z2];
        fronds.push(...prev, ...p);
        prev = p;
      }
    }
    strokes(foundations, fronds);
  }
  createFoundationModel();
  createStructureModel();
  createFacadeModel();
  createRoofModel();

  /* Survol des blocs : contours renforcés + cartel. */
  blocMeshes.forEach((meshes, i) => meshes.forEach((mesh) => { mesh.userData.bloc = i; }));
  const hoverLayer = new THREE.Group();
  model.add(hoverLayer);
  const blocTags = blocMeshes.map((meshes, i) => {
    const tag = labelSprite(BLOC_NAMES[i]);
    const center = i < 5 ? BLOCKS[i] : [7.4, 3.2];
    tag.position.set(center[0], 6.35, center[1]);
    tag.visible = false;
    tag.material.opacity = 1;
    tag.scale.multiplyScalar(1.25);
    hoverLayer.add(tag);
    return tag;
  });
  let hoveredBloc = -1;
  function setHover(index) {
    if (index === hoveredBloc) return;
    hoveredBloc = index;
    blocMeshes.forEach((meshes, i) => {
      for (const mesh of meshes) {
        for (const child of mesh.children) {
          if (child.isLineSegments) child.material = i === index ? highlightMaterial : lineMaterial;
        }
      }
      blocTags[i].visible = i === index;
    });
    stage.style.cursor = index >= 0 ? 'pointer' : '';
  }

  /* Cotes de dessin technique : lignes fines + chiffres blancs. */
  const dims = new THREE.Group();
  dims.visible = false;
  model.add(dims);
  function labelSprite(text) {
    const font = '600 44px Archivo, monospace';
    const measurer = labelSprite.ctx || (labelSprite.ctx = document.createElement('canvas').getContext('2d'));
    measurer.font = font;
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(measurer.measureText(text).width) + 36;
    cv.height = 76;
    const ctx = cv.getContext('2d');
    ctx.font = font;
    ctx.fillStyle = '#ffffff';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 18, 40);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: .92, depthTest: false }));
    sprite.scale.set(cv.width / cv.height * .22, .22, 1);
    sprite.renderOrder = 10;
    return sprite;
  }
  function dimLabel(text, x, y, z) {
    const sprite = labelSprite(text);
    sprite.position.set(x, y, z);
    dims.add(sprite);
  }
  function dimLine(ax, ay, az, bx, by, bz) {
    dims.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(ax, ay, az), new THREE.Vector3(bx, by, bz)]), faintLineMaterial));
  }
  /* Cotes principales du plan masse. */
  dimLine(-5.5, .05, 8.8, 5.0, .05, 8.8);
  dimLine(-5.5, -.05, 8.8, -5.5, .15, 8.8);
  dimLine(5.0, -.05, 8.8, 5.0, .15, 8.8);
  dimLabel('10,50 m', -.25, .45, 8.8);
  dimLine(-12.7, .05, -6.5, -12.7, .05, 4.5);
  dimLine(-12.9, -.05, -6.5, -12.5, .15, -6.5);
  dimLine(-12.9, -.05, 4.5, -12.5, .15, 4.5);
  dimLabel('11,00 m', -12.7, .45, -1.0);
  dimLine(-13.4, .3, -1.2, -13.4, 5.74, -1.2);
  dimLine(-13.55, .3, -1.2, -13.25, .3, -1.2);
  dimLine(-13.55, 5.74, -1.2, -13.25, 5.74, -1.2);
  dimLabel('R+1 · 5,80 m', -13.4, 6.05, -1.2);
  dimLabel('BLOC 1', 7.4, 6.05, 3.2);
  dimLabel('BLOC 2', 1.4, 6.05, 5.0);
  dimLabel('BLOC 3', -4.0, 6.05, 5.15);
  dimLabel('BLOC 4', -8.6, 6.05, 3.6);
  dimLabel('BLOC 5', -1.4, 6.05, .75);
  dimLabel('BLOC 6', -8.6, 6.05, -1.2);
  dimLabel('piscine 5,80 × 4,12 m', -1.7, .75, -4.2);
  dimLabel('pool house', 6.2, 3.35, -2.6);
  dimLabel('cage 6,50 m', -.9, 6.9, .75);
  dimLabel('N · RN1', -9.5, .35, -7.8);
  dimLabel('Rue de Tensift', 10.3, .35, -1.2);
  dimLabel('accès', -7.5, 2.85, -7.0);
  dimLabel('parking', 9.1, .6, 1.0);

  const dustCount = compact ? 26 : 150;
  const dustPositions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPositions[i * 3] = ((i * 47) % 100) / 100 * 8.8 - 4.4;
    dustPositions[i * 3 + 1] = 3.2 + ((i * 29) % 100) / 100 * 6.6;
    dustPositions[i * 3 + 2] = -4.2 + ((i * 61) % 100) / 100 * 8.8;
  }
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute('position', new THREE.Float32BufferAttribute(dustPositions, 3));
  scene.add(new THREE.Points(dustGeometry, new THREE.PointsMaterial({ color: 0xffffff, size: compact ? .024 : .034, transparent: true, opacity: .22, sizeAttenuation: true })));
  /* Table à dessin ArchiCAD : grille blanche sur fond noir. */
  const grid = new THREE.GridHelper(30, 60, 0xffffff, 0x3a3a3a);
  grid.position.y = -.14;
  grid.material.transparent = true;
  grid.material.opacity = .22;
  scene.add(grid);
  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(22, 22), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0 }));
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -.15;
  shadowPlane.receiveShadow = false;
  scene.add(shadowPlane);

  let frame = 0;
  let previousTime = 0;
  let elapsed = 0;
  let visible = true;
  let lost = false;
  let controlsOpen = false;
  let visiting = false;
  let visitYaw = 0;
  let visitPitch = .02;
  const visitPos = new THREE.Vector3(-1.6, 1.9, 9.0);
  const keysDown = {};
  let dragging = false;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let scrollProgress = 0;
  let assembly = reducedMotion.matches ? 1 : 0;
  let assemblyTarget = 1;
  let yaw = -.22;
  let yawTarget = yaw;
  let cameraRadius = 26.5;
  let cameraRadiusTarget = 26.5;
  let cameraHeight = 9.2;
  let introStarted = performance.now();

  function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }
  function smooth(current, next, speed, dt) { return current + (next - current) * (1 - Math.exp(-speed * dt)); }
  function easeInOut(value) { return value < .5 ? 2 * value * value : 1 - Math.pow(-2 * value + 2, 2) / 2; }

  function updateAssembly(progress) {
    const p = easeInOut(clamp(progress, 0, 1));
    foundations.visible = true;
    structure.visible = p > .12;
    facades.visible = p > .38;
    roof.visible = p > .72;
    dims.visible = p > .9;
    structure.position.y = (1 - p) * 1.2;
    facades.position.y = (1 - p) * 2.15;
    roof.position.y = (1 - p) * 3.2;
    model.scale.setScalar(.94 + p * .06);
  }

  function updateCamera() {
    if (visiting) {
      const cp = Math.cos(visitPitch);
      camera.position.set(visitPos.x + model.position.x, visitPos.y + model.position.y, visitPos.z + model.position.z);
      camera.lookAt(
        camera.position.x - Math.sin(visitYaw) * cp,
        camera.position.y + Math.sin(visitPitch),
        camera.position.z - Math.cos(visitYaw) * cp
      );
      return;
    }
    const easedYaw = smooth(yaw, yawTarget, 5, .016);
    yaw = easedYaw;
    const x = Math.sin(yaw) * cameraRadius + pointerX * .2;
    const z = Math.cos(yaw) * cameraRadius;
    camera.position.set(x, cameraHeight + pointerY * .12, z);
    camera.lookAt(target);
  }

  function draw(time) {
    if (!post) {
      renderer.render(scene, camera);
      return;
    }
    post.material.uniforms.uTime.value = time * .001;
    renderer.setRenderTarget(post.target);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(post.scene, post.camera);
  }

  function render(time = performance.now()) {
    updateAssembly(assembly);
    updateCamera();
    draw(time);
  }

  function reset() {
    yawTarget = -.28;
    cameraRadiusTarget = 26.5;
    cameraHeight = 9.2;
    render();
  }

  function resize() {
    const { width, height } = stage.getBoundingClientRect();
    if (!width || !height || lost) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    if (post) {
      const ratio = renderer.getPixelRatio();
      const renderWidth = Math.max(1, Math.floor(width * ratio));
      const renderHeight = Math.max(1, Math.floor(height * ratio));
      post.target.setSize(renderWidth, renderHeight);
      post.material.uniforms.uResolution.value.set(renderWidth, renderHeight);
    }
    render();
  }

  function syncMotionLabel() {
    const label = controlsOpen ? getText('home.walkthrough.pauseGuide', 'Masquer les annotations') : getText('home.walkthrough.guide', 'Afficher les annotations');
    motionButton.textContent = label;
    motionButton.setAttribute('aria-pressed', String(controlsOpen));
    motionButton.setAttribute('aria-label', label);
    motionButton.title = label;
  }

  function setControls(open) {
    setHover(-1);
    controlsOpen = open;
    stage.classList.toggle('is-walkthrough', open);
    controls.hidden = !open;
    if (enterButton) enterButton.hidden = open;
    if (exitButton) exitButton.hidden = !open;
    if (status) status.textContent = open ? '' : getText('home.walkthrough.invitation', 'Plan masse — faites défiler pour l’assembler.');
    syncMotionLabel();
  }

  function syncVisitLabel() {
    if (!visitButton) return;
    const label = visiting ? getText('home.visit.exit', 'Quitter la visite') : getText('home.visit.enter', 'Visiter le projet');
    visitButton.textContent = label;
    visitButton.setAttribute('aria-pressed', String(visiting));
  }

  function setVisit(on) {
    setHover(-1);
    visiting = on;
    document.body.classList.toggle('is-visit', on);
    if (visitHint) visitHint.hidden = !on;
    if (on) {
      visitPos.set(-1.6, 1.9, 9.0);
      visitYaw = 0;
      visitPitch = .02;
      assemblyTarget = 1;
      if (status) status.textContent = '';
    } else if (status) {
      status.textContent = getText('home.walkthrough.invitation', 'Plan masse — faites défiler pour l’assembler.');
    }
    for (const key of Object.keys(keysDown)) keysDown[key] = false;
    syncVisitLabel();
    start();
  }

  function tick(time) {
    frame = 0;
    if (lost || !visible || document.hidden) return;
    const dt = previousTime ? Math.min((time - previousTime) / 1000, .08) : 1 / 30;
    previousTime = time;
    elapsed += dt;
    const intro = clamp((time - introStarted) / 4600, 0, 1);
    const scrollAssembly = .28 + scrollProgress * .72;
    assemblyTarget = Math.max(easeInOut(intro), scrollAssembly);
    if (visiting) {
      assemblyTarget = 1;
      assembly = smooth(assembly, 1, 3.4, dt);
      const fwd = (keysDown.forward ? 1 : 0) - (keysDown.back ? 1 : 0);
      const strafe = (keysDown.right ? 1 : 0) - (keysDown.left ? 1 : 0);
      if (fwd || strafe) {
        const step = 2.2 * dt;
        const sin = Math.sin(visitYaw), cos = Math.cos(visitYaw);
        visitPos.x = clamp(visitPos.x + (-sin * fwd + cos * strafe) * step, -11.2, 11.6);
        visitPos.z = clamp(visitPos.z + (-cos * fwd - sin * strafe) * step, -6.4, 7.4);
      }
    } else {
      assembly = smooth(assembly, assemblyTarget, 3.4, dt);
      const turntable = reducedMotion.matches ? 0 : elapsed * (compact ? .025 : .052);
      yawTarget = yawTarget + (turntable - yawTarget) * .012;
      cameraRadiusTarget = smooth(cameraRadiusTarget, 26.5 - scrollProgress * 1.4, 3.5, dt);
      cameraRadius = smooth(cameraRadius, cameraRadiusTarget, 5, dt);
      cameraHeight = smooth(cameraHeight, 9.2 + scrollProgress * .45, 4, dt);
    }
    render(time);
    frame = requestAnimationFrame(tick);
  }

  function start() {
    if (!frame && visible && !document.hidden && !lost) frame = requestAnimationFrame(tick);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
  }

  function setKey(event, value) {
    if (!controlsOpen || !value) return;
    if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') yawTarget -= .16;
    if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') yawTarget += .16;
    if (event.key === 'ArrowUp' || event.key.toLowerCase() === 'w') cameraRadiusTarget -= .28;
    if (event.key === 'ArrowDown' || event.key.toLowerCase() === 's') cameraRadiusTarget += .28;
    event.preventDefault();
    start();
  }

  stage.addEventListener('pointerdown', (event) => {
    if (!controlsOpen && !visiting) return;
    dragging = true;
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
    stage.setPointerCapture(event.pointerId);
    stage.classList.add('is-looking');
  });
  stage.addEventListener('pointermove', (event) => {
    pointerX = clamp((event.clientX / Math.max(1, stage.clientWidth) - .5) * 2, -1, 1);
    pointerY = clamp((event.clientY / Math.max(1, stage.clientHeight) - .5) * 2, -1, 1);
    if (dragging && visiting) {
      visitYaw -= (event.clientX - lastPointerX) * .0042;
      visitPitch = clamp(visitPitch - (event.clientY - lastPointerY) * .0032, -1.2, 1.2);
      lastPointerX = event.clientX;
      lastPointerY = event.clientY;
    } else if (dragging && controlsOpen) {
      yawTarget -= (event.clientX - lastPointerX) * .004;
      lastPointerX = event.clientX;
    } else if (!visiting && event.pointerType === 'mouse' && assembly > .95) {
      raycaster.setFromCamera({ x: pointerX, y: -pointerY }, camera);
      const hit = raycaster.intersectObjects(blocMeshes.flat(), false)[0];
      setHover(hit ? (hit.object.userData.bloc ?? -1) : -1);
    }
  });
  const stopLooking = (event) => {
    dragging = false;
    stage.classList.remove('is-looking');
    if (event?.pointerId !== undefined && stage.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
  };
  stage.addEventListener('pointerup', stopLooking);
  stage.addEventListener('pointercancel', stopLooking);
  stage.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse') stopLooking(event);
    setHover(-1);
  });
  window.addEventListener('keydown', (event) => setKey(event, true));
  document.querySelectorAll('[data-walk]').forEach((button) => {
    button.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      const key = button.dataset.walk;
      setKey({ key: key === 'left' ? 'ArrowLeft' : key === 'right' ? 'ArrowRight' : key === 'forward' ? 'ArrowUp' : 'ArrowDown', preventDefault: () => {} }, true);
    });
  });
  window.addEventListener('scroll', () => {
    if (!hero) return;
    scrollProgress = clamp(window.scrollY / Math.max(1, hero.offsetHeight), 0, 1);
  }, { passive: true });
  motionButton.addEventListener('click', () => setControls(!controlsOpen));
  resetButton.addEventListener('click', reset);
  enterButton?.addEventListener('click', () => setControls(true));
  exitButton?.addEventListener('click', () => setControls(false));
  visitButton?.addEventListener('click', () => setVisit(!visiting));
  const visitKeyMap = { ArrowUp: 'forward', ArrowDown: 'back', ArrowLeft: 'left', ArrowRight: 'right', w: 'forward', W: 'forward', z: 'forward', Z: 'forward', s: 'back', S: 'back', a: 'left', A: 'left', q: 'left', Q: 'left', d: 'right', D: 'right' };
  window.addEventListener('keydown', (event) => {
    const mapped = visitKeyMap[event.key];
    if (visiting && mapped) {
      keysDown[mapped] = true;
      event.preventDefault();
      start();
    }
  });
  window.addEventListener('keyup', (event) => {
    const mapped = visitKeyMap[event.key];
    if (mapped) keysDown[mapped] = false;
  });
  document.querySelectorAll('[data-visit]').forEach((button) => {
    const key = button.dataset.visit;
    const press = (event) => { event.preventDefault(); keysDown[key] = true; start(); };
    const release = () => { keysDown[key] = false; };
    button.addEventListener('pointerdown', press);
    button.addEventListener('pointerup', release);
    button.addEventListener('pointerleave', release);
    button.addEventListener('pointercancel', release);
  });
  window.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (visiting) setVisit(false);
    if (controlsOpen) setControls(false);
  });
  reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) assembly = 1; start(); });
  document.addEventListener('lang:applied', () => { syncMotionLabel(); syncVisitLabel(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); else stop(); }, { threshold: 0 }).observe(stage);
  }
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
  else window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  canvas.addEventListener('webglcontextlost', (event) => { event.preventDefault(); lost = true; stop(); stage.classList.remove('is-ready'); controls.hidden = true; });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; resize(); stage.classList.add('is-ready'); controls.hidden = !controlsOpen; start(); });
  window.addEventListener('pagehide', () => { stop(); renderer.dispose(); post?.target.dispose(); });

  resize();
  updateAssembly(0);
  stage.classList.add('is-ready');
  setControls(false);
  syncVisitLabel();
  if (status) status.textContent = getText('home.walkthrough.invitation', 'Plan masse — faites défiler pour l’assembler.');
  start();
}

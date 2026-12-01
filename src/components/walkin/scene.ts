import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildDress, contactShadow, type Built } from '../dress/build';
import type { Model } from '@/data/products';

/* ================================================================
 *  "Walk into the boutique": a dusk storefront on Quivira Rd.
 *  Scroll moves the camera from the street, through the door,
 *  past the racks, to the fitting room at the back.
 *  Facade sits in the plane z = 0; the shop runs to z = -14.
 * ================================================================ */

type Opts = { logo: [string, string, string]; street: string; window: Model[]; racks: Model[]; hero: Model; mobile: boolean };

const C = {
  facade: '#4a1d27',
  trim: '#c9a46b',
  wall: '#efe3d8',
  wine: '#6b1322',
  blush: '#e9b9b5',
  warm: '#ffd6ad',
};

function tex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function createBoutique(host: HTMLElement, o: Opts) {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(x: T) => { disposables.push(x); return x; };

  const renderer = new THREE.WebGLRenderer({ antialias: !o.mobile, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, o.mobile ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const cv = renderer.domElement;
  cv.style.cssText = 'display:block;width:100%;height:100%';
  host.prepend(cv);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.35;

  // dusk sky
  const sky = track(tex(16, 512, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, '#1e1a36');
    gr.addColorStop(0.45, '#5b3f6e');
    gr.addColorStop(0.72, '#d9898a');
    gr.addColorStop(1, '#f6c7a4');
    g.fillStyle = gr; g.fillRect(0, 0, 16, 512);
  }));
  scene.background = sky;
  scene.fog = new THREE.Fog('#c98a8f', 18, 46);

  scene.add(new THREE.HemisphereLight('#a99ccc', '#3a2626', 0.6));
  const moon = new THREE.DirectionalLight('#ffd9c4', 0.9);
  moon.position.set(-6, 8, 10);
  scene.add(moon);

  const std = (color: string, rough = 0.8, metal = 0) => track(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }));
  const brass = std(C.trim, 0.3, 0.9);

  /* ---------- street & sidewalk ---------- */
  const paving = track(tex(256, 256, (g) => {
    g.fillStyle = '#c2b1a6'; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(60,40,40,0.25)'; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256);
    for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.05})`; g.fillRect(Math.random() * 256, Math.random() * 256, 3, 3); }
  }));
  paving.wrapS = paving.wrapT = THREE.RepeatWrapping; paving.repeat.set(16, 5);
  const walk = new THREE.Mesh(track(new THREE.PlaneGeometry(40, 7)), track(new THREE.MeshStandardMaterial({ map: paving, roughness: 0.55, metalness: 0.05 })));
  walk.rotation.x = -Math.PI / 2; walk.position.set(0, 0, 3.5);
  const road = new THREE.Mesh(track(new THREE.PlaneGeometry(60, 30)), std('#2b2426', 0.6));
  road.rotation.x = -Math.PI / 2; road.position.set(0, -0.12, 22);
  const curb = new THREE.Mesh(track(new THREE.BoxGeometry(40, 0.14, 0.3)), std('#9d918b'));
  curb.position.set(0, -0.05, 7);
  scene.add(walk, road, curb);

  /* ---------- neighbouring buildings and a starry sky ---------- */
  const litWin = track(new THREE.MeshBasicMaterial({ color: '#ffd9a8', toneMapped: false }));
  const darkWin = track(new THREE.MeshBasicMaterial({ color: '#3a2a3a' }));
  const winGeo = track(new THREE.PlaneGeometry(0.7, 1.0));
  for (const [x, w, h, col] of [[-11.2, 8, 8.5, '#2e1f2b'], [11.4, 8, 7.2, '#35232e'], [-19, 8, 11, '#271a26'], [19.5, 8, 9.5, '#2b1d29']] as [number, number, number, string][]) {
    const b = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, 6)), std(col, 0.95));
    b.position.set(x, h / 2, -3.2);
    scene.add(b);
    let k = 0;
    for (let yy = 1.6; yy < h - 0.8; yy += 1.7) for (let xx = -w / 2 + 1; xx < w / 2 - 0.6; xx += 1.5) {
      const wm = new THREE.Mesh(winGeo, (k++ * 7) % 5 < 2 ? litWin : darkWin);
      wm.position.set(x + xx, yy, -0.18);
      scene.add(wm);
    }
  }
  {
    const n = 420, sp = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { sp[i * 3] = (Math.random() - 0.5) * 120; sp[i * 3 + 1] = 9 + Math.random() * 40; sp[i * 3 + 2] = -40 - Math.random() * 10; }
    const sg = track(new THREE.BufferGeometry()); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    const stars = new THREE.Points(sg, track(new THREE.PointsMaterial({ color: '#ffffff', size: 0.16, sizeAttenuation: true, fog: false, transparent: true, opacity: 0.85 })));
    scene.add(stars);
  }

  /* ---------- facade with door + two display windows ---------- */
  const shape = new THREE.Shape();
  shape.moveTo(-7, 0); shape.lineTo(7, 0); shape.lineTo(7, 5.6); shape.lineTo(-7, 5.6); shape.lineTo(-7, 0);
  const door = new THREE.Path();
  door.moveTo(-0.85, 0); door.lineTo(-0.85, 2.35); door.absarc(0, 2.35, 0.85, Math.PI, 0, true); door.lineTo(0.85, 0); door.lineTo(-0.85, 0);
  shape.holes.push(door);
  const winHole = (cx: number) => {
    const p = new THREE.Path();
    p.moveTo(cx - 1.45, 0.55); p.lineTo(cx + 1.45, 0.55); p.lineTo(cx + 1.45, 2.6); p.absarc(cx, 2.6, 1.45, 0, Math.PI, false); p.lineTo(cx - 1.45, 0.55);
    return p;
  };
  shape.holes.push(winHole(-3.4), winHole(3.4));
  const facadeGeo = track(new THREE.ExtrudeGeometry(shape, { depth: 0.35, bevelEnabled: false, curveSegments: 32 }));
  facadeGeo.translate(0, 0, -0.35);
  const facade = new THREE.Mesh(facadeGeo, std(C.facade, 0.85));
  scene.add(facade);

  // brass arch trims
  const trimArch = (cx: number, w: number, yTop: number, yBot: number) => {
    const r = w / 2;
    const pts: THREE.Vector3[] = [new THREE.Vector3(cx - r, yBot, 0.02)];
    for (let i = 0; i <= 24; i++) { const a = Math.PI - (i / 24) * Math.PI; pts.push(new THREE.Vector3(cx + Math.cos(a) * r, yTop + Math.sin(a) * r, 0.02)); }
    pts.push(new THREE.Vector3(cx + r, yBot, 0.02));
    scene.add(new THREE.Mesh(track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.1), 80, 0.035, 8, false)), brass));
  };
  trimArch(0, 1.7, 2.35, 0);
  trimArch(-3.4, 2.9, 2.6, 0.55);
  trimArch(3.4, 2.9, 2.6, 0.55);
  for (const cx of [-3.4, 3.4]) {
    const sill = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 0.08, 0.3)), brass);
    sill.position.set(cx, 0.53, 0.1);
    scene.add(sill);
    // glass with a faint reflection
    const glassShape = new THREE.Shape();
    glassShape.moveTo(cx - 1.45, 0.55); glassShape.lineTo(cx + 1.45, 0.55); glassShape.lineTo(cx + 1.45, 2.6); glassShape.absarc(cx, 2.6, 1.45, 0, Math.PI, false);
    const glass = new THREE.Mesh(track(new THREE.ShapeGeometry(glassShape, 24)), track(new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.2, envMapIntensity: 1.2 })));
    glass.position.z = -0.2;
    scene.add(glass);
  }

  // striped scalloped awning
  const awTex = track(tex(1024, 256, (g) => {
    for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#f6ece2' : C.wine; g.fillRect(i * 64, 0, 64, 200); }
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#f6ece2' : C.wine; g.beginPath(); g.arc(i * 64 + 32, 200, 32, 0, Math.PI); g.fill(); }
  }));
  const awning = new THREE.Mesh(track(new THREE.PlaneGeometry(13, 1.3)), track(new THREE.MeshStandardMaterial({ map: awTex, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8 })));
  awning.position.set(0, 3.95, 0.55);
  awning.rotation.x = -0.95;
  scene.add(awning);

  // signboard (logo drawn in the brand font)
  const [la, lm, lb] = o.logo;
  const signTex = track(tex(2048, 400, (g) => {
    g.fillStyle = '#f6ece2'; g.fillRect(0, 0, 2048, 400);
    g.strokeStyle = C.trim; g.lineWidth = 10; g.strokeRect(24, 24, 2000, 352);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '400 210px "Bodoni Moda", Didot, Georgia, serif';
    const wa = g.measureText(la + ' ').width, wm = g.measureText(lm).width, wb = g.measureText(' ' + lb).width;
    let x = 1024 - (wa + wm + wb) / 2;
    g.textAlign = 'left';
    g.fillStyle = '#22161a'; g.fillText(la + ' ', x, 190); x += wa;
    g.font = 'italic 400 210px "Bodoni Moda", Didot, Georgia, serif'; g.fillStyle = C.wine; g.fillText(lm, x, 190); x += wm;
    g.font = '400 210px "Bodoni Moda", Didot, Georgia, serif'; g.fillStyle = '#22161a'; g.fillText(' ' + lb, x, 190);
    g.textAlign = 'center'; g.font = '600 44px Manrope, sans-serif'; g.fillStyle = '#6f6662';
    g.fillText(`${o.street.toUpperCase()}  ·  SHAWNEE, KANSAS`, 1024, 330);
  }));
  const sign = new THREE.Mesh(track(new THREE.PlaneGeometry(6.2, 1.21)), track(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.6, emissive: '#ffffff', emissiveMap: signTex, emissiveIntensity: 0.25 })));
  sign.position.set(0, 4.85, 0.06);
  scene.add(sign);
  for (const x of [-2.6, 0, 2.6]) {
    const lamp = new THREE.Mesh(track(new THREE.SphereGeometry(0.07, 16, 12)), track(new THREE.MeshBasicMaterial({ color: '#fff1d6' })));
    lamp.position.set(x, 5.62, 0.45);
    scene.add(lamp);
  }
  const signLight = new THREE.SpotLight('#ffe7c8', 30, 6, 0.9, 0.6, 2);
  signLight.position.set(0, 5.9, 1.4); signLight.target = sign;
  scene.add(signLight);

  // street lamps + planters
  for (const x of [-6.2, 6.2]) {
    const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.07, 3.6, 12)), std('#1b1718', 0.4, 0.8));
    pole.position.set(x, 1.8, 5.6);
    const bulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.2, 20, 16)), track(new THREE.MeshBasicMaterial({ color: '#ffe2b0' })));
    bulb.position.set(x, 3.7, 5.6);
    const pl = new THREE.PointLight('#ffc98a', 9, 9, 2);
    pl.position.set(x, 3.6, 5.6);
    scene.add(pole, bulb, pl);
  }
  for (const x of [-1.75, 1.75]) {
    const pot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.19, 0.5, 24)), std('#e9ddd1', 0.7));
    pot.position.set(x, 0.275, 0.55);
    const bush = new THREE.Mesh(track(new THREE.IcosahedronGeometry(0.33, 3)), std('#4f6b45', 0.9));
    bush.position.set(x, 0.8, 0.55); bush.scale.set(1, 1.3, 1);
    scene.add(pot, bush);
  }

  /* ---------- interior ---------- */
  const floorTex = track(tex(512, 512, (g) => {
    g.fillStyle = '#9a6b4a'; g.fillRect(0, 0, 512, 512);
    const tones = ['#a8774f', '#93623f', '#b38358', '#8c5c3c', '#a06e48'];
    for (let y = -2; y < 10; y++) for (let x = -2; x < 10; x++) {
      g.save(); g.translate(x * 64 + (y % 2) * 32, y * 64); g.rotate(Math.PI / 4);
      g.fillStyle = tones[(x * 7 + y * 3 + 20) % 5]; g.fillRect(0, 0, 90, 30);
      g.strokeStyle = 'rgba(40,20,10,0.35)'; g.lineWidth = 2; g.strokeRect(0, 0, 90, 30);
      g.restore();
    }
  }));
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(5, 9);
  const floor = new THREE.Mesh(track(new THREE.PlaneGeometry(9, 15)), track(new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.45, metalness: 0.05 })));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.005, -7.3);
  const wallMat = std(C.wall, 0.95);
  const room = new THREE.Group();
  const wallL = new THREE.Mesh(track(new THREE.PlaneGeometry(15, 4.6)), wallMat); wallL.rotation.y = Math.PI / 2; wallL.position.set(-4.3, 2.3, -7.3);
  const wallR = wallL.clone(); wallR.rotation.y = -Math.PI / 2; wallR.position.x = 4.3;
  const ceil = new THREE.Mesh(track(new THREE.PlaneGeometry(9, 15)), std('#f7efe8', 1)); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 4.6, -7.3);
  const back = new THREE.Mesh(track(new THREE.PlaneGeometry(9, 4.6)), std('#e7d3c8', 0.95)); back.position.set(0, 2.3, -14.6);
  room.add(floor, wallL, wallR, ceil, back);
  // wainscot
  for (const side of [-1, 1]) {
    const w = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 1.0, 15)), std('#e2cfc2', 0.8));
    w.position.set(side * 4.27, 0.5, -7.3);
    room.add(w);
  }
  scene.add(room);

  // neon script on the back wall
  const neon = track(tex(2048, 320, (g) => {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'italic 400 150px "Bodoni Moda", Georgia, serif';
    g.shadowColor = '#ff6f9a'; g.shadowBlur = 34; g.fillStyle = '#ffd3e0';
    for (let i = 0; i < 3; i++) g.fillText('dresses for every after', 1024, 160);
  }));
  const neonMesh = new THREE.Mesh(track(new THREE.PlaneGeometry(4.4, 0.69)), track(new THREE.MeshBasicMaterial({ map: neon, transparent: true, toneMapped: false })));
  neonMesh.position.set(0, 3.95, -12.17);
  scene.add(neonMesh);
  const neonGlow = new THREE.PointLight('#ff7da3', 5, 5, 2);
  neonGlow.position.set(0, 3.9, -11.6);
  scene.add(neonGlow);

  // pendant lights
  for (const z of [-2.4, -6.4]) {
    const cord = new THREE.Mesh(track(new THREE.CylinderGeometry(0.006, 0.006, 1.1, 6)), std('#222'));
    cord.position.set(0, 4.05, z);
    const globe = new THREE.Mesh(track(new THREE.SphereGeometry(0.26, 24, 18)), track(new THREE.MeshBasicMaterial({ color: '#fff0d8' })));
    globe.position.set(0, 3.4, z);
    const pl = new THREE.PointLight(C.warm, 14, 10, 1.6);
    pl.position.set(0, 3.2, z);
    scene.add(cord, globe, pl);
  }

  /* ---------- dresses ---------- */
  const dresses: Built[] = [];
  const place = (m: Model, x: number, y: number, z: number, ry: number, opts: Parameters<typeof buildDress>[1]) => {
    const b = buildDress(m, opts);
    b.group.position.set(x, y, z);
    b.group.rotation.y = ry;
    scene.add(b.group);
    dresses.push(b);
    return b;
  };
  const res = o.mobile ? 0.35 : 0.55;

  // window displays (on forms, on little plinths, lit by spots)
  o.window.slice(0, 2).forEach((m, i) => {
    const x = i ? 3.4 : -3.4;
    const plinth = new THREE.Mesh(track(new THREE.CylinderGeometry(0.42, 0.45, 0.42, 32)), std('#f2e6dc', 0.6));
    plinth.position.set(x, 0.21, -1.05);
    scene.add(plinth);
    place(m, x, 0.42, -1.05, i ? -0.35 : 0.35, { form: true, res: o.mobile ? 0.45 : 0.7 });
    const sp = new THREE.SpotLight('#ffe2c4', 26, 5, 0.6, 0.5, 1.6);
    sp.position.set(x, 3.4, 0.4); sp.target.position.set(x, 1.3, -1.05);
    scene.add(sp, sp.target);
  });

  // racks along both walls
  const rails: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.022, 9.2, 12)), brass);
    rail.rotation.x = Math.PI / 2;
    rail.position.set(side * 3.55, 2.25, -7.0);
    rails.push(rail);
    scene.add(rail);
    for (const z of [-2.6, -7.0, -11.4]) {
      const arm = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.018, 0.75, 8)), brass);
      arm.rotation.z = Math.PI / 2;
      arm.position.set(side * 3.92, 2.25, z);
      scene.add(arm);
    }
  }
  const perSide = Math.ceil(o.racks.length / 2);
  o.racks.forEach((m, i) => {
    const side = i < perSide ? -1 : 1;
    const k = i % perSide;
    const z = -2.8 - k * (8.2 / Math.max(1, perSide - 1));
    place(m, side * 3.55, 2.25 - 1.74, z, side < 0 ? Math.PI / 2 : -Math.PI / 2, { form: false, hanger: true, res });
  });

  // velvet ottoman + rug
  const rug = new THREE.Mesh(track(new THREE.CircleGeometry(1.7, 64)), std(C.blush, 1));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.012, -6.4);
  const ott = new THREE.Mesh(track(new THREE.CylinderGeometry(0.7, 0.72, 0.42, 48)), track(new THREE.MeshPhysicalMaterial({ color: C.wine, roughness: 0.9, sheen: 1, sheenColor: new THREE.Color('#ff9fb0'), sheenRoughness: 0.5 })));
  ott.position.set(0, 0.21, -6.4);
  scene.add(rug, ott);
  const sh = contactShadow(); sh.mesh.scale.set(2, 2, 1); sh.mesh.position.set(0, 0.02, -6.4); scene.add(sh.mesh); disposables.push(sh);

  // fitting room: arch, velvet curtains, pedestal + hero dress
  const archShape = new THREE.Shape();
  archShape.moveTo(-4.3, 0); archShape.lineTo(4.3, 0); archShape.lineTo(4.3, 4.6); archShape.lineTo(-4.3, 4.6); archShape.lineTo(-4.3, 0);
  const archHole = new THREE.Path();
  archHole.moveTo(-1.4, 0); archHole.lineTo(-1.4, 2.0); archHole.absarc(0, 2.0, 1.4, Math.PI, 0, true); archHole.lineTo(1.4, 0); archHole.lineTo(-1.4, 0);
  archShape.holes.push(archHole);
  const archMesh = new THREE.Mesh(track(new THREE.ExtrudeGeometry(archShape, { depth: 0.2, bevelEnabled: false, curveSegments: 32 })), std('#e7d3c8', 0.9));
  archMesh.position.set(0, 0, -12.4);
  scene.add(archMesh);
  trimArch(0, 2.8, 2.0, 0);
  scene.children[scene.children.length - 1].position.z = -12.18;
  const alcove = new THREE.Mesh(track(new THREE.PlaneGeometry(2.9, 3.5)), std('#d9b7ad', 1));
  alcove.position.set(0, 1.75, -14.5);
  scene.add(alcove);
  const curtainGeo = track(new THREE.PlaneGeometry(0.9, 3.3, 40, 1));
  const cp = curtainGeo.attributes.position;
  for (let i = 0; i < cp.count; i++) cp.setZ(i, Math.sin(cp.getX(i) * 22) * 0.05);
  curtainGeo.computeVertexNormals();
  const velvet = track(new THREE.MeshPhysicalMaterial({ color: '#5a0f1d', roughness: 0.85, sheen: 1, sheenColor: new THREE.Color('#ff8fa0'), sheenRoughness: 0.45, side: THREE.DoubleSide }));
  for (const side of [-1, 1]) {
    const c = new THREE.Mesh(curtainGeo, velvet);
    c.position.set(side * 1.15, 1.65, -12.25);
    scene.add(c);
  }
  const ped = new THREE.Mesh(track(new THREE.CylinderGeometry(0.55, 0.6, 0.22, 48)), brass);
  ped.position.set(0, 0.11, -13.2);
  scene.add(ped);
  const hero = place(o.hero, 0, 0.22, -13.2, 0, { form: true, res: o.mobile ? 0.6 : 0.9 });
  const heroSpot = new THREE.SpotLight('#fff0e0', 40, 7, 0.55, 0.5, 1.5);
  heroSpot.position.set(0, 4.3, -11); heroSpot.target = hero.group;
  scene.add(heroSpot);

  /* ---------- camera path ---------- */
  const camera = new THREE.PerspectiveCamera(o.mobile ? 62 : 50, 1, 0.05, 80);
  // desktop opens off-centre (title on the left, shop on the right); phones open centred
  const startCam = new THREE.Vector3(0, 1.8, o.mobile ? 11.5 : 10.4);
  const startLook = new THREE.Vector3(0, 2.7, 0);
  const P = new THREE.CatmullRomCurve3([
    startCam,
    new THREE.Vector3(0, 1.7, 6.0),
    new THREE.Vector3(0, 1.6, 1.8),
    new THREE.Vector3(0, 1.6, -1.2),
    new THREE.Vector3(-0.5, 1.6, -3.8),
    new THREE.Vector3(0.3, 1.6, -6.6),
    new THREE.Vector3(0, 1.55, -9.4),
  ], false, 'catmullrom', 0.3);
  const T = new THREE.CatmullRomCurve3([
    startLook,
    new THREE.Vector3(0.2, 2.2, 0),
    new THREE.Vector3(0, 1.6, -4),
    new THREE.Vector3(-1.6, 1.5, -5),
    new THREE.Vector3(-3.2, 1.4, -5.4),
    new THREE.Vector3(2.6, 1.35, -8.6),
    new THREE.Vector3(0, 1.2, -13.2),
  ], false, 'catmullrom', 0.3);

  let progress = 0;
  let mouseX = 0, mouseY = 0;
  const lookTarget = new THREE.Vector3();
  const setProgress = (p: number) => { progress = Math.max(0, Math.min(1, p)); };
  const setPointer = (x: number, y: number) => { mouseX = x; mouseY = y; };

  let vw = 1, vh = 1;
  const resize = () => {
    const w = host.clientWidth || 1, h = host.clientHeight || 1;
    vw = w; vh = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = camera.aspect < 0.8 ? 66 : o.mobile ? 60 : 50;
    camera.updateProjectionMatrix();
  };
  resize();

  let smoothP = 0;
  const clock = new THREE.Clock();
  const frame = () => {
    const dt = Math.min(clock.getDelta(), 0.05);
    smoothP += (progress - smoothP) * Math.min(1, dt * 6);
    const p = smoothP;
    P.getPointAt(p, camera.position);
    T.getPointAt(p, lookTarget);
    camera.position.x += mouseX * 0.25;
    camera.position.y += -mouseY * 0.12;
    camera.lookAt(lookTarget);
    // lens shift: on wide screens the shop starts on the right, leaving the street on the left for the title
    const wide = !o.mobile && camera.aspect > 1.2;
    const k = Math.min(1, p / 0.24);
    const shift = wide ? (1 - k * k * (3 - 2 * k)) * 0.2 : 0;
    if (shift > 0.001) camera.setViewOffset(vw, vh, -shift * vw, 0, vw, vh);
    else if (camera.view?.enabled) camera.clearViewOffset();
    hero.group.rotation.y += dt * 0.5;
    renderer.render(scene, camera);
  };

  return {
    setProgress,
    setPointer,
    resize,
    frame,
    dispose: () => {
      dresses.forEach((d) => d.dispose());
      disposables.forEach((d) => d.dispose());
      envRT.dispose(); pmrem.dispose(); renderer.dispose(); cv.remove();
    },
  };
}

// Graphite 3D objects, taken from the Graphite skill (Final Phase, MIT) and rebuilt to render on demand.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const clamp = (x) => Math.max(0, Math.min(1, x));
const eOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
const eIO = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eBack = (x, s = 1.6) => { x = clamp(x); const c = s + 1; return 1 + c * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
const lerp = (a, b, p) => a + (b - a) * p;
const R = 1024;
const canvas = document.createElement('canvas'); canvas.width = R; canvas.height = R;
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(R, R, false);
renderer.setClearColor(0x000000, 0);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const key = new THREE.DirectionalLight(0xffffff, 1.6);
key.position.set(-3, 5, 7);
scene.add(key, new THREE.HemisphereLight(0xffffff, 0x3a3a3a, 0.45));
const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
camera.position.set(0, 0, 12);
camera.lookAt(0, 0, 0);

const M = {
  chrome: new THREE.MeshPhysicalMaterial({ color: 0xe2e2e2, metalness: 1, roughness: 0.16 }),
  satin: new THREE.MeshPhysicalMaterial({ color: 0x9c9c9c, metalness: 0.9, roughness: 0.36 }),
  graphite: new THREE.MeshPhysicalMaterial({ color: 0x2c2c2c, metalness: 0.65, roughness: 0.3, clearcoat: 0.6 }),
  paper: new THREE.MeshPhysicalMaterial({ color: 0xf0f0f0, roughness: 0.6, clearcoat: 0.25 }),
  white: new THREE.MeshPhysicalMaterial({ color: 0xf4f4f4, roughness: 0.28, clearcoat: 0.8 }),
  grey: new THREE.MeshPhysicalMaterial({ color: 0x8a8a8a, roughness: 0.25, clearcoat: 1 }),
  dark: new THREE.MeshPhysicalMaterial({ color: 0x1c1c1c, roughness: 0.22, clearcoat: 1, metalness: 0.1 }),
  black: new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.5 }),
  string: new THREE.MeshStandardMaterial({ color: 0x3a3a3a, roughness: 0.8 }),
};

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return { tex, c, g };
}
function decal(w, h, px, draw, basic) {
  const ct = canvasTex(px, Math.round(px * h / w), draw);
  const mat = basic
    ? new THREE.MeshBasicMaterial({ map: ct.tex, transparent: true, toneMapped: false })
    : new THREE.MeshStandardMaterial({ map: ct.tex, transparent: true, roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -2 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.userData.ct = ct;
  return m;
}
function rrect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
const F = (wgt, px) => `${wgt} ${px}px PJS`;

// -- price tag ("$$$", "FREE")
function makeTag(label, small) {
  const grp = new THREE.Group(), body = new THREE.Group();
  const w = 1.7, h = 2.5, cut = 0.48, hy = 0.86;
  const s = new THREE.Shape();
  s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2 - cut); s.lineTo(w / 2 - cut, h / 2);
  s.lineTo(-w / 2 + cut, h / 2); s.lineTo(-w / 2, h / 2 - cut); s.closePath();
  const hole = new THREE.Path(); hole.absarc(0, hy, 0.13, 0, Math.PI * 2, true); s.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.03, bevelSegments: 4, curveSegments: 32 });
  geo.translate(0, 0, -0.025);
  body.add(new THREE.Mesh(geo, M.paper));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.032, 16, 48), M.chrome);
  ring.position.set(0, hy, 0.05); body.add(ring);
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.016, 8, 64), M.string);
  loop.rotation.y = Math.PI / 2; loop.position.set(0, hy + 0.3, 0); body.add(loop);
  const d = decal(w * 0.92, h * 0.66, 600, (g, cw, ch) => {
    g.strokeStyle = '#2b2b2b'; g.lineWidth = 6; g.setLineDash([18, 12]);
    rrect(g, 14, 14, cw - 28, ch - 28, 22); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#6a6a6a'; g.font = F(700, 52); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(small, cw / 2, ch * 0.2);
    g.fillStyle = '#151515'; g.font = F(800, label.length > 3 ? 190 : 230);
    g.fillText(label, cw / 2, ch * 0.58);
  });
  d.position.set(0, -0.32, 0.06); body.add(d);
  body.position.y = -hy;                 // pivot on the hole so it swings
  grp.add(body);
  grp.userData.anim = (a) => {
    const e = eBack(a / 0.45, 1.3);
    grp.position.y = lerp(1.3, 0.8, e);              // drops a little, inside the 3D layer (never clipped by its edge)
    grp.scale.setScalar(lerp(0.82, 1, eOut(a / 0.3)));
    grp.rotation.z = 0.42 * Math.exp(-a * 1.6) * Math.sin(a * 5.2) + 0.03 * Math.sin(a * 1.1);
    grp.rotation.y = -0.32 + 0.2 * Math.sin(a * 1.3);
    grp.rotation.x = 0.06;
  };
  return grp;
}

// -- flip calendar ("spending months")
function makeCalendar() {
  const grp = new THREE.Group();
  const board = new THREE.Mesh(new RoundedBoxGeometry(2.6, 2.8, 0.16, 4, 0.07), M.graphite);
  board.position.set(0, -0.05, -0.14); grp.add(board);
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const pages = [];
  const N = months.length;
  for (let k = 0; k < N; k++) {
    const ct = canvasTex(512, 512, (g, cw, ch) => {
      g.fillStyle = '#f3f3f3'; g.fillRect(0, 0, cw, ch);
      g.fillStyle = '#2a2a2a'; g.fillRect(0, 0, cw, 92);
      g.fillStyle = '#d0d0d0'; g.font = F(700, 36); g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('MONTH ' + (k + 1), cw / 2, 50);
      g.fillStyle = '#141414'; g.font = F(800, 150); g.fillText(months[k], cw / 2, 228);
      g.fillStyle = '#9a9a9a';
      for (let i = 0; i < 28; i++) { const x = 70 + (i % 7) * 62, y = 345 + Math.floor(i / 7) * 40; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); }
    });
    const geo = new THREE.PlaneGeometry(2.3, 2.3); geo.translate(0, -1.15, 0);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: ct.tex, roughness: 0.7, side: THREE.DoubleSide, transparent: true }));
    m.position.set(0, 1.15, 0.01 + (N - k) * 0.006);
    grp.add(m); pages.push(m);
  }
  for (let i = 0; i < 7; i++) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.026, 12, 32), M.chrome);
    r.rotation.y = Math.PI / 2; r.position.set(-0.96 + i * 0.32, 1.16, 0.06); grp.add(r);
  }
  const flipAt = (k) => 0.22 + 1.5 * Math.pow((k + 1) / N, 0.75);   // faster and faster, like months going by
  grp.userData.anim = (a) => {
    const e = eBack(a / 0.42, 1.3);
    grp.position.y = lerp(-0.7, 0.05, e);
    grp.scale.setScalar(lerp(0.85, 1, e));
    grp.rotation.x = -0.14; grp.rotation.y = 0.26 - 0.08 * Math.sin(a * 1.1);
    pages.forEach((p, k) => {
      if (k === N - 1) { p.rotation.x = 0; p.visible = true; return; }
      const f = flipAt(k), q = clamp((a - f) / 0.24), qq = q * q;
      p.position.y = 1.15 - 1.6 * qq;
      p.position.z = 0.01 + (N - k) * 0.006 + 0.9 * q;
      p.rotation.x = 0.55 * q;
      p.rotation.z = (k % 2 ? 1 : -1) * 0.5 * qq;
      p.material.opacity = 1 - clamp((q - 0.45) / 0.55);
      p.visible = q < 0.999;
    });
  };
  grp.userData.flips = Array.from({ length: N - 1 }, (_, k) => flipAt(k));
  return grp;
}

// -- phone with a view counter ("millions of views")
function makePhone() {
  const grp = new THREE.Group();
  grp.add(new THREE.Mesh(new RoundedBoxGeometry(1.42, 2.86, 0.13, 6, 0.2), M.graphite));
  const scr = decal(1.3, 2.74, 420, () => {}, true);
  scr.position.z = 0.068; grp.add(scr);
  const { g, c, tex } = scr.userData.ct;
  const draw = (n) => {
    const cw = c.width, ch = c.height;
    g.clearRect(0, 0, cw, ch);
    g.save(); rrect(g, 0, 0, cw, ch, 46); g.clip();
    g.fillStyle = '#0c0c0c'; g.fillRect(0, 0, cw, ch);
    const gr = g.createLinearGradient(0, 70, 0, 470); gr.addColorStop(0, '#5a5a5a'); gr.addColorStop(1, '#1d1d1d');
    g.fillStyle = gr; rrect(g, 24, 70, cw - 48, 400, 26); g.fill();
    g.fillStyle = '#0f0f0f';                     // pines on the thumbnail
    for (let i = 0; i < 7; i++) { const x = 40 + i * 58, hh = 120 + (i * 37) % 90; g.beginPath(); g.moveTo(x, 470); g.lineTo(x + 30, 470 - hh); g.lineTo(x + 60, 470); g.fill(); }
    g.fillStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 18;
    g.beginPath(); g.ellipse(cw * 0.42, 220, 9, 6, 0, 0, 7); g.ellipse(cw * 0.52, 220, 9, 6, 0, 0, 7); g.fill(); g.shadowBlur = 0;
    g.fillStyle = 'rgba(255,255,255,0.92)'; g.beginPath(); g.arc(cw / 2, 330, 46, 0, 7); g.fill();
    g.fillStyle = '#111'; g.beginPath(); g.moveTo(cw / 2 - 14, 306); g.lineTo(cw / 2 + 24, 330); g.lineTo(cw / 2 - 14, 354); g.fill();
    g.fillStyle = '#fff'; g.font = F(800, 64); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(Math.round(n).toLocaleString('en-US'), cw / 2, 560);
    g.fillStyle = '#9a9a9a'; g.font = F(700, 34); g.fillText('views', cw / 2, 616);
    g.fillStyle = '#3a3a3a'; rrect(g, 40, 680, cw - 80, 10, 5); g.fill();
    g.fillStyle = '#e5e5e5'; rrect(g, 40, 680, (cw - 80) * Math.min(1, n / 4.8e6), 10, 5); g.fill();
    g.fillStyle = '#2a2a2a';
    for (let i = 0; i < 3; i++) { rrect(g, 40 + i * 118, 730, 104, 130, 14); g.fill(); }
    g.restore();
    tex.needsUpdate = true;
  };
  grp.userData.anim = (a) => {
    const e = eBack(a / 0.45, 1.2);
    grp.position.y = lerp(-1.0, 0.0, e);
    grp.scale.setScalar(lerp(0.85, 1, e));
    grp.rotation.y = lerp(-0.75, -0.22, eOut(a / 0.8)) + 0.05 * Math.sin(a * 1.4);
    grp.rotation.x = 0.1; grp.rotation.z = 0.06;
    draw(4.8e6 * eOut(clamp((a - 0.12) / 1.45)));
  };
  return grp;
}

// -- three app tiles ("tell Claude")
function makeTiles() {
  const grp = new THREE.Group();
  const mk = (mat, sz, dep, rad, drawFn, x, z, ry) => {
    const t = new THREE.Group();
    t.add(new THREE.Mesh(new RoundedBoxGeometry(sz, sz, dep, 6, rad), mat));
    const d = decal(sz * 0.98, sz * 0.98, 400, drawFn); d.position.z = dep / 2 + 0.004; t.add(d);
    t.position.set(x, 0, z); t.rotation.y = ry; t.userData.base = { x, z, ry };
    grp.add(t); return t;
  };
  const spark = (g, cw) => {           // a soft 12-ray spark
    g.translate(cw / 2, cw / 2); g.strokeStyle = '#fff'; g.lineCap = 'round';
    for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.lineWidth = i % 2 ? 22 : 30; g.beginPath(); g.moveTo(0, 22); g.lineTo(0, i % 2 ? 118 : 150); g.stroke(); }
  };
  const threeD = (g, cw) => {
    g.strokeStyle = '#111'; g.lineWidth = 22; rrect(g, 40, 40, cw - 80, cw - 80, 26); g.stroke();
    g.fillStyle = '#111'; g.font = F(800, 170); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('3D', cw / 2, cw / 2 + 8);
  };
  const play = (g, cw) => {
    g.fillStyle = '#efefef'; g.beginPath(); g.moveTo(cw * 0.37, cw * 0.27); g.lineTo(cw * 0.74, cw * 0.5); g.lineTo(cw * 0.37, cw * 0.73); g.closePath();
    g.lineJoin = 'round'; g.lineWidth = 34; g.strokeStyle = '#efefef'; g.stroke(); g.fill();
  };
  const A = mk(M.grey, 1.25, 0.4, 0.3, spark, -1.18, 0.0, 0.22);
  const B = mk(M.white, 1.3, 0.7, 0.08, threeD, 0.0, 0.45, 0.0);
  const C = mk(M.dark, 1.25, 0.4, 0.3, play, 1.18, 0.0, -0.22);
  B.position.y = 0.32;
  const tiles = [A, B, C];
  grp.userData.anim = (a) => {
    tiles.forEach((t, i) => {
      const q = a - i * 0.09, e = eBack(q / 0.36, 2.0);
      t.visible = q > 0;
      t.scale.setScalar(Math.max(0.001, lerp(0.4, 1, e)));
      t.position.y = (i === 1 ? 0.32 : 0) + 0.05 * Math.sin(a * 2 + i);
      t.rotation.y = t.userData.base.ry + 0.06 * Math.sin(a * 1.2 + i);
      t.rotation.x = -0.12;
    });
    grp.rotation.y = 0.05 * Math.sin(a * 0.8);
  };
  return grp;
}

// -- chrome alarm clock ("go to sleep, wake up")
function makeClock(ringAge) {
  const grp = new THREE.Group(), body = new THREE.Group();
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.62, 96), M.chrome);
  cyl.rotation.x = Math.PI / 2; body.add(cyl);
  const bez = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.075, 20, 96), M.chrome);
  bez.position.z = 0.31; body.add(bez);
  const dial = decal(1.96, 1.96, 900, (g, cw) => {
    const c = cw / 2;
    const gr = g.createRadialGradient(c, c, 0, c, c, c); gr.addColorStop(0, '#fbfbfb'); gr.addColorStop(0.85, '#ececec'); gr.addColorStop(1, '#cfcfcf');
    g.fillStyle = gr; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill();
    g.fillStyle = '#1a1a1a';
    for (let i = 0; i < 60; i++) { const an = i / 60 * Math.PI * 2; const r1 = c * 0.9, r2 = i % 5 ? c * 0.86 : c * 0.8;
      g.save(); g.translate(c, c); g.rotate(an); g.fillRect(-(i % 5 ? 2 : 5), -r1, i % 5 ? 4 : 10, r1 - r2); g.restore(); }
    g.font = F(700, 96); g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) { const an = i / 12 * Math.PI * 2; g.fillText(String(i), c + Math.sin(an) * c * 0.64, c - Math.cos(an) * c * 0.64 + 4); }
    g.fillStyle = '#777'; for (let i = 0; i < 60; i++) { const an = i / 60 * Math.PI * 2; g.beginPath(); g.arc(c + Math.sin(an) * c * 0.42, c - Math.cos(an) * c * 0.42, 3, 0, 7); g.fill(); }
  });
  dial.material.transparent = false; dial.material.alphaTest = 0.5;
  dial.position.z = 0.312; body.add(dial);
  const hand = (w, l, back, mat, z) => { const g2 = new THREE.BoxGeometry(w, l, 0.025); g2.translate(0, l / 2 - back, 0); const m = new THREE.Mesh(g2, mat); m.position.z = z; body.add(m); return m; };
  const hH = hand(0.085, 0.58, 0.08, M.black, 0.34), hM = hand(0.06, 0.84, 0.1, M.black, 0.355), hS = hand(0.02, 0.9, 0.18, M.satin, 0.37);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 24), M.chrome); cap.rotation.x = Math.PI / 2; cap.position.z = 0.38; body.add(cap);
  const bellGeo = new THREE.SphereGeometry(0.46, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2);
  [-1, 1].forEach((sd) => {
    const b = new THREE.Mesh(bellGeo, M.chrome); b.position.set(sd * 0.62, 0.98, -0.06); b.rotation.z = -sd * 0.6; body.add(b);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), M.chrome); knob.position.set(sd * 0.9, 1.36, -0.06); body.add(knob);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.5, 16), M.chrome); leg.position.set(sd * 0.62, -1.06, -0.05); leg.rotation.z = sd * 0.55; body.add(leg);
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), M.chrome); foot.position.set(sd * 0.76, -1.28, -0.05); body.add(foot);
  });
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 14, 48, Math.PI), M.chrome); handle.position.set(0, 1.08, -0.22); body.add(handle);
  const hammer = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.32, 12), M.satin); hammer.position.set(0, 1.25, 0.0); body.add(hammer);
  grp.add(body);
  grp.userData.anim = (a) => {
    const e = eBack(a / 0.45, 1.2);
    grp.position.y = lerp(-0.9, -0.05, e);
    grp.scale.setScalar(lerp(0.86, 1, e));
    grp.rotation.y = -0.32 + 0.05 * Math.sin(a * 1.1); grp.rotation.x = 0.08;
    const spin = eIO((a - 0.25) / (ringAge - 0.35));         // the night goes by: 11:00 pm to 7:00 am
    const hours = 11 + 8 * spin;
    hM.rotation.z = -Math.PI * 2 * (hours % 1);
    hH.rotation.z = -Math.PI * 2 * ((hours % 12) / 12);
    hS.rotation.z = -Math.PI * 2 * (a * 0.9 + 60 * 8 * spin);
    const r = a - ringAge;                                   // then it rings
    const env = r > 0 ? Math.exp(-r * 1.7) * clamp(r / 0.05) : 0;
    body.rotation.z = 0.075 * env * Math.sin(r * 2 * Math.PI * 22);
    body.position.x = 0.03 * env * Math.sin(r * 2 * Math.PI * 31);
    hammer.rotation.z = 0.6 * env * Math.sin(r * 2 * Math.PI * 22);
  };
  return grp;
}

// -- metal card ("your subscription")
function makeCard() {
  const grp = new THREE.Group();
  grp.add(new THREE.Mesh(new RoundedBoxGeometry(3.1, 1.95, 0.05, 4, 0.14), M.satin));
  const d = decal(3.04, 1.9, 900, (g, cw, ch) => {
    const gr = g.createLinearGradient(0, 0, cw, ch); gr.addColorStop(0, 'rgba(40,40,40,0.85)'); gr.addColorStop(1, 'rgba(15,15,15,0.95)');
    g.fillStyle = gr; rrect(g, 0, 0, cw, ch, 44); g.fill();
    const cg = g.createLinearGradient(80, 200, 220, 320); cg.addColorStop(0, '#e9e9e9'); cg.addColorStop(1, '#9d9d9d');
    g.fillStyle = cg; rrect(g, 80, 200, 150, 116, 18); g.fill();
    g.strokeStyle = '#6d6d6d'; g.lineWidth = 3; [235, 258, 281].forEach((y) => { g.beginPath(); g.moveTo(80, y); g.lineTo(230, y); g.stroke(); });
    g.beginPath(); g.moveTo(155, 200); g.lineTo(155, 316); g.stroke();
    g.strokeStyle = '#d8d8d8'; g.lineWidth = 7; g.lineCap = 'round';
    [26, 46, 66].forEach((r) => { g.beginPath(); g.arc(270, 258, r, -0.7, 0.7); g.stroke(); });
    g.fillStyle = '#ededed'; g.font = F(700, 64); g.textBaseline = 'middle';
    g.fillText('••••  ••••  4092', 80, 410);
    g.fillStyle = '#a8a8a8'; g.font = F(700, 34); g.fillText('MONTHLY PLAN', 80, 500);
    g.globalAlpha = 0.85; g.fillStyle = '#bdbdbd'; g.beginPath(); g.arc(cw - 175, ch - 90, 48, 0, 7); g.fill();
    g.fillStyle = '#6f6f6f'; g.beginPath(); g.arc(cw - 115, ch - 90, 48, 0, 7); g.fill(); g.globalAlpha = 1;
  });
  d.position.z = 0.03; grp.add(d);
  grp.userData.anim = (a) => {
    const e = eOut(a / 0.55);
    grp.rotation.y = lerp(1.25, -0.28, e) + 0.05 * Math.sin(a * 1.2);
    grp.rotation.x = lerp(0.55, 0.22, e);
    grp.rotation.z = lerp(-0.25, 0.08, e);
    grp.position.y = lerp(-0.8, 0.0, eBack(a / 0.5, 1.2));
    grp.scale.setScalar(lerp(0.8, 1, e));
  };
  return grp;
}

// -- the Eyeshine tile: a black glossy icon with two eyes in the pines
function makeEyes() {
  const grp = new THREE.Group();
  grp.add(new THREE.Mesh(new RoundedBoxGeometry(2.25, 2.25, 0.55, 6, 0.46), M.dark));
  const d = decal(2.12, 2.12, 640, () => {}, true);
  d.position.z = 0.278; grp.add(d);
  const { g, c, tex } = d.userData.ct;
  const draw = (open) => {
    const cw = c.width;
    g.clearRect(0, 0, cw, cw);
    g.save(); rrect(g, 0, 0, cw, cw, 150); g.clip();
    const gr = g.createLinearGradient(0, 0, 0, cw); gr.addColorStop(0, '#242424'); gr.addColorStop(1, '#060606');
    g.fillStyle = gr; g.fillRect(0, 0, cw, cw);
    g.fillStyle = '#2c2c2c';
    for (let i = -1; i < 9; i++) { const x = i * 78, hh = 170 + ((i * 53) % 4 + 4) % 4 * 45; g.beginPath(); g.moveTo(x, cw); g.lineTo(x + 45, cw - hh); g.lineTo(x + 90, cw); g.fill(); }
    g.fillStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 34;
    const ey = cw * 0.44, oy = Math.max(0.06, open);
    [cw * 0.38, cw * 0.62].forEach((x) => { g.beginPath(); g.ellipse(x, ey, 50, 38 * oy, 0, 0, 7); g.fill(); });
    g.shadowBlur = 0; g.restore();
    tex.needsUpdate = true;
  };
  let last = -1;
  grp.userData.anim = (a) => {
    const e = eBack(a / 0.4, 1.8);
    grp.scale.setScalar(Math.max(0.001, lerp(0.5, 1, e)));
    grp.position.y = 0.05 * Math.sin(a * 2);
    grp.rotation.y = -0.26 + 0.1 * Math.sin(a * 1.1); grp.rotation.x = -0.08;
    const b = a - 0.95, open = b > 0 && b < 0.2 ? Math.abs(1 - b / 0.1) : 1;   // one blink
    const glow = clamp((a - 0.15) / 0.3);
    const key2 = Math.round(open * 50) + Math.round(glow * 20) * 100;
    if (key2 !== last) { draw(open * glow); last = key2; }
  };
  return grp;
}

/* ------------------------------------------------------------------ build, then register the timeline */
const cache = {};
const wrap = (inner, k) => { const o = new THREE.Group(); o.add(inner); o.scale.setScalar(k); o.userData.anim = inner.userData.anim; return o; };
export async function init() {
  const faces = [['PJS', '/fonts/plusjakartasans.woff2', '200 800'], ['Kaushan', '/fonts/kaushanscript.woff2', '400'], ['Brush', '/fonts/caveatbrush.woff2', '400']];
  await Promise.all(faces.map(async ([n, u, w]) => { const f = new FontFace(n, `url(${u})`, { weight: w }); await f.load(); document.fonts.add(f); }));
  await Promise.all([document.fonts.load(F(800, 50)), document.fonts.load(F(700, 50)), document.fonts.load('50px Kaushan'), document.fonts.load('50px Brush')]);
}
export function getObject(name, o = {}) {
  const key = [name, o.big || '', o.small || '', o.ring || ''].join('|');
  if (cache[key]) return cache[key];
  const ring = +o.ring || 1.4;
  const o3 = name === 'tag' ? wrap(makeTag(o.big || '$$$', o.small || 'PRICE'), 1.3)
    : name === 'free' ? wrap(makeTag(o.big || 'FREE', o.small || 'NEW SKILL'), 1.3)
    : name === 'calendar' ? wrap(makeCalendar(), 1.02)
    : name === 'phone' ? wrap(makePhone(), 1.42)
    : name === 'tiles' ? wrap(makeTiles(), 1.18)
    : name === 'clock' ? wrap(makeClock(ring), 1.14)
    : name === 'card' ? wrap(makeCard(), 1.15)
    : wrap(makeEyes(), 1.1);
  o3.visible = false; scene.add(o3); cache[key] = o3; return o3;
}
export function renderObject(name, age, o) {
  Object.values(cache).forEach((x) => { x.visible = false; });
  const obj = getObject(name, o); obj.visible = true; obj.userData.anim(Math.max(0, age));
  renderer.render(scene, camera); return canvas;
}

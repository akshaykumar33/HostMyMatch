// The opening scene's objects, built from code: no model files to download, and every colour can follow the theme.
import * as THREE from "three/webgpu";
import { abs, float, mix, normalWorld, sin, smoothstep, uniform, uv, vec3 } from "three/tsl";

/** Colours the theme can change while the scene runs, without rebuilding a shader. */
export const palette = () => ({
  feather: uniform(new THREE.Color("#ffffff")),
  tip: uniform(new THREE.Color("#ff786f")),
  band: uniform(new THREE.Color("#79dcc0")),
  cloudLight: uniform(new THREE.Color("#ffffff")),
  cloudShade: uniform(new THREE.Color("#a99bff")),
});
export type Palette = ReturnType<typeof palette>;

const FEATHERS = 16;

/** One feather blade: narrow at the stem, widest near the top, rounded tip, slightly cupped. */
function bladeGeometry() {
  const g = new THREE.PlaneGeometry(1, 1, 8, 20);
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 2;
    const v = p.getY(i) + 0.5;
    const body = 0.35 + 0.65 * Math.min(1, v / 0.7);
    const tip = v > 0.78 ? Math.sqrt(Math.max(0, 1 - ((v - 0.78) / 0.22) ** 2)) : 1;
    p.setXYZ(i, u * 0.31 * body * tip, v * 1.75, -0.09 * u * u * body);
  }
  g.computeVertexNormals();
  return g;
}

/** A shuttlecock about four units long, pointing down its own y axis. */
export function shuttlecock(c: Palette) {
  const group = new THREE.Group();

  const blade = new THREE.MeshPhysicalNodeMaterial({ side: THREE.DoubleSide, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3 });
  const across = abs(uv().x.sub(0.5)).mul(2);
  const barbs = sin(uv().y.mul(150).sub(across.mul(26))).mul(0.035).add(0.985);
  const tint = mix(c.feather, c.tip, smoothstep(0.3, 1, uv().y));
  blade.colorNode = tint.mul(barbs);
  blade.emissiveNode = tint.mul(0.16);
  const stem = new THREE.MeshStandardNodeMaterial({ color: "#fffaf0", roughness: 0.5 });

  const blades = new THREE.InstancedMesh(bladeGeometry(), blade, FEATHERS);
  const stems = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.014, 0.034, 2.75, 8), stem, FEATHERS);
  const pivot = new THREE.Object3D();
  const part = new THREE.Object3D();
  pivot.add(part);
  const lean = Math.atan(0.86 / 2.6);
  for (let i = 0; i < FEATHERS; i++) {
    pivot.rotation.y = (i / FEATHERS) * Math.PI * 2;
    part.rotation.set(lean, 0, 0);
    part.position.set(0, -1 + 1.375 * Math.cos(lean), 0.44 + 1.375 * Math.sin(lean));
    pivot.updateMatrixWorld(true);
    stems.setMatrixAt(i, part.matrixWorld);
    // Each blade is turned a little, so neighbours overlap like a fan.
    part.rotation.set(lean, 0.3, 0, "YXZ");
    part.position.set(0, -1 + 1.02 * Math.cos(lean), 0.455 + 1.02 * Math.sin(lean));
    pivot.updateMatrixWorld(true);
    blades.setMatrixAt(i, part.matrixWorld);
  }
  group.add(blades, stems);

  for (const [t, tube] of [[0.55, 0.022], [1, 0.022]] as const) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.44 + 0.86 * (t / 2.6) + 0.01, tube, 8, 64), stem);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -1 + t;
    group.add(ring);
  }

  const cork = new THREE.MeshPhysicalNodeMaterial({ color: "#fff6e4", roughness: 0.55, clearcoat: 0.35 });
  const profile = [new THREE.Vector2(0, -1.72)];
  for (let a = 1; a <= 12; a++) profile.push(new THREE.Vector2(0.5 * Math.sin((a / 12) * Math.PI * 0.5), -1.22 - 0.5 * Math.cos((a / 12) * Math.PI * 0.5)));
  profile.push(new THREE.Vector2(0.49, -0.97), new THREE.Vector2(0.44, -0.92), new THREE.Vector2(0, -0.92));
  group.add(new THREE.Mesh(new THREE.LatheGeometry(profile, 64), cork));
  const ribbon = new THREE.MeshPhysicalNodeMaterial({ roughness: 0.3, clearcoat: 1 });
  ribbon.colorNode = c.band;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.508, 0.512, 0.15, 64, 1, true), ribbon);
  band.position.y = -1.07;
  group.add(band);
  return group;
}

/** A gold cup, about two and a half units tall, standing on y = 0. */
export function trophy() {
  const group = new THREE.Group();
  const gold = new THREE.MeshPhysicalNodeMaterial({ color: "#ffc23d", metalness: 1, roughness: 0.24, clearcoat: 0.6, side: THREE.DoubleSide, emissive: "#b36200", emissiveIntensity: 0.38 });
  const dark = new THREE.MeshPhysicalNodeMaterial({ color: "#25244f", roughness: 0.35, clearcoat: 0.8 });
  const cup = [[0.1, 0.5], [0.3, 0.54], [0.12, 0.66], [0.1, 0.88], [0.18, 1], [0.48, 1.18], [0.68, 1.5], [0.76, 1.95], [0.8, 2.3], [0.85, 2.34], [0.8, 2.37], [0.73, 2.3], [0.66, 1.9], [0.5, 1.45], [0, 1.25]] as const;
  const curve = new THREE.SplineCurve(cup.map(([x, y]) => new THREE.Vector2(x, y)));
  group.add(new THREE.Mesh(new THREE.LatheGeometry(curve.getPoints(70), 72), gold));
  for (const side of [-1, 1]) {
    const path = new THREE.CatmullRomCurve3([[0.72, 2.12], [1.08, 2.16], [1.2, 1.82], [1, 1.45], [0.58, 1.34]].map(([x, y]) => new THREE.Vector3(side * x!, y!, 0)));
    group.add(new THREE.Mesh(new THREE.TubeGeometry(path, 40, 0.07, 12), gold));
  }
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.58, 0.5, 48), dark);
  base.position.y = 0.25;
  const star = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.12 : 0.27;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    if (i) star.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else star.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const badge = new THREE.Mesh(new THREE.ExtrudeGeometry(star, { depth: 0.05, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3 }), new THREE.MeshStandardNodeMaterial({ color: "#fff3cf", roughness: 0.3 }));
  badge.position.set(0, 1.85, 0.72);
  group.add(base, badge);
  return group;
}

/** A pair of boxing gloves, about three units wide, fists up. */
export function gloves() {
  const pair = new THREE.Group();
  const leather = new THREE.MeshPhysicalNodeMaterial({ color: "#f0453f", roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.2 });
  const trim = new THREE.MeshPhysicalNodeMaterial({ color: "#fff8f2", roughness: 0.5 });
  const ball = new THREE.SphereGeometry(1, 40, 32);
  const cuff = new THREE.CylinderGeometry(0.47, 0.56, 0.62, 40);
  const strap = new THREE.CylinderGeometry(0.53, 0.55, 0.24, 40);
  const rim = new THREE.TorusGeometry(0.55, 0.05, 10, 40);
  for (const side of [-1, 1]) {
    const glove = new THREE.Group();
    const add = (geometry: THREE.BufferGeometry, material: THREE.Material, at: [number, number, number], size: [number, number, number] = [1, 1, 1], turn: [number, number, number] = [0, 0, 0]) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(...at);
      mesh.scale.set(...size);
      mesh.rotation.set(...turn);
      glove.add(mesh);
    };
    add(ball, leather, [0, 0.62, 0], [0.8, 0.82, 0.68]);
    add(ball, leather, [0, 0.2, 0], [0.64, 0.6, 0.58]);
    // The thumbs face each other, as on a real pair.
    add(ball, leather, [-side * 0.62, 0.4, 0.28], [0.27, 0.5, 0.29], [0, 0, side * 0.22]);
    add(cuff, leather, [0, -0.42, 0]);
    add(strap, trim, [0, -0.38, 0]);
    add(rim, trim, [0, -0.73, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
    glove.position.set(side * 0.86, side * 0.14, -side * 0.15);
    glove.rotation.set(0.12, -side * 0.3, -side * 0.2);
    pair.add(glove);
  }
  return pair;
}

/** Shared by every cloud: white on top, tinted underneath, no light needed. */
export function cloudMaterial(c: Palette) {
  const m = new THREE.MeshBasicNodeMaterial();
  const lit = normalWorld.dot(vec3(-0.25, 0.9, 0.35).normalize()).mul(0.5).add(0.5);
  m.colorNode = mix(c.cloudShade, c.cloudLight, smoothstep(float(0.05), float(0.72), lit));
  return m;
}

const PUFFS = [[0, 0, 0, 1], [-1.05, -0.2, 0.05, 0.74], [1.1, -0.16, 0, 0.8], [-0.5, 0.42, -0.25, 0.74], [0.55, 0.38, -0.2, 0.68], [-1.8, -0.42, 0, 0.46], [1.88, -0.42, 0.05, 0.5]] as const;

export function cloud(material: THREE.Material, smiling = false) {
  const group = new THREE.Group();
  const puffs = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 40, 28), material, PUFFS.length);
  const at = new THREE.Object3D();
  PUFFS.forEach(([x, y, z, r], i) => {
    at.position.set(x, y, z);
    at.scale.setScalar(r);
    at.updateMatrix();
    puffs.setMatrixAt(i, at.matrix);
  });
  group.add(puffs);
  if (smiling) {
    const ink = new THREE.MeshBasicNodeMaterial({ color: "#202044" });
    const blush = new THREE.MeshBasicNodeMaterial({ color: "#ffb0aa" });
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), ink);
      eye.position.set(side * 0.33, 0.02, 0.95);
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), blush);
      cheek.scale.set(1, 0.7, 0.3);
      cheek.position.set(side * 0.56, -0.16, 0.86);
      group.add(eye, cheek);
    }
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.032, 10, 24, Math.PI), ink);
    smile.rotation.z = Math.PI;
    smile.position.set(0, -0.06, 1);
    group.add(smile);
  }
  return group;
}

/** Soft boxes for the gold and the lacquer to reflect. */
export function studio() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#efe4ff");
  const panel = (color: string, strength: number, w: number, h: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicNodeMaterial({ color: new THREE.Color(color).multiplyScalar(strength), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    scene.add(m);
  };
  panel("#ffffff", 5, 6, 6, 0, 8, 2);
  panel("#fff0d8", 4, 3, 8, -7, 2, 5);
  panel("#ffd0ca", 2.5, 3, 7, 7, 1, 4);
  panel("#2b2670", 1, 14, 6, 0, -7, 0);
  return scene;
}

// The opening scene: a shuttlecock in flight among clouds. Runs on WebGPU where the browser has it and on
// WebGL 2 elsewhere (ADR-0011). Loaded on demand, so nothing here is in the first download.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three/webgpu";
import { cloud, cloudMaterial, gloves, palette, shuttlecock, studio, trophy } from "./models";

gsap.registerPlugin(ScrollTrigger);

/** Lets the page answer a tap or a scroll between two heavy steps. */
const breathe = () => new Promise<void>((done) => setTimeout(done));

const DEPTH = 12;
const FOV = 35;

// Cloud places: [x, y] as a share of half the view, z in units, size. Phones use their own, shorter list.
// None may sit behind the sentence or the buttons: white text on a white cloud cannot be read.
type Place = readonly [x: number, y: number, z: number, size: number];
const WIDE: readonly Place[] = [[0.4, -0.66, 0, 0.98], [0.86, 0, -3, 0.5], [0.14, 0.5, -4, 0.42]];
const TALL: readonly Place[] = [[-0.08, -0.66, 0, 0.44], [-0.95, -0.3, -3, 0.28]];

export interface HeroScene { backend: "webgpu" | "webgl"; pause: (on: boolean) => void; dispose: () => void }

export async function startHero(canvas: HTMLCanvasElement, hero: HTMLElement): Promise<HeroScene> {
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const renderer = new THREE.WebGPURenderer({ canvas, antialias: true, alpha: true });
  await renderer.init();
  const backend = (renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend ? "webgpu" : "webgl";

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  await breathe();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = studio();
  const environment = pmrem.fromScene(room, 0.03);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.85;
  await breathe();
  const sun = new THREE.DirectionalLight("#ffffff", 2.1);
  sun.position.set(-4, 7, 6);
  scene.add(sun);

  const colors = palette();
  const shuttle = new THREE.Group();
  const spin = shuttlecock(colors);
  shuttle.add(spin);
  const cup = trophy();
  const fists = gloves();
  const mist = cloudMaterial(colors);
  const clouds = WIDE.map((_, i) => cloud(mist, i === 0));
  scene.add(shuttle, cup, fists, ...clouds);

  const confetti = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 12, 10), new THREE.MeshStandardNodeMaterial({ roughness: 0.4 }), 14);
  const dot = new THREE.Object3D();
  const shades = ["#ffffff", "#ff786f", "#79dcc0", "#ffb938", "#a99bff"].map((s) => new THREE.Color(s));
  const seeded = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  for (let i = 0; i < confetti.count; i++) {
    dot.position.set((seeded(i + 1) - 0.5) * 7 + 4, (seeded(i + 200) - 0.5) * 7, -1 - seeded(i + 400) * 6);
    dot.scale.setScalar(0.4 + seeded(i + 600) * 1.1);
    dot.updateMatrix();
    confetti.setMatrixAt(i, dot.matrix);
    confetti.setColorAt(i, shades[i % shades.length]!);
  }
  scene.add(confetti);

  // ---------- layout: everything is placed by share of the view, so phones get their own composition ----------
  let halfW = 1, halfH = 1, tall = false;
  let effort: "full" | "light" | "still" = "full";
  function resize() {
    const { clientWidth: w, clientHeight: h } = hero;
    if (!w || !h) return;
    tall = w < 1024 && w / h < 1.1;
    renderer.setPixelRatio(Math.min(devicePixelRatio, effort === "full" ? (w < 768 ? 1.5 : 1.75) : 1));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    halfH = DEPTH * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    halfW = halfH * camera.aspect;
    draw(performance.now());
  }

  // ---------- theme ----------
  function dress() {
    const css = getComputedStyle(document.documentElement);
    const read = (name: string) => css.getPropertyValue(name).trim();
    const violet = document.documentElement.dataset.theme === "violet";
    colors.tip.value.set(violet ? "#ff786f" : read("--field-mark"));
    colors.band.value.set(violet ? "#79dcc0" : read("--field-mark"));
    if (violet) colors.cloudShade.value.set("#a99bff").lerp(new THREE.Color("#ffffff"), 0.15);
    else colors.cloudShade.value.set(read("--field")).lerp(new THREE.Color("#ffffff"), 0.45);
    draw(performance.now());
  }

  // ---------- frame ----------
  const flight = { progress: 0 };
  const pointer = { x: 0, y: 0 };
  const eased = { x: 0, y: 0 };
  let ready = false;
  function draw(now: number) {
    if (!ready) return;
    const t = still.matches ? 0 : now / 1000;
    const p = flight.progress;
    eased.x += (pointer.x - eased.x) * 0.05;
    eased.y += (pointer.y - eased.y) * 0.05;
    camera.position.set(eased.x * 0.5, eased.y * 0.3 - p * 0.6, DEPTH - p * 2.2);
    camera.lookAt(0, -p * 0.4, 0);

    const size = tall ? Math.min(0.32, halfW * 0.18) : Math.min(0.66, halfW * 0.095);
    const [sx, sy] = tall ? [0.62, -0.2] : [0.64, 0.44];
    // Scrolling sends it up and away, as a clear would fly.
    shuttle.position.set((sx + p * 0.5) * halfW, (sy + Math.sin(p * Math.PI * 0.6) * 0.7) * halfH + Math.sin(t * 0.9) * 0.1, 2 + p * 2.5);
    shuttle.rotation.set(0.42 + Math.sin(t * 0.7) * 0.05 - p * 0.5, 0.15, -0.95 + Math.sin(t * 0.5) * 0.05 - p * 1.3);
    shuttle.scale.setScalar(size);
    spin.rotation.y = t * 0.35 + p * 5;

    const places = tall ? TALL : WIDE;
    clouds.forEach((c, i) => {
      const place = places[i];
      c.visible = !!place;
      if (!place) return;
      const [x, y, z, s] = place;
      const away = x < 0 ? -1 : 1;
      c.position.set(x * halfW + Math.sin(t * 0.25 + i * 1.7) * 0.14 + away * p * 1.6, y * halfH + Math.sin(t * 0.5 + i) * 0.06 + p * 0.5, z);
      c.scale.setScalar(s);
      c.rotation.y = i === 0 ? Math.sin(t * 0.4) * 0.12 : i * 0.8;
      if (i === 0) {
        cup.position.set(c.position.x, c.position.y + s * 1, c.position.z);
        cup.scale.setScalar(s * 0.92);
        cup.rotation.y = Math.sin(t * 0.45) * 0.45;
      }
    });
    // A slow one-two: the pair rocks as if warming up. Phones leave it out, to keep the small screen calm.
    fists.visible = !tall;
    fists.position.set(0.7 * halfW - p * 0.8, -0.5 * halfH + Math.sin(t * 1.1) * 0.07 + p * 1.2, 1);
    fists.rotation.set(0, Math.sin(t * 0.8) * 0.3, Math.sin(t * 1.1) * 0.06 - p * 0.5);
    fists.scale.setScalar(Math.min(0.46, halfW * 0.065));
    confetti.rotation.z = t * 0.01;
    confetti.position.y = Math.sin(t * 0.2) * 0.2 + p * 1.5;
    renderer.render(scene, camera);
  }

  // ---------- run only while it can be seen and movement is welcome ----------
  let visible = true, paused = false;
  let frames = 0, since = 0, last = 0;
  /** On a device that cannot keep up, draw fewer pixels; if that is not enough, stop moving. Judged every two seconds. */
  function tick(now: number) {
    draw(now);
    // A long gap is a tab that was hidden, not a slow device.
    if (frames === 0 || now - last > 1000) { frames = 0; since = now; }
    last = now;
    if (now - since < 2000) { frames++; return; }
    const pace = (now - since) / frames;
    frames = 0;
    if (pace < (effort === "full" ? 28 : 45)) return;
    effort = effort === "full" ? "light" : "still";
    resize();
    run();
  }
  const run = () => {
    if (!ready) return;
    const moving = visible && !paused && !still.matches && effort !== "still";
    frames = 0;
    void renderer.setAnimationLoop(moving ? tick : null);
    if (!moving) draw(performance.now());
  };
  const seen = new IntersectionObserver(([e]) => { visible = e!.isIntersecting; run(); });
  seen.observe(hero);
  const sized = new ResizeObserver(resize);
  sized.observe(hero);
  const themed = new MutationObserver(dress);
  themed.observe(document.documentElement, { attributeFilter: ["data-theme", "data-mode"] });
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    pointer.x = (e.clientX / innerWidth) * 2 - 1;
    pointer.y = 1 - (e.clientY / innerHeight) * 2;
  };
  addEventListener("pointermove", onPointer, { passive: true });
  still.addEventListener("change", run);

  const media = gsap.matchMedia();
  media.add("(prefers-reduced-motion: no-preference)", () => {
    gsap.timeline({ scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 } })
      .to(flight, { progress: 1, ease: "none", duration: 1 }, 0);
    return () => { flight.progress = 0; };
  });

  // Shaders are built piece by piece before the first frame, so starting up never freezes the page for long.
  resize();
  dress();
  for (const part of [shuttle, cup, fists, clouds[0]!, confetti]) {
    await breathe();
    await renderer.compileAsync(part, camera, scene);
  }
  ready = true;
  run();

  return {
    backend,
    pause(on) { paused = on; run(); },
    dispose() {
      media.revert();
      seen.disconnect();
      sized.disconnect();
      themed.disconnect();
      removeEventListener("pointermove", onPointer);
      still.removeEventListener("change", run);
      void renderer.setAnimationLoop(null);
      for (const root of [scene, room]) root.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      });
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}

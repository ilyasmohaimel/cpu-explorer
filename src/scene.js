import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import {
  CSS2DRenderer,
  CSS2DObject,
} from "three/addons/renderers/CSS2DRenderer.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { colors } from "./data.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const coreLayout = {
  l1i: [-2.7, -2.7, 2.3, 1.2],
  fetch: [-2.7, -1.05, 2.3, 1.55],
  decode: [-0.05, -1.05, 2.2, 1.55],
  branch: [-0.05, -2.7, 2.2, 1.2],
  registers: [2.55, -2.05, 2.35, 2.5],
  alu: [-0.05, 1.05, 2.2, 1.65],
  lsu: [2.55, 1.05, 2.35, 1.65],
  l1d: [2.55, 2.95, 2.35, 1.25],
  l2: [-1.4, 2.95, 4.9, 1.25],
  tlb: [-2.7, 1.05, 2.3, 1.65],
  clock: [0, 4.05, 7.4, 0.48],
};
const roleFor = {
  l1i: "storage",
  l1d: "storage",
  l2: "storage",
  fetch: "data",
  decode: "control",
  branch: "control",
  registers: "storage",
  alu: "data",
  lsu: "compute",
  tlb: "control",
  clock: "control",
};
const shortNames = {
  l1i: "L1 instruction",
  fetch: "Fetch",
  decode: "Decode",
  branch: "Branch predictor",
  registers: "Registers",
  alu: "Integer ALU",
  lsu: "Load / store",
  l1d: "L1 data",
  l2: "L2 cache",
  tlb: "TLB",
  clock: "Clock distribution",
};
export function createScene(host, { onSelect, onError }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#e7eef3");
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    // Retain the last frame for browser screenshots and surface refreshes.
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  host.append(renderer.domElement);
  renderer.domElement.setAttribute(
    "aria-label",
    "Interactive CPU model. Drag to rotate and scroll to zoom. Use the component list for keyboard selection.",
  );
  const labels = new CSS2DRenderer();
  labels.domElement.className = "model-labels";
  host.append(labels.domElement);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.09;
  controls.minDistance = 9;
  controls.maxDistance = 38;
  controls.maxPolarAngle = Math.PI * 0.81;
  controls.enablePan = true;
  controls.mouseButtons = {
    LEFT: THREE.MOUSE.ROTATE,
    MIDDLE: THREE.MOUSE.DOLLY,
    RIGHT: THREE.MOUSE.PAN,
  };
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRoom = new RoomEnvironment();
  const env = pmrem.fromScene(envRoom, 0.04);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.55;
  envRoom.dispose();
  pmrem.dispose();
  scene.add(new THREE.HemisphereLight("#eef6ff", "#5e6976", 1.1));
  const sun = new THREE.DirectionalLight("#fff7e8", 2.8);
  sun.position.set(-6, 14, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -11,
    right: 11,
    top: 11,
    bottom: -11,
    near: 1,
    far: 40,
  });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 4;
  scene.add(sun);
  const fill = new THREE.DirectionalLight("#b5d6fa", 1.0);
  fill.position.set(9, 5, -8);
  scene.add(fill);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.ShadowMaterial({ opacity: 0.13 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.58;
  floor.receiveShadow = true;
  scene.add(floor);
  const root = new THREE.Group();
  root.name = "Educational CPU";
  scene.add(root);
  const packageGroup = new THREE.Group();
  packageGroup.name = "CPU package";
  root.add(packageGroup);
  const base = new THREE.Group();
  base.name = "Package substrate and contacts";
  packageGroup.add(base);
  const die = new THREE.Group();
  die.name = "Silicon die and functional regions";
  die.position.y = 0.39;
  packageGroup.add(die);
  const thermal = new THREE.Group();
  thermal.name = "Thermal interface";
  packageGroup.add(thermal);
  const lid = new THREE.Group();
  lid.name = "Heat spreader";
  packageGroup.add(lid);
  const core = new THREE.Group();
  core.name = "Core 0 detailed datapath";
  core.visible = false;
  root.add(core);
  const targets = {},
    meshes = [],
    labelObjects = [];
  const materials = new Set(),
    geometries = new Set(),
    textures = new Set();
  function mat(color, metal = 0.25, rough = 0.45) {
    const m = new THREE.MeshStandardMaterial({
      color,
      metalness: metal,
      roughness: rough,
    });
    materials.add(m);
    return m;
  }
  const gold = mat("#c99a49", 0.82, 0.26),
    copper = mat("#bb8039", 0.8, 0.33),
    silicon = mat("#253747", 0.72, 0.27),
    silver = mat("#c2c9cb", 0.85, 0.3),
    pcb = mat("#1e5852", 0.35, 0.5),
    ink = mat("#112b36", 0.4, 0.5);
  function box(parent, w, h, d, x, y, z, material, id, rounded = false) {
    const g = rounded
      ? new RoundedBoxGeometry(w, h, d, 2, Math.min(0.07, h * 0.24))
      : new THREE.BoxGeometry(w, h, d);
    geometries.add(g);
    const mesh = new THREE.Mesh(g, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (id) {
      mesh.userData.component = id;
      meshes.push(mesh);
    }
    parent.add(mesh);
    return mesh;
  }
  function register(id, obj) {
    targets[id] = obj;
    obj.userData.component = id;
    return obj;
  }
  function batch(parent, items, material) {
    const parts = items.map(([x, y, z, w, h, d]) =>
      new THREE.BoxGeometry(w, h, d).translate(x, y, z),
    );
    const geo = mergeGeometries(parts);
    parts.forEach((p) => p.dispose());
    geometries.add(geo);
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  function route(parent, points, material = copper, r = 0.025) {
    const curve = new THREE.CurvePath();
    for (let j = 1; j < points.length; j++)
      curve.add(new THREE.LineCurve3(points[j - 1], points[j]));
    const geo = new THREE.TubeGeometry(
      curve,
      Math.max(2, points.length * 4),
      r,
      4,
      false,
    );
    geometries.add(geo);
    const mesh = new THREE.Mesh(geo, material);
    parent.add(mesh);
    return curve;
  }
  function label(parent, text, x, y, z, id) {
    const el = document.createElement("button");
    el.className = "model-label";
    el.textContent = text;
    el.setAttribute("aria-label", `Inspect ${text}`);
    el.addEventListener("click", () => onSelect(id));
    const obj = new CSS2DObject(el);
    obj.position.set(x, y, z);
    parent.add(obj);
    labelObjects.push(obj);
    return obj;
  }
  function inscription(parent, text, x, y, z, w, d, color = "#e8d9b8") {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 160;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = color;
    ctx.font = "500 68px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 512, 80);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    textures.add(tex);
    const material = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
    });
    materials.add(material);
    const geo = new THREE.PlaneGeometry(w, d);
    geometries.add(geo);
    const plane = new THREE.Mesh(geo, material);
    plane.rotation.x = -Math.PI / 2;
    plane.position.set(x, y, z);
    parent.add(plane);
  }
  register(
    "substrate",
    box(base, 11.4, 0.35, 11.4, 0, -0.04, 0, pcb, "substrate", true),
  );
  box(base, 11.35, 0.04, 11.35, 0, -0.235, 0, gold);
  box(base, 11.25, 0.07, 11.25, 0, -0.29, 0, pcb);
  const contacts = [],
    vias = [],
    traces = [];
  for (let x = -5.1; x <= 5.11; x += 0.38)
    for (let z = -5.1; z <= 5.11; z += 0.38) {
      if (Math.abs(x) > 1.4 || Math.abs(z) > 1.4)
        contacts.push([x, -0.35, z, 0.24, 0.035, 0.24]);
    }
  batch(base, contacts, gold);
  for (let k = 0; k < 36; k++) {
    const t = -5.22 + k * 0.298;
    for (const sign of [-1, 1]) {
      vias.push(
        [t, 0.155, sign * 5.23, 0.13, 0.025, 0.15],
        [sign * 5.23, 0.155, t, 0.15, 0.025, 0.13],
      );
    }
  }
  batch(base, vias, gold);
  for (let j = 0; j < 32; j++) {
    const p = -4.65 + j * 0.3;
    for (const s of [-1, 1])
      traces.push(
        [p, 0.148, s * 4.5, 0.022, 0.014, 1.12],
        [s * 4.5, 0.148, p, 1.12, 0.014, 0.022],
      );
  }
  batch(base, traces, copper);
  for (let s = 0; s < 4; s++)
    for (let j = 0; j < 14; j++) {
      const group = new THREE.Group();
      group.rotation.y = (s * Math.PI) / 2;
      base.add(group);
      const x = -4.4 + j * 0.67,
        z = 4.69;
      box(
        group,
        0.3,
        0.17,
        0.19,
        x,
        0.24,
        z,
        mat(j % 3 === 0 ? "#b1aaa0" : "#394047", 0.55, 0.45),
        undefined,
        true,
      );
      box(group, 0.065, 0.18, 0.2, x - 0.14, 0.24, z, silver);
      box(group, 0.065, 0.18, 0.2, x + 0.14, 0.24, z, silver);
    }
  register(
    "silicon",
    box(die, 8.45, 0.23, 8.65, 0, 0.04, 0, silicon, "silicon", true),
  );
  box(die, 8.55, 0.035, 8.75, 0, -0.065, 0, gold);
  function tileRegion(parent, id, x, z, w, d, color, detail = 1) {
    const group = register(id, new THREE.Group());
    group.name = id;
    group.position.set(x, 0.19, z);
    parent.add(group);
    const material = mat(color, 0.55, 0.37);
    const main = box(group, w, 0.18, d, 0, 0, 0, material, id, true);
    group._main = main;
    const tiles = [],
      ridges = [],
      pitch = detail === 2 ? 0.125 : 0.18;
    for (let xx = -w / 2 + 0.12; xx < w / 2 - 0.08; xx += pitch)
      for (let zz = -d / 2 + 0.12; zz < d / 2 - 0.08; zz += pitch) {
        const n = Math.abs(Math.sin(xx * 42 + zz * 65));
        tiles.push([
          xx,
          0.115,
          zz,
          pitch * 0.77,
          0.035 + n * 0.025,
          pitch * 0.78,
        ]);
      }
    batch(
      group,
      tiles,
      mat(new THREE.Color(color).multiplyScalar(0.97), 0.62, 0.35),
    );
    for (let xx = -w / 2 + 0.24; xx < w / 2; xx += 0.48)
      ridges.push([xx, 0.16, 0, 0.016, 0.012, d * 0.92]);
    if (ridges.length) batch(group, ridges, copper);
    return group;
  }
  for (let i = 0; i < 4; i++) {
    const x = i % 2 === 0 ? -1.96 : 1.96,
      z = i < 2 ? -2.02 : 1.52;
    const group = tileRegion(die, `core${i}`, x, z, 3.45, 2.62, "#287798", 2);
    // Distinct subregions break the core into logic, local cache and register banks.
    const bars = [];
    for (let row = 0; row < 5; row++)
      bars.push([1.16, 0.19, -0.93 + row * 0.43, 0.7, 0.12, 0.31]);
    batch(group, bars, mat("#647cac", 0.55, 0.35));
    const blocks = [];
    for (let col = 0; col < 3; col++)
      blocks.push([-0.95 + col * 0.57, 0.18, -0.76, 0.43, 0.08, 0.76]);
    batch(group, blocks, mat("#5cbbc0", 0.55, 0.38));
    for (let t = 0; t < 5; t++)
      route(
        group,
        [V(-1.4, 0.215, -0.3 + t * 0.18), V(0.65, 0.215, -0.3 + t * 0.18)],
        copper,
        0.008,
      );
  }
  const dieClock = tileRegion(die, "clock", 0, -3.63, 7.35, 0.28, "#8a78a8", 1);
  tileRegion(die, "l3", 0, -0.25, 7.35, 0.62, "#8172b2", 2);
  tileRegion(die, "memory", 1.95, 3.43, 3.37, 0.72, "#71939a", 1);
  tileRegion(die, "io", -1.96, 3.43, 3.45, 0.72, "#65748d", 1);
  const fabric = register("fabric", new THREE.Group());
  die.add(fabric);
  for (let n = 0; n < 4; n++) {
    const q = 0.055 * n;
    route(
      fabric,
      [
        V(-3.85 - q, 0.25, -3.53 - q),
        V(3.85 + q, 0.25, -3.53 - q),
        V(3.85 + q, 0.25, 2.99 + q),
        V(-3.85 - q, 0.25, 2.99 + q),
        V(-3.85 - q, 0.25, -3.53 - q),
      ],
      copper,
      0.018,
    );
    route(
      fabric,
      [V(-0.11 + q, 0.25, -3.52), V(-0.11 + q, 0.25, 3.07)],
      copper,
      0.015,
    );
  }
  label(die, "Core 0", -1.96, 0.65, -2.1, "core0");
  label(die, "Shared L3 cache", 1, 0.65, -0.25, "l3");
  label(die, "Memory controller", 1.9, 0.66, 3.5, "memory");
  register(
    "thermal",
    box(
      thermal,
      8.28,
      0.055,
      8.48,
      0,
      0,
      0,
      mat("#adb0b7", 0.5, 0.48),
      "thermal",
      true,
    ),
  );
  thermal.position.y = 0.83;
  register("lid", box(lid, 9.45, 0.59, 9.45, 0, 0, 0, silver, "lid", true));
  lid.position.y = 1.25;
  box(lid, 9.68, 0.1, 9.68, 0, -0.27, 0, silver, undefined, true);
  inscription(lid, "Inside a CPU", 0, 0.302, -0.6, 5.8, 0.9, "#354653");
  inscription(
    lid,
    "Conceptual quad-core processor",
    0,
    0.303,
    0.52,
    6,
    0.67,
    "#5c6972",
  );
  inscription(
    lid,
    "Explore the silicon beneath",
    0,
    0.303,
    1.35,
    4.3,
    0.48,
    "#5c6972",
  );
  label(lid, "Heat spreader", 0, 0.62, -2.4, "lid");
  const thermalLabel = label(
    thermal,
    "Thermal interface",
    4.9,
    0.15,
    0,
    "thermal",
  );
  const siliconLabel = label(die, "Silicon die", -2, 0.4, 4.4, "silicon");
  const substrateLabel = label(
    base,
    "Package substrate",
    -3,
    0.6,
    4.8,
    "substrate",
  );
  const coreBase = box(
    core,
    9.3,
    0.22,
    9.5,
    0,
    0,
    0.35,
    silicon,
    undefined,
    true,
  );
  for (const [id, [x, z, w, d]] of Object.entries(coreLayout)) {
    const group = tileRegion(core, id, x, z, w, d, colors[roleFor[id]], 2);
    label(group, shortNames[id], 0, 0.5, 0, id);
  }
  // Core routes are didactic data paths, rather than a transistor-level netlist.
  const paths = {
    fetch: [
      [-2.7, -2.7],
      [-2.7, -1.05],
    ],
    decode: [
      [-2.7, -1.05],
      [-1.4, -1.05],
      [-0.05, -1.05],
      [1.3, -1.05],
      [1.3, -2.05],
      [2.55, -2.05],
    ],
    alu: [
      [2.55, -2.05],
      [1.3, -2.05],
      [1.3, 0.05],
      [-0.05, 0.05],
      [-0.05, 1.05],
    ],
    lsu: [
      [-0.05, 1.05],
      [2.55, 1.05],
      [2.55, 2.95],
    ],
    registers: [
      [-0.05, 1.05],
      [1.3, 1.05],
      [1.3, -2.05],
      [2.55, -2.05],
    ],
  };
  const curves = {};
  for (const [name, path] of Object.entries(paths))
    curves[name] = route(
      core,
      path.map(([x, z]) => V(x, 0.54, z)),
      mat("#cbb77f", 0.65, 0.3),
      0.025,
    );
  const pulse = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 12, 8),
    new THREE.MeshBasicMaterial({ color: "#fff0be" }),
  );
  core.add(pulse);
  pulse.visible = false;
  const pulseRing = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 12, 8),
    new THREE.MeshBasicMaterial({
      color: "#dd994a",
      transparent: true,
      opacity: 0.32,
    }),
  );
  pulse.add(pulseRing);
  const selection = new THREE.BoxHelper(coreBase, "#cf8a43");
  selection.material.depthTest = false;
  selection.renderOrder = 100;
  scene.add(selection);
  let view = "die",
    explode = 0,
    showLabels = true,
    selected = "core0",
    active = "fetch",
    running = false,
    disposed = false,
    raf = 0;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let last = 0, pulseTime = 0;
  function reset() {
    const aspect = host.clientWidth / Math.max(1, host.clientHeight);
    const factor = aspect < 1 ? 1.23 / aspect : 1;
    const distance = view === "package" ? 1.12 : view === "core" ? 1 : 1.1;
    camera.position.set(
      (view === "package" ? 11 : 9) * factor * distance,
      (view === "package" ? 9 : 12) * factor * distance,
      (view === "package" ? 15 : 13) * factor * distance,
    );
    controls.target.set(
      0,
      view === "package" ? 1.5 : view === "core" ? 0.3 : -0.4,
      0,
    );
    controls.update();
  }
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    labels.setSize(w, h);
    reset();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  resize();
  reset();
  const ray = new THREE.Raycaster(),
    pointer = new THREE.Vector2();
  let down = null;
  const onDown = (e) => {
    down = { x: e.clientX, y: e.clientY };
  };
  const onUp = (e) => {
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      (-(e.clientY - rect.top) / rect.height) * 2 + 1,
    );
    ray.setFromCamera(pointer, camera);
    const intersect = ray
      .intersectObjects((view === "core" ? core : packageGroup).children, true)
      .find((hit) => {
        let p = hit.object;
        while (p) {
          if (!p.visible) return false;
          p = p.parent;
        }
        let obj = hit.object;
        while (obj) {
          if (obj.userData.component) return true;
          obj = obj.parent;
        }
        return false;
      });
    if (intersect) {
      let obj = intersect.object;
      while (obj && !obj.userData.component) obj = obj.parent;
      if (obj) onSelect(obj.userData.component);
    }
  };
  renderer.domElement.addEventListener("pointerdown", onDown);
  renderer.domElement.addEventListener("pointerup", onUp);
  const lost = (e) => {
    e.preventDefault();
    onError(
      "The 3D graphics context was interrupted. Reload the page to restore the model. The component guide and instruction lab remain available.",
    );
  };
  renderer.domElement.addEventListener("webglcontextlost", lost);
  function update(options) {
    if (options.view && view !== options.view) {
      view = options.view;
      reset();
    }
    if (options.explode !== undefined) explode = options.explode;
    if (options.labels !== undefined) showLabels = options.labels;
    if (options.selected) selected = options.selected;
    if (options.active) active = options.active;
    if (options.running !== undefined) running = options.running;
    core.visible = view === "core";
    packageGroup.visible = view !== "core";
    lid.visible = view === "package";
    thermal.visible = view === "package";
    die.position.y = 0.39 + explode * 0.65;
    thermal.position.y = 0.83 + explode * 1.7;
    lid.position.y = 1.25 + explode * 3.1;
    for (const obj of labelObjects) {
      obj.visible = showLabels;
      if (obj.parent === die && view === "package") obj.visible = false;
    }
    substrateLabel.visible = showLabels && view === "package";
    thermalLabel.visible = showLabels && view === "package" && explode > 0.2;
    siliconLabel.visible = showLabels && view === "package" && explode > 0.2;
    for (const [id, target] of Object.entries(targets)) {
      if (target._main) {
        const m = target._main.material;
        m.emissive.set(
          id === selected
            ? "#4a2c11"
            : id === active && view === "core"
              ? "#4c2d08"
              : "#000000",
        );
        m.emissiveIntensity = 0.5;
      }
    }
  }
  function animate(now) {
    if (disposed) return;
    raf = requestAnimationFrame(animate);
    if (document.hidden) return;
    if (now - last < 1000 / 30) return;
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    if (running && !reduced.matches) pulseTime += dt * 0.48;
    controls.update();
    scene.updateMatrixWorld();
    const target =
      selected === "clock" && view !== "core" ? dieClock : targets[selected];
    let visible = !!target;
    for (let p = target; p; p = p.parent) if (!p.visible) visible = false;
    selection.visible = visible;
    if (visible) selection.setFromObject(target);
    pulse.visible = view === "core" && running;
    if (pulse.visible) {
      const curve = curves[active] || curves.fetch;
      pulse.position.copy(
        curve.getPoint(reduced.matches ? 0.5 : pulseTime % 1),
      );
    }
    renderer.render(scene, camera);
    labels.render(scene, camera);
  }
  update({});
  raf = requestAnimationFrame(animate);
  return {
    update,
    reset,
    async exportModel() {
      // Export meshes only. CSS labels and the interactive highlight are UI.
      const source = (view === "core" ? core : packageGroup).clone(true);
      const remove = [];
      source.traverse((o) => {
        if (o.isCSS2DObject) remove.push(o);
      });
      remove.forEach((o) => o.removeFromParent());
      source.name = `CPU ${view} teaching model`;
      const result = await new GLTFExporter().parseAsync(source, {
        binary: true,
        onlyVisible: true,
      });
      const blob = new Blob([result], { type: "model/gltf-binary" }),
        url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `cpu-${view}.glb`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return result.byteLength;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener("pointerdown", onDown);
      renderer.domElement.removeEventListener("pointerup", onUp);
      renderer.domElement.removeEventListener("webglcontextlost", lost);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      env.dispose();
      renderer.dispose();
      host.replaceChildren();
    },
  };
}

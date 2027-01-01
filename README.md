# Inside a CPU

An interactive 3D CPU workbench. Rotate the package, separate its physical layers, inspect the silicon, and follow a small program through a core.

## Explore

- Three views: package, exposed die, and the internal blocks of Core 0.
- Detailed geometry: substrate and underside contacts, surface capacitors, thermal interface, heat spreader, four cores, tiled cache banks, and schematic interconnects.
- 23 selectable components with explanations and technical details.
- A five-instruction RV32I example with editable operands, machine-code bits, register values, memory state, playback, single stepping, and a timeline.
- Interactive full-adder and CMOS inverter lessons, plus a memory hierarchy explanation.
- Export any view as GLB. Saved models are in `exports/`.

## Run

```sh
npm install
npm run dev -- --port 5178
```

For the production build:

```sh
npm run build
npm run preview -- --port 5179
```

The preview binds to localhost. No account, API key, or external runtime service is needed. Graphics and fonts are local. A browser with WebGL support is required for the 3D model; the explanations and instruction lab still work if graphics are unavailable.

## Model files

- `exports/cpu-die.glb`: exposed die on its package, 236 meshes.
- `exports/cpu-package-exploded.glb`: separated physical layers, 242 meshes.
- `exports/cpu-core.glb`: detailed functional core, 39 meshes.

The files contain geometry and materials. Interactive labels, explanations, and simulation controls belong to the web app. Import GLB files into a compatible 3D application. The files use illustrative units and are not manufacturing models.

## Scientific scope

This is an invented teaching architecture, not a reproduction of a commercial chip. Shapes and vertical dimensions are exaggerated. Four cores share an L3 and memory controller; each core has private L1 and L2 caches in this model. The ISA example uses 32-bit RISC-V ADDI, ADD, SW, and LW operations. It is a small instruction demonstration, not a general RISC-V emulator.

The example runs one instruction at a time through five teaching phases. It does not simulate real cycle timing, overlapping instructions, cache misses, pipeline hazards, speculation, virtual memory, coherence, interrupts, or out-of-order execution. Code begins at 0x1000 and the separate data word is at 0x0000.

References are linked in the app’s About dialog and in `docs/design.md`.

## Validation

`npm test` checks architectural updates at phase boundaries, 25 signed operand pairs, instruction encodings, and all eight full-adder input combinations. See `docs/verification.md` for browser checks, export integrity checks, and the visual review.

The UI uses React and Vite. Three.js builds the model from mesh geometry; no model-hosting service is required. Rendering is capped at 30 frames per second and pauses when the tab is hidden. Playback honors reduced-motion settings for the moving signal marker.

# Verification

## Build and logic

- Production build succeeded. Vite reports a size advisory for the Three.js chunk; this is not a build failure.
- Four Node test groups passed. These check register commits, stores and loads at phase boundaries, reset state, 25 signed operand pairs, machine encodings, and all eight full-adder input combinations.
- The browser’s complete default execution produced x1 = 7, x2 = 5, x3 = 12, memory = 12, and x4 = 12. Step was disabled at completion.
- Fast playback with operands -7 and 5 finished with memory = -2 and x4 = -2.
- Jumping to ADD and advancing to Execute selected the ALU and showed 7 + 5 = 12 before architectural write back.

## Browser checks

Used the Codex built-in browser, with no Playwright Chromium fallback. Screenshots were captured through that browser. Desktop was checked at the concept’s 1536 × 1024 dimensions and mobile at 390 × 844. Temporary viewport overrides were removed at handoff.

Verified direct mesh selection, the accessible component selector, orbiting and camera reset, all three views, exploded layers, label toggling, program stepping, playback, signed inputs, instruction selection, final register and memory values, full-adder input toggles, CMOS input switching, and the About dialog. Mobile had no horizontal document overflow. Buttons that become icons retain accessible names.

The first browser check found a missing React JSX transform; the Vite React plugin fixed it. A later development hot-reload mismatch was avoided in the final production preview. Review also corrected washed-out lighting, clipped initial framing, physical labels showing through the lid, and narrow-screen camera sizing. A render-on-demand optimization produced missing GPU surfaces in browser captures. The final renderer refreshes at a capped 30 frames per second while visible and retains the drawing buffer.

## Export checks

All three saved exports have GLB 2.0 headers with matching total lengths, nonempty mesh accessors, finite bounds, and buffer views within their binary buffer lengths.

| File | Size | Meshes | Nodes |
| --- | ---: | ---: | ---: |
| cpu-die.glb | 5,238,436 bytes | 236 | 304 |
| cpu-package-exploded.glb | 5,393,676 bytes | 242 | 312 |
| cpu-core.glb | 2,360,192 bytes | 39 | 51 |

The downloads were produced by the app’s Export 3D control. A separate Blender import was not performed.

## Concept comparison

Reference: `docs/concept.png`, generated with the built-in image generation tool. Rendered previews: `docs/desktop.jpg`, `docs/core.jpg`, `docs/package.jpg`, and `docs/mobile.jpg`. The reference and rendered images were inspected with `view_image`.

| Comparison | Evidence and resolution |
| --- | --- |
| Layout | Preserved the large left model, right inspector, and instruction lab below. The extra live state makes the lab taller than in the concept. |
| Palette | Retained the cool workbench, white panels, navy text, copper paths, blue storage, and violet control regions. Reduced renderer exposure to preserve material contrast. |
| Typography | Preserved the compact sans-serif hierarchy, quiet controls, and monospace assembly. Controls have explicit font sizes on both desktop and mobile. |
| Model treatment | Real selectable geometry replaces the concept’s raster rendering. The invented floorplan has four identifiable cores; underside contacts and top vias distinguish physical roles. |
| Labels and framing | Projected labels track the model. Removed buried labels in package view and adjusted both desktop and portrait camera distances to keep the model visible. |
| Interaction | Tabs, camera controls, labels, layer separation, exports, component selection, and instruction controls all produce real state changes. |
| Responsive behavior | The inspector and lab stack below the model on narrow screens. A component selector provides access to regions that are difficult to pick on a small canvas. |

Above-the-fold copy review: the title, subtitle, three view names, camera controls, inspector identity, instruction-lab title, and phase names match the design direction. Intentional additions are the accessible die selector, execution-step count, speed choice, editable operands, actual machine bits, memory value, and program counter. The start state says “Ready to fetch” rather than implying that an instruction already ran. “L1 cache” is split into instruction and data entries. The extra logic and memory lessons extend the requested explanation below the primary workbench.

The final composition was verified against the concept. Real geometry, accurate labels, additional teaching controls, and the taller lab are deliberate differences; this is not a claim of pixel-identical reproduction.

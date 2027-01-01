# CPU workbench design

The subject is the CPU itself. The primary surface is a large, manipulable model with a component inspector and an instruction execution lab. This is a learning tool, with no marketing section.

## Visual system

Cool workbench #f2f5f8; paper #ffffff; ink #203347; secondary #607386; copper #b87939; silicon #42879b; control violet #8172b2. Arial/Helvetica provide a compact humanist-leaning interface; a system monospace is reserved for assembly, binary data, and register values. Text is left aligned. The 3D model is the visual focus, with calm surrounding controls.

```
Header: Inside a CPU                                 About the model
View tabs                        Camera / export | Component inspector
                                                 | Component description
                   3D CPU                        | Functional inventory
                                                 | Detailed explanation
Labels / exploded-layer control                  |
Instruction lab: program | stage explanation | registers and memory
```

Review: a dark neon dashboard would compete with the silicon details. The light workbench instead makes the material, topology, and selected signal paths legible. Color indicates component roles. No decorative metrics or repeating card grid.

## Functional requirements

- Package, silicon die, and inside-core views; orbit, zoom, selection, reset.
- Exploded package layers, on/off labels, downloadable GLB geometry.
- Four conceptual cores, private L1/L2 caches, shared L3, interconnect, memory controller, I/O and clock.
- Inside core: fetch, decode, register file, ALU, load/store, split L1, branch prediction, TLB, and clock distribution.
- Educational RV32I sequence with real state updates and five named teaching phases. One instruction at a time; no claim to model physical cycle timing or a commercial CPU.
- A combinational one-bit full-adder lesson, explaining carry propagation, plus a CMOS inverter switch lesson.
- Keyboard-accessible equivalent selection, responsive layout, reduced-motion handling, graceful WebGL error.

## References

- RISC-V RV32I: https://docs.riscv.org/reference/isa/unpriv/rv32
- Intel instruction cycle: https://www.intel.com/content/www/us/en/education/k12/the-journey-inside/explore-the-curriculum/microprocessors.html
- Intel clock vs instruction throughput: https://www.intel.com/content/www/us/en/gaming/resources/cpu-clock-speed.html
- MIT Computation Structures, CMOS: https://computationstructures.org/notes/cmos/notes.html
- Intel cache and interconnect architecture example: https://www.intel.com/content/www/us/en/developer/articles/technical/xeon-processor-scalable-family-technical-overview.html

The form factor and floorplan are invented teaching geometry. Cache layout is representative, not universal. Transistors, clock routing, wiring widths, and layer thicknesses are exaggerated. The stepper serializes instruction phases and does not implement caches, hazards, speculation, address translation, coherence, or out-of-order execution. Instruction memory begins at 0x1000 and data memory at 0x0000, avoiding overlapping code and data.

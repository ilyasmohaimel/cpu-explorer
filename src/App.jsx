import { useEffect, useRef, useState } from "react";
import { Cpu, Info, X, ExternalLink } from "lucide-react";
import ModelViewer from "./ModelViewer.jsx";
import Inspector from "./Inspector.jsx";
import InstructionLab from "./InstructionLab.jsx";
import LogicLab from "./LogicLab.jsx";
import { snapshot, describe } from "./simulation.js";
export default function App() {
  const [view, setView] = useState("die"),
    [selected, setSelected] = useState("core0"),
    [ticks, setTicks] = useState(0),
    [running, setRunning] = useState(false),
    [speed, setSpeed] = useState(1000),
    [operands, setOperands] = useState([7, 5]);
  const dialog = useRef(null);
  const state = snapshot(ticks, ...operands),
    explanation = describe(state);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(
      () => setTicks((t) => Math.min(25, t + 1)),
      speed,
    );
    return () => clearInterval(timer);
  }, [running, speed]);
  useEffect(() => {
    if (ticks === 25) setRunning(false);
  }, [ticks]);
  useEffect(() => {
    if (view === "core") setSelected(explanation.active);
  }, [ticks]);
  function changeView(next) {
    setView(next);
    setSelected(
      next === "package"
        ? "lid"
        : next === "core"
          ? explanation.active
          : "core0",
    );
  }
  return (
    <>
      <header className="app-header">
        <a href="#" className="brand" aria-label="Inside a CPU home">
          <Cpu size={34} strokeWidth={1.45} />
          <span>
            <strong>Inside a CPU</strong>
            <small>Explore the hardware. Follow an instruction.</small>
          </span>
        </a>
        <button
          className="surface-button about-button"
          aria-label="About the model"
          onClick={() => dialog.current.showModal()}
        >
          <Info size={15} />
          <span>About the model</span>
        </button>
      </header>
      <main>
        <div className="workbench">
          <ModelViewer
            view={view}
            setView={changeView}
            selected={selected}
            onSelect={setSelected}
            active={explanation.active}
            running={running}
          />
          <Inspector
            selected={selected}
            onSelect={setSelected}
            view={view}
            setView={changeView}
          />
        </div>
        <InstructionLab
          state={state}
          explanation={explanation}
          ticks={ticks}
          setTicks={setTicks}
          running={running}
          setRunning={setRunning}
          speed={speed}
          setSpeed={setSpeed}
          operands={operands}
          setOperands={setOperands}
        />
        <p className="model-note">
          Conceptual architecture. Shapes, layer thicknesses, and timing are
          simplified for learning.
        </p>
        <LogicLab />
        <section className="hierarchy-section">
          <h2>Why the CPU needs a memory hierarchy</h2>
          <p>
            A core can calculate only when its operands are available. Small,
            nearby storage serves common requests; larger, more distant storage
            holds the rest.
          </p>
          <div className="memory-hierarchy">
            {[
              ["Registers", "Operands in use"],
              ["L1 cache", "Private instructions & data"],
              ["L2 cache", "More local capacity"],
              ["L3 cache", "Shared across cores"],
              ["DRAM", "Off-chip main memory"],
            ].map(([name, desc], j) => (
              <div key={name}>
                <span
                  className="hierarchy-bar"
                  style={{ width: `${32 + j * 17}%` }}
                />
                <strong>{name}</strong>
                <small>{desc}</small>
              </div>
            ))}
          </div>
          <div className="hierarchy-caption">
            <span>Generally smaller and quicker</span>
            <span>Generally larger and farther away</span>
          </div>
          <details>
            <summary>What this model leaves out</summary>
            <p>
              Modern processors may execute out of order, speculate past
              branches, issue several operations per cycle, and use different
              core types. The instruction lab deliberately serializes five
              phases. It does not simulate cache misses, pipeline hazards,
              virtual memory, interrupts, coherence, or instruction timing. Its
              separate code region starts at 0x1000; its data word is at 0x0000.
              The drawings are not a commercial die floorplan or a manufacturing
              design.
            </p>
          </details>
        </section>
      </main>
      <footer className="page-footer">
        <span>Built to explore, one layer at a time.</span>
        <a
          href="https://docs.riscv.org/reference/isa/unpriv/rv32"
          target="_blank"
          rel="noreferrer"
        >
          RISC-V instruction reference <ExternalLink size={12} />
        </a>
      </footer>
      <dialog
        ref={dialog}
        className="about-dialog"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="dialog-heading">
          <h2>About this CPU</h2>
          <button
            className="icon-button"
            aria-label="Close about the model"
            onClick={() => dialog.current.close()}
          >
            <X />
          </button>
        </div>
        <p>
          This is an interactive teaching model with four conceptual cores. It
          combines a representative package and cache hierarchy with a small
          RV32I instruction example. It does not reproduce a specific Intel,
          AMD, Arm, or RISC-V processor.
        </p>
        <h3>What you can inspect</h3>
        <p>
          Orbit the package, separate its layers, inspect the die, and explore
          Core 0. The model uses real 3D meshes. Export the current view as a
          GLB file for Blender or another compatible 3D tool.
        </p>
        <h3>How to read the animation</h3>
        <p>
          The copper pulse marks a teaching data path, not the speed of
          electricity. The instruction lab executes one instruction at a time,
          with five phases each. Its registers and data word update from the
          program’s operations. Cache behavior and physical clock cycles are not
          simulated.
        </p>
        <h3>References</h3>
        <ul>
          <li>
            <a
              href="https://docs.riscv.org/reference/isa/unpriv/rv32"
              target="_blank"
              rel="noreferrer"
            >
              RISC-V: RV32I instruction specification
            </a>
          </li>
          <li>
            <a
              href="https://www.intel.com/content/www/us/en/education/k12/the-journey-inside/explore-the-curriculum/microprocessors.html"
              target="_blank"
              rel="noreferrer"
            >
              Intel: microprocessors and instruction execution
            </a>
          </li>
          <li>
            <a
              href="https://www.intel.com/content/www/us/en/gaming/resources/cpu-clock-speed.html"
              target="_blank"
              rel="noreferrer"
            >
              Intel: clock speed and instruction throughput
            </a>
          </li>
          <li>
            <a
              href="https://computationstructures.org/notes/cmos/notes.html"
              target="_blank"
              rel="noreferrer"
            >
              MIT Computation Structures: CMOS logic
            </a>
          </li>
          <li>
            <a
              href="https://www.intel.com/content/www/us/en/developer/articles/technical/xeon-processor-scalable-family-technical-overview.html"
              target="_blank"
              rel="noreferrer"
            >
              Intel: cache and on-die interconnect example
            </a>
          </li>
        </ul>
        <p className="small-note">
          Colors describe functional groups. Physical dimensions, block heights,
          contact counts, and wiring are illustrative.
        </p>
      </dialog>
    </>
  );
}

import {
  Play,
  Pause,
  StepForward,
  RotateCcw,
  ArrowRight,
  Check,
} from "lucide-react";
import { stages } from "./data.js";
import { hex, CODE_BASE } from "./simulation.js";
export default function InstructionLab({
  state,
  explanation,
  ticks,
  setTicks,
  running,
  setRunning,
  speed,
  setSpeed,
  operands,
  setOperands,
}) {
  const { instruction: i, regs } = state;
  function operand(index, value) {
    setRunning(false);
    setTicks(0);
    setOperands((old) =>
      old.map((n, j) =>
        j === index ? Math.max(-128, Math.min(127, Number(value) || 0)) : n,
      ),
    );
  }
  return (
    <section className="instruction-lab" aria-labelledby="lab-title">
      <div className="lab-heading">
        <div>
          <h2 id="lab-title">Watch an instruction happen</h2>
          <span className="lab-progress">
            {state.done ? "Program complete" : `${ticks} of 25 teaching steps`}
          </span>
        </div>
        <div className="lab-actions">
          <label className="speed-control">
            <span className="sr-only">Playback speed</span>
            <select
              aria-label="Playback speed"
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
            >
              <option value="1800">Slow</option>
              <option value="1000">Normal</option>
              <option value="400">Fast</option>
            </select>
          </label>
          <button
            className="primary"
            onClick={() => {
              if (state.done) setTicks(0);
              setRunning(!running);
            }}
          >
            {running ? (
              <Pause size={15} />
            ) : (
              <Play size={15} fill="currentColor" />
            )}
            {running ? "Pause" : state.done ? "Replay" : "Run"}
          </button>
          <button
            className="surface-button"
            disabled={state.done}
            onClick={() => {
              setRunning(false);
              setTicks((t) => Math.min(25, t + 1));
            }}
          >
            <StepForward size={16} />
            Step
          </button>
          <button
            className="surface-button"
            aria-label="Reset program"
            onClick={() => {
              setRunning(false);
              setTicks(0);
            }}
          >
            <RotateCcw size={15} />
            <span>Reset</span>
          </button>
        </div>
      </div>
      <ol className="stage-strip" aria-label="Instruction phases">
        {stages.map((stage, j) => (
          <li
            key={stage}
            className={
              state.phase === j ? "current" : state.phase > j ? "completed" : ""
            }
          >
            {state.phase > j && <Check size={12} />}
            <span>{stage}</span>
          </li>
        ))}
      </ol>
      <div className="lab-body">
        <div className="program">
          <div className="program-label">
            <span>Program</span>
            <span>RV32I</span>
          </div>
          {state.instructions.map((ins, n) => (
            <button
              key={n}
              className={state.index === n ? "current-instruction" : ""}
              title={`Inspect this instruction, at ${hex(CODE_BASE + n * 4)}`}
              onClick={() => {
                setRunning(false);
                setTicks(n * 5 + 1);
              }}
            >
              <span>{n + 1}</span>
              <code>{ins.text}</code>
            </button>
          ))}
          <div className="operand-inputs">
            <label>
              First value
              <input
                aria-label="First value"
                type="number"
                min="-128"
                max="127"
                value={operands[0]}
                onChange={(e) => operand(0, e.target.value)}
              />
            </label>
            <label>
              Second value
              <input
                aria-label="Second value"
                type="number"
                min="-128"
                max="127"
                value={operands[1]}
                onChange={(e) => operand(1, e.target.value)}
              />
            </label>
          </div>
        </div>
        <div
          className="stage-explanation"
          aria-live={running ? "off" : "polite"}
        >
          <h3>{explanation.title}</h3>
          <p>{explanation.text}</p>
          <div className="signal-path">
            {explanation.path.map((text, j) => (
              <div className="signal-item" key={`${j}-${text}`}>
                <span className={j === 1 ? "signal-unit" : ""}>{text}</span>
                {j < 2 && <ArrowRight size={17} />}
              </div>
            ))}
          </div>
          <div className="machine-code">
            <span>Instruction bits</span>
            <code>
              {i.bits
                .toString(2)
                .padStart(32, "0")
                .match(/.{1,8}/g)
                .join(" ")}
            </code>
          </div>
        </div>
        <div className="register-panel">
          <h3>
            Registers <span>after this step</span>
          </h3>
          <div className="register-grid">
            {regs.slice(0, 5).map((value, j) => (
              <div
                key={j}
                className={
                  j === i.rd && state.phase === 4 ? "register-written" : ""
                }
              >
                <code>x{j}</code>
                <strong data-testid={`reg-${j}`}>{value}</strong>
                <span>{j === 0 ? "fixed" : hex(value)}</span>
              </div>
            ))}
          </div>
          <div className="memory-word">
            <span>Data word @ {hex(0, 4)}</span>
            <strong data-testid="memory-value">{state.memory}</strong>
          </div>
          <div className="pc-value">
            <span>Program counter</span>
            <code>{hex(state.pc, 4)}</code>
          </div>
        </div>
      </div>
      <div className="lab-footer">
        <span>
          One instruction at a time. Real processors overlap work; these steps
          are not clock cycles.
        </span>
        <label>
          Step
          <input
            type="range"
            min="0"
            max="25"
            value={ticks}
            aria-label="Instruction timeline"
            onChange={(e) => {
              setRunning(false);
              setTicks(Number(e.target.value));
            }}
          />
          <span>{ticks}/25</span>
        </label>
      </div>
    </section>
  );
}

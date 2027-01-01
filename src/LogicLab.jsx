import { useState } from "react";
import { fullAdder } from "./simulation.js";
function Bit({ name, value, onChange }) {
  return (
    <button
      className={`bit-toggle ${value ? "high" : ""}`}
      onClick={() => onChange(1 - value)}
      aria-label={`Toggle ${name}`}
      aria-pressed={!!value}
    >
      <span>{name}</span>
      <strong>{value}</strong>
    </button>
  );
}
export default function LogicLab() {
  const [a, setA] = useState(1),
    [b, setB] = useState(1),
    [carry, setCarry] = useState(0),
    [input, setInput] = useState(0);
  const output = fullAdder(a, b, carry);
  return (
    <section className="logic-section" aria-labelledby="logic-title">
      <div className="logic-intro">
        <h2 id="logic-title">From switches to arithmetic</h2>
        <p>
          Zoom below the functional blocks. Transistors make logic gates; gates
          build arithmetic and state-holding circuits.
        </p>
      </div>
      <div className="logic-columns">
        <article className="logic-demo">
          <h3>A single-bit full adder</h3>
          <p>
            Toggle the inputs. Two input bits and a carry-in produce a sum bit
            and a carry-out.
          </p>
          <div className="adder-interactive">
            <div className="bit-inputs">
              <Bit name="A" value={a} onChange={setA} />
              <Bit name="B" value={b} onChange={setB} />
              <Bit name="Carry in" value={carry} onChange={setCarry} />
            </div>
            <div className="adder-gate">
              <span>Full adder</span>
              <code>A ⊕ B ⊕ Cin</code>
              <svg
                width="60"
                height="25"
                viewBox="0 0 60 25"
                aria-hidden="true"
              >
                <path
                  d="M0 12H56M48 5L56 12 48 19"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
            <div className="bit-outputs" aria-live="polite">
              <div>
                <span>Sum</span>
                <strong>{output.sum}</strong>
              </div>
              <div>
                <span>Carry out</span>
                <strong>{output.carry}</strong>
              </div>
            </div>
          </div>
          <p className="logic-equation">
            {a} + {b} + {carry} = {a + b + carry}
            <span>
              Binary result:{" "}
              <code>
                {output.carry}
                {output.sum}
              </code>
            </span>
          </p>
          <details>
            <summary>How a 32-bit addition uses this</summary>
            <p>
              A full adder handles one bit position. Connecting the carry-out to
              the next position forms a ripple-carry adder. Faster designs
              compute carry signals in parallel. The ALU discards carry beyond
              bit 31 for a 32-bit modular result.
            </p>
          </details>
        </article>
        <article className="logic-demo">
          <h3>A CMOS inverter</h3>
          <p>
            A complementary transistor pair turns a logic 0 into 1, or a logic 1
            into 0.
          </p>
          <div className="inverter-interactive">
            <Bit name="Input" value={input} onChange={setInput} />
            <svg
              className="inverter-diagram"
              viewBox="0 0 290 155"
              role="img"
              aria-label={`CMOS inverter: input ${input}, output ${1 - input}. PMOS ${input ? "off" : "on"}, NMOS ${input ? "on" : "off"}.`}
            >
              <path
                d="M130 15V47M130 65V94M130 112V140M130 80H250M30 80H70V55H106M70 80V104H106"
                fill="none"
                stroke="#8ea0ad"
                strokeWidth="2"
              />
              <path
                d="M110 40V70M120 40V70M120 47H140M120 64H140"
                stroke={input ? "#bec9d3" : "#b87939"}
                fill="none"
                strokeWidth="4"
              />
              <circle cx="105" cy="55" r="4" fill="white" stroke="#607386" />
              <path
                d="M110 89V119M120 89V119M120 95H140M120 112H140"
                stroke={input ? "#b87939" : "#bec9d3"}
                fill="none"
                strokeWidth="4"
              />
              <path
                d="M119 140H141M123 145H137M127 150H133"
                stroke="#607386"
                strokeWidth="2"
              />
              <text x="145" y="21">
                VDD (logic 1)
              </text>
              <text x="149" y="56">
                PMOS {input ? "off" : "on"}
              </text>
              <text x="149" y="108">
                NMOS {input ? "on" : "off"}
              </text>
              <circle
                cx="250"
                cy="80"
                r="5"
                fill={input ? "#607386" : "#b87939"}
              />
            </svg>
            <div className="inverter-output" aria-live="polite">
              <span>Output</span>
              <strong>{1 - input}</strong>
            </div>
          </div>
          <p className="logic-equation">
            {input
              ? "NMOS connects the output to ground."
              : "PMOS connects the output to the supply."}
          </p>
          <details>
            <summary>Where the energy and heat come from</summary>
            <p>
              Switching charges and discharges capacitance. Dynamic power
              depends on switching activity, capacitance, voltage squared, and
              frequency. Real transistors also leak current. This is a
              simplified switch diagram, not a physical transistor
              cross-section.
            </p>
          </details>
        </article>
      </div>
    </section>
  );
}

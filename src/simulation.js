export const CODE_BASE = 0x1000;
export const hex = (n, width = 8) =>
  `0x${(n >>> 0).toString(16).padStart(width, "0")}`;
export function program(a = 7, b = 5) {
  return [
    {
      op: "ADDI",
      rd: 1,
      rs1: 0,
      imm: a,
      text: `ADDI x1, x0, ${a}`,
      bits: (((a & 0xfff) << 20) | (1 << 7) | 0x13) >>> 0,
    },
    {
      op: "ADDI",
      rd: 2,
      rs1: 0,
      imm: b,
      text: `ADDI x2, x0, ${b}`,
      bits: (((b & 0xfff) << 20) | (2 << 7) | 0x13) >>> 0,
    },
    {
      op: "ADD",
      rd: 3,
      rs1: 1,
      rs2: 2,
      text: "ADD x3, x1, x2",
      bits: 0x002081b3,
    },
    {
      op: "SW",
      rs1: 0,
      rs2: 3,
      imm: 0,
      text: "SW x3, 0(x0)",
      bits: 0x00302023,
    },
    { op: "LW", rd: 4, rs1: 0, imm: 0, text: "LW x4, 0(x0)", bits: 0x00002203 },
  ];
}
// Replay a tiny deterministic machine. Effects happen in their named phase,
// so pause, backwards scrubbing and restart always yield the same state.
export function snapshot(ticks, a = 7, b = 5) {
  const instructions = program(a, b),
    regs = Array(32).fill(0);
  let memory = 0,
    result = 0,
    lhs = 0,
    rhs = 0,
    loaded = 0;
  const steps = Math.max(0, Math.min(25, Math.trunc(ticks)));
  for (let t = 1; t <= steps; t++) {
    const i = instructions[Math.floor((t - 1) / 5)],
      phase = (t - 1) % 5;
    if (phase === 1) {
      lhs = regs[i.rs1];
      rhs = i.op === "ADD" ? regs[i.rs2] : i.imm;
    }
    if (phase === 2) result = (lhs + rhs) | 0;
    if (phase === 3 && i.op === "SW") memory = regs[i.rs2];
    if (phase === 3 && i.op === "LW") loaded = memory;
    if (phase === 4 && i.rd) regs[i.rd] = i.op === "LW" ? loaded : result;
  }
  const index = Math.max(0, Math.floor((steps - 1) / 5)),
    phase = steps === 0 ? -1 : (steps - 1) % 5;
  const instruction = instructions[index];
  const pc = CODE_BASE + Math.floor(steps / 5) * 4;
  return {
    ticks: steps,
    index,
    phase,
    instruction,
    instructions,
    regs,
    memory,
    result,
    lhs,
    rhs,
    loaded,
    pc,
    done: steps === 25,
  };
}
export function describe(s) {
  const i = s.instruction,
    address = hex(CODE_BASE + s.index * 4);
  if (s.phase < 0)
    return {
      title: "Ready to fetch",
      text: "Start with two numbers, then follow their sum into memory and back. Step advances one teaching phase. Run plays the sequence.",
      path: ["PC", "L1 instruction cache", "Instruction"],
      active: "fetch",
    };
  const values = [
    {
      title: "Fetch the next instruction",
      text: `Read the instruction at ${address}. Its machine code is ${hex(i.bits)}. The instruction cache is the nearby source of instruction bytes.`,
      path: [address, "L1 instruction cache", i.text],
      active: "fetch",
    },
    {
      title: "Decode and read operands",
      text: `Recognize ${i.op}. Read ${i.rs1 === 0 ? "x0 = 0" : `x${i.rs1} = ${s.lhs}`} ${i.op === "ADD" ? `and x${i.rs2} = ${s.rhs}` : i.op === "SW" ? `and x${i.rs2} = ${s.regs[i.rs2]} for the store` : `and select the immediate ${i.imm}`}. Control signals choose the next operation.`,
      path: [i.op, "Register file", "Control signals"],
      active: "decode",
    },
    {
      title:
        i.op === "SW" || i.op === "LW"
          ? "Calculate the data address"
          : "Compute the result",
      text:
        i.op === "SW" || i.op === "LW"
          ? `Add the base ${s.lhs} and offset ${s.rhs} to form data address ${hex(s.result)}. The ALU calculates the address; the memory value moves in the next phase.`
          : `The ALU adds ${s.lhs} and ${s.rhs}, producing ${s.result}. The result is temporary until write back updates the destination register.`,
      path: [`${s.lhs} + ${s.rhs}`, "Integer ALU", String(s.result)],
      active: "alu",
    },
    {
      title:
        i.op === "SW"
          ? "Store the result"
          : i.op === "LW"
            ? "Read the stored value"
            : "No data-memory access",
      text:
        i.op === "SW"
          ? `Write x3 = ${s.regs[3]} to the data word at ${hex(0)}. The lab now shows the store’s architectural result; real caches and store buffers can defer external DRAM writes.`
          : i.op === "LW"
            ? `Read ${s.loaded} from the data word at ${hex(0)} through the load / store path. Hold this value for the destination register.`
            : "Arithmetic does not read or write data memory here. The ALU result passes on to write back.",
      path:
        i.op === "SW"
          ? ["x3", "Data memory", String(s.memory)]
          : i.op === "LW"
            ? ["Data memory", String(s.loaded), "Load buffer"]
            : ["ALU result", "Pass through", "Write back"],
      active: i.op === "SW" || i.op === "LW" ? "lsu" : "alu",
    },
    {
      title:
        i.op === "SW" ? "Store complete" : `Write x${i.rd} = ${s.regs[i.rd]}`,
      text:
        i.op === "SW"
          ? "A store has no destination register. The program continues to the next instruction."
          : `Commit the ${i.op === "LW" ? "loaded value" : "arithmetic result"} to x${i.rd}. ${s.done ? "The program is complete: the sum has returned from memory into x4." : "The next instruction can now use this value."}`,
      path:
        i.op === "SW"
          ? ["Store complete", "PC + 4", hex(s.pc)]
          : [
              i.op === "LW" ? "Loaded value" : "ALU result",
              `x${i.rd}`,
              String(s.regs[i.rd]),
            ],
      active: "registers",
    },
  ];
  return values[s.phase];
}
export function fullAdder(a, b, carry) {
  return { sum: a ^ b ^ carry, carry: (a & b) | (carry & (a ^ b)) };
}

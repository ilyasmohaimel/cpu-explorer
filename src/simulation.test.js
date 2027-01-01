import { test } from "node:test";
import assert from "node:assert/strict";
import { snapshot, program, fullAdder, CODE_BASE } from "./simulation.js";
test("instruction effects happen only in their commit phases", () => {
  assert.equal(snapshot(4).regs[1], 0);
  assert.equal(snapshot(5).regs[1], 7);
  assert.equal(snapshot(10).regs[2], 5);
  assert.equal(snapshot(14).regs[3], 0);
  assert.equal(snapshot(15).regs[3], 12);
  assert.equal(snapshot(18).memory, 0);
  assert.equal(snapshot(19).memory, 12);
  assert.equal(snapshot(24).regs[4], 0);
  assert.equal(snapshot(25).regs[4], 12);
  assert.equal(snapshot(25).pc, CODE_BASE + 20);
});
test("signed operands, zero register, and reset are preserved", () => {
  for (const a of [-128, -1, 0, 7, 127])
    for (const b of [-128, -5, 0, 5, 127]) {
      const s = snapshot(25, a, b);
      assert.equal(s.regs[0], 0);
      assert.equal(s.regs[3], a + b);
      assert.equal(s.memory, a + b);
      assert.equal(s.regs[4], a + b);
    }
  assert.equal(snapshot(0).memory, 0);
  assert.ok(snapshot(0).regs.every((x) => x === 0));
});
test("machine words encode the displayed operands", () => {
  const p = program();
  assert.equal(p[0].bits, 0x00700093);
  assert.equal(p[1].bits, 0x00500113);
  assert.equal(program(-1)[0].bits, 0xfff00093);
});
test("full-adder truth table is correct for all eight inputs", () => {
  for (let a = 0; a < 2; a++)
    for (let b = 0; b < 2; b++)
      for (let c = 0; c < 2; c++) {
        const result = fullAdder(a, b, c);
        assert.equal(result.sum + 2 * result.carry, a + b + c);
      }
});

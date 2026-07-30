/**
 * Smoke test for VDI /calculate (no HTTP server required).
 * Run: npm run test:calculate-api
 */
import assert from 'node:assert/strict';
import { handleCalculateBody } from './calculate-api.mjs';
import { formula15Calculation, calculateVdiCop } from '../src/calculationCore.js';

const missing = handleCalculateBody({ inputs: {}, locale: 'zh' });
assert.equal(missing.ok, false);
assert.ok(missing.missingInputs.includes('targetTemperatureC'));
assert.ok(missing.missingInputs.includes('sourceTemperatureC'));

const badDelta = handleCalculateBody({
  inputs: { targetTemperatureC: 30, sourceTemperatureC: 50 },
});
assert.equal(badDelta.ok, false);
assert.equal(badDelta.missingInputs.length, 0);

const happy = handleCalculateBody({
  locale: 'en',
  inputs: { targetTemperatureC: 80, sourceTemperatureC: 30 },
});
assert.equal(happy.ok, true, happy.message);
assert.equal(happy.results.deltaTwp, 50);
assert.ok(happy.results.copHa > 0);
assert.match(happy.version, /^vdi-calculator-/);

const native = calculateVdiCop({ t_ha_aus: 80, t_ka_ein: 30 });
assert.equal(native.ok, true);
assert.ok(Math.abs(native.results.copHa - formula15Calculation(50)) < 1e-9);

console.log('test:calculate-api OK', {
  version: happy.version,
  deltaTwp: happy.results.deltaTwp,
  copHa: happy.results.copHa.toFixed(3),
});

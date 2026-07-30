/**
 * VDI 4646 formula (15) COP core (no DOM).
 * COP_HA = a * (ΔT_WP + h)^c
 */

const A = 1.448e12;
const H = 177.46;
const C = -4.946;

export function formula15Calculation(deltaTwp) {
  return A * Math.pow(deltaTwp + H, C);
}

function isFiniteNumber(v) {
  const n = Number(v);
  return Number.isFinite(n);
}

/**
 * @param {Record<string, unknown>} raw
 */
export function normalizeVdiInputs(raw) {
  const p = raw && typeof raw === 'object' && !Array.isArray(raw) ? { ...raw } : {};
  const tHaAus = p.t_ha_aus ?? p.targetTemperatureC ?? p.tHaAus ?? p.sinkTemperatureC;
  const tKaEin = p.t_ka_ein ?? p.sourceTemperatureC ?? p.tKaEin;

  return {
    t_ha_aus: tHaAus,
    t_ka_ein: tKaEin,
  };
}

/**
 * @param {Record<string, unknown>} inputs — normalized temps
 */
export function calculateVdiCop(inputs) {
  const missingInputs = [];
  const warnings = [];
  const assumptions = [
    'VDI 4646 formula (15): COP_HA = 1.448e12 × (ΔT_WP + 177.46)^(-4.946).',
    'ΔT_WP = T_HA,aus − T_KA,ein (K). Recommended: T_KA,ein ≤ 60 °C, T_HA,aus ≤ 100 °C, ΔT 10–78 K.',
  ];

  if (!isFiniteNumber(inputs.t_ha_aus)) missingInputs.push('targetTemperatureC');
  if (!isFiniteNumber(inputs.t_ka_ein)) missingInputs.push('sourceTemperatureC');

  if (missingInputs.length) {
    return { ok: false, results: null, missingInputs, warnings, assumptions };
  }

  const tHa = Number(inputs.t_ha_aus);
  const tKa = Number(inputs.t_ka_ein);
  const deltaTwp = tHa - tKa;

  if (deltaTwp <= 0) {
    return {
      ok: false,
      results: null,
      missingInputs: [],
      warnings: ['deltaT must be positive (sink temperature must exceed source temperature).'],
      assumptions,
      message: 'Invalid temperature pair: deltaT must be > 0',
    };
  }

  if (tKa < -60 || tKa > 60 || tHa < 25 || tHa > 100) {
    warnings.push('Temperatures outside VDI 4646 recommended range; result may be less accurate.');
  }
  if (deltaTwp < 10 || deltaTwp > 78) {
    warnings.push('Temperature lift outside recommended 10–78 K range.');
  }

  const copHa = formula15Calculation(deltaTwp);

  return {
    ok: true,
    results: {
      t_ha_aus: tHa,
      t_ka_ein: tKa,
      deltaTwp,
      copHa,
      cop_ha: copHa,
    },
    missingInputs: [],
    warnings,
    assumptions,
  };
}

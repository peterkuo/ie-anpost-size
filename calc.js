'use strict';

// An Post (Ireland) Domestic Mail Size, Weight & Tariff Engine
// Effective 3 February 2026 (Republic of Ireland & Northern Ireland domestic Zone 1).
// Dimensions are computed in integer millimetres (mm), weights in integer grams (g),
// and postage prices in integer euro cents (1 EUR = 100 cents) to prevent rounding drift.

const LAW_META = Object.freeze({
  region: 'IE',
  taxYear: '2026',
  effectiveFrom: '2026-02-03',
  reviewDue: '2027-02-01',
  authority: 'An Post (Ireland)',
  officialUrl: 'https://www.anpost.com/Post-Parcels/Sending/Postal-Rates'
});

const MAX_DIM_CM = 300;
const MAX_WEIGHT_G = 100000;
const VOLUMETRIC_DIVISOR = 6000; // (L_cm * W_cm * D_cm) / 6000 kg === (L_mm * W_mm * D_mm) / 6000 g

const TIERS = Object.freeze({
  letter: Object.freeze({
    id: 'letter',
    name: 'Letter / Postcard',
    shortName: 'Letter',
    maxLmm: 235,
    maxWmm: 162,
    maxDmm: 5,
    minLmm: 140,
    minWmm: 90,
    maxG: 100,
    slotLabel: '5 mm slot',
    limitsText: 'Max 23.5 × 16.2 × 0.5 cm (235 × 162 × 5 mm) · up to 100 g'
  }),
  large: Object.freeze({
    id: 'large',
    name: 'Large Envelope',
    shortName: 'Large Env',
    maxLmm: 400,
    maxWmm: 300,
    maxDmm: 25,
    minLmm: 140,
    minWmm: 90,
    maxG: 500,
    slotLabel: '25 mm slot',
    limitsText: 'Max 40.0 × 30.0 × 2.5 cm (400 × 300 × 25 mm) · up to 500 g'
  }),
  packet: Object.freeze({
    id: 'packet',
    name: 'Packet',
    shortName: 'Packet',
    maxSingleBoxMm: 600,
    maxCombinedBoxMm: 900,
    maxSingleTubeMm: 900,
    maxTubeFormulaMm: 1039, // L + 2 * Diameter < 1040 mm
    maxG: 2000,
    slotLabel: 'Packet limits',
    limitsText: 'Box: L+W+D ≤ 90.0 cm (max side 60.0 cm) · Tube: L+2D < 104.0 cm · up to 2 kg'
  }),
  parcel: Object.freeze({
    id: 'parcel',
    name: 'Parcel',
    shortName: 'Parcel',
    maxLmm: 1500,
    maxLengthPlusGirthMm: 3000,
    maxG: 20000,
    slotLabel: 'Standard parcel',
    limitsText: 'Max L 150.0 cm · L + Girth ≤ 300.0 cm · up to 20 kg'
  }),
  oversize: Object.freeze({
    id: 'oversize',
    name: 'Exceeds Standard Limits',
    shortName: 'Oversize',
    maxLmm: 1500,
    maxLengthPlusGirthMm: 3000,
    maxG: 20000,
    slotLabel: 'Out of gauge',
    limitsText: 'Exceeds An Post Standard Post max (150 cm length, 300 cm L+Girth, or 20 kg)'
  }),
  empty: Object.freeze({
    id: 'empty',
    name: 'Enter dimensions',
    shortName: 'Enter size',
    slotLabel: 'Ready',
    limitsText: 'Enter dimensions and weight in cm / g — or tap a Quick Irish Preset.'
  })
});

const PRESETS = Object.freeze({
  letter: Object.freeze({ id: 'letter', shape: 'box', l: 22.9, w: 16.2, d: 0.4, g: 45, label: 'C5 Letter' }),
  large: Object.freeze({ id: 'large', shape: 'box', l: 32.4, w: 22.9, d: 1.2, g: 220, label: 'A4 Envelope' }),
  packet: Object.freeze({ id: 'packet', shape: 'box', l: 25.0, w: 18.0, d: 10.0, g: 450, label: 'Small Box' }),
  parcel: Object.freeze({ id: 'parcel', shape: 'box', l: 38.0, w: 28.0, d: 18.0, g: 1800, label: '2 kg Parcel' }),
  tube: Object.freeze({ id: 'tube', shape: 'tube', l: 65.0, w: 8.0, d: 8.0, g: 320, label: 'Poster Tube' })
});

function parseUtcDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  if (!m) return NaN;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

function isReviewDue(nowInput = new Date()) {
  const d = nowInput instanceof Date ? nowInput : new Date(nowInput);
  if (Number.isNaN(d.getTime())) return false;
  const todayUtc = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  const dueUtc = parseUtcDate(LAW_META.reviewDue);
  return Number.isFinite(dueUtc) && todayUtc >= dueUtc;
}

function clampDimCm(val, fallback = 0) {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return Math.min(MAX_DIM_CM, Math.round(n * 10) / 10);
}

function cmToMm(cmVal) {
  return Math.max(0, Math.round(clampDimCm(cmVal, 0) * 10));
}

function clampWeightG(val, fallback = 0) {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return Math.min(MAX_WEIGHT_G, Math.round(n));
}

function formatEur(cents) {
  if (cents === null || cents === undefined || !Number.isFinite(cents)) return '—';
  return `€${(Math.round(cents) / 100).toFixed(2)}`;
}

function formatCmFromMm(mm) {
  return (mm / 10).toFixed(1);
}

function formatWeight(g) {
  const grams = Math.max(0, Math.round(g));
  if (grams >= 1000) {
    const kg = (grams / 1000).toFixed(2).replace(/\.?0+$/, '');
    return `${grams.toLocaleString('en-IE')} g (${kg} kg)`;
  }
  return `${grams.toLocaleString('en-IE')} g`;
}

function computeVolumetricGrams(lMm, wMm, dMm) {
  if (lMm <= 0 || wMm <= 0 || dMm <= 0) return 0;
  return Math.ceil((lMm * wMm * dMm) / VOLUMETRIC_DIVISOR);
}

function checkStatus(actual, limit, warnRatio = 0.9) {
  if (actual > limit) return 'fail';
  if (limit > 0 && actual >= limit * warnRatio) return 'warn';
  return 'ok';
}

function evaluateItem(input = {}) {
  const shape = input.shape === 'tube' ? 'tube' : 'box';
  const rawDims = Array.isArray(input.dimsCm) ? input.dimsCm : [input.l, input.w, input.d];
  const lInputMm = cmToMm(rawDims[0]);
  const wInputMm = cmToMm(rawDims[1]);
  const dInputMm = shape === 'tube' ? wInputMm : cmToMm(rawDims[2]);

  const sortedMm = shape === 'tube'
    ? [lInputMm, wInputMm, wInputMm]
    : [lInputMm, wInputMm, dInputMm].sort((a, b) => b - a);
  const [L, W, D] = sortedMm;

  const actualWeightG = clampWeightG(input.weightG, 0);
  const useVolumetric = input.useVolumetric !== false;
  const expressCover = Boolean(input.expressCover);

  // Volumetric weight applies when item is checked as a Parcel; for cylinder/tube use bounding box L * Dia * Dia
  const volumetricWeightG = computeVolumetricGrams(L, W, D);

  const hasPositiveSize = shape === 'tube' ? (L > 0 && W > 0) : (L > 0 && W > 0 && D > 0);
  const hasPositiveInput = hasPositiveSize && actualWeightG > 0;

  let tierId = 'parcel';
  let volumetricApplied = false;
  let billableWeightG = actualWeightG;

  if (!hasPositiveSize) {
    tierId = 'empty';
  } else if (!hasPositiveInput) {
    // Still classify by dimensions if weight is 0 so user sees live format feedback
    if (shape === 'box') {
      const fitsLetter = L <= TIERS.letter.maxLmm && W <= TIERS.letter.maxWmm && D <= TIERS.letter.maxDmm && actualWeightG <= TIERS.letter.maxG;
      const fitsLarge = L <= TIERS.large.maxLmm && W <= TIERS.large.maxWmm && D <= TIERS.large.maxDmm && actualWeightG <= TIERS.large.maxG;
      const fitsPacket = (L + W + D) <= TIERS.packet.maxCombinedBoxMm && L <= TIERS.packet.maxSingleBoxMm && actualWeightG <= TIERS.packet.maxG;
      const girth = 2 * (W + D);
      const fitsParcel = L <= TIERS.parcel.maxLmm && (L + girth) <= TIERS.parcel.maxLengthPlusGirthMm && actualWeightG <= TIERS.parcel.maxG;
      tierId = fitsLetter ? 'letter' : fitsLarge ? 'large' : fitsPacket ? 'packet' : fitsParcel ? 'parcel' : 'oversize';
    } else {
      const tubeFormula = L + 2 * W;
      const fitsPacket = L <= TIERS.packet.maxSingleTubeMm && tubeFormula < 1040 && actualWeightG <= TIERS.packet.maxG;
      const girth = Math.round(Math.PI * W);
      const fitsParcel = L <= TIERS.parcel.maxLmm && (L + girth) <= TIERS.parcel.maxLengthPlusGirthMm && actualWeightG <= TIERS.parcel.maxG;
      tierId = fitsPacket ? 'packet' : fitsParcel ? 'parcel' : 'oversize';
    }
  } else if (shape === 'box') {
    const fitsLetter = L <= TIERS.letter.maxLmm && W <= TIERS.letter.maxWmm && D <= TIERS.letter.maxDmm && actualWeightG <= TIERS.letter.maxG;
    const fitsLarge = L <= TIERS.large.maxLmm && W <= TIERS.large.maxWmm && D <= TIERS.large.maxDmm && actualWeightG <= TIERS.large.maxG;
    const fitsPacket = (L + W + D) <= TIERS.packet.maxCombinedBoxMm && L <= TIERS.packet.maxSingleBoxMm && actualWeightG <= TIERS.packet.maxG;
    const girth = 2 * (W + D);
    const parcelWeight = useVolumetric ? Math.max(actualWeightG, volumetricWeightG) : actualWeightG;
    const fitsParcel = L <= TIERS.parcel.maxLmm && (L + girth) <= TIERS.parcel.maxLengthPlusGirthMm && parcelWeight <= TIERS.parcel.maxG;

    if (fitsLetter) {
      tierId = 'letter';
    } else if (fitsLarge) {
      tierId = 'large';
    } else if (fitsPacket) {
      tierId = 'packet';
    } else if (fitsParcel) {
      tierId = 'parcel';
      if (useVolumetric && volumetricWeightG > actualWeightG) {
        billableWeightG = volumetricWeightG;
        volumetricApplied = true;
      }
    } else {
      tierId = 'oversize';
      if (useVolumetric && volumetricWeightG > actualWeightG) {
        billableWeightG = volumetricWeightG;
        volumetricApplied = true;
      }
    }
  } else {
    // Tube / Cylinder cannot be flat Letter or Large Envelope; starts at Packet
    const tubeFormula = L + 2 * W;
    const fitsPacket = L <= TIERS.packet.maxSingleTubeMm && tubeFormula < 1040 && actualWeightG <= TIERS.packet.maxG;
    const girth = Math.round(Math.PI * W);
    const parcelWeight = useVolumetric ? Math.max(actualWeightG, volumetricWeightG) : actualWeightG;
    const fitsParcel = L <= TIERS.parcel.maxLmm && (L + girth) <= TIERS.parcel.maxLengthPlusGirthMm && parcelWeight <= TIERS.parcel.maxG;

    if (fitsPacket) {
      tierId = 'packet';
    } else if (fitsParcel) {
      tierId = 'parcel';
      if (useVolumetric && volumetricWeightG > actualWeightG) {
        billableWeightG = volumetricWeightG;
        volumetricApplied = true;
      }
    } else {
      tierId = 'oversize';
      if (useVolumetric && volumetricWeightG > actualWeightG) {
        billableWeightG = volumetricWeightG;
        volumetricApplied = true;
      }
    }
  }

  const tier = TIERS[tierId];
  const combinedMm = L + W + D;
  const girthMm = shape === 'tube' ? Math.round(Math.PI * W) : 2 * (W + D);
  const lengthPlusGirthMm = L + girthMm;
  const tubeFormulaMm = L + 2 * W;

  // Build dimension & weight checks for the matched tier
  const checks = [];
  if (tierId === 'empty') {
    checks.push(
      {
        id: 'len',
        label: 'Length',
        actualText: '0.0 cm',
        limitText: 'Letter ≤ 23.5 cm',
        pct: 0,
        status: 'ok'
      },
      {
        id: 'wt',
        label: 'Weight',
        actualText: formatWeight(actualWeightG),
        limitText: 'Letter ≤ 100 g',
        pct: 0,
        status: 'ok'
      }
    );
  } else if (tierId === 'letter' || tierId === 'large') {
    checks.push(
      {
        id: 'len',
        label: 'Length',
        actualText: `${formatCmFromMm(L)} cm`,
        limitText: `≤ ${formatCmFromMm(tier.maxLmm)} cm`,
        pct: Math.min(100, Math.round((L / tier.maxLmm) * 100)),
        status: checkStatus(L, tier.maxLmm)
      },
      {
        id: 'wid',
        label: 'Width',
        actualText: `${formatCmFromMm(W)} cm`,
        limitText: `≤ ${formatCmFromMm(tier.maxWmm)} cm`,
        pct: Math.min(100, Math.round((W / tier.maxWmm) * 100)),
        status: checkStatus(W, tier.maxWmm)
      },
      {
        id: 'dep',
        label: 'Thickness',
        actualText: `${D} mm`,
        limitText: `≤ ${tier.maxDmm} mm`,
        pct: Math.min(100, Math.round((D / tier.maxDmm) * 100)),
        status: checkStatus(D, tier.maxDmm)
      },
      {
        id: 'wt',
        label: 'Weight',
        actualText: formatWeight(actualWeightG),
        limitText: `≤ ${formatWeight(tier.maxG)}`,
        pct: Math.min(100, Math.round((actualWeightG / tier.maxG) * 100)),
        status: checkStatus(actualWeightG, tier.maxG)
      }
    );
  } else if (tierId === 'packet') {
    if (shape === 'tube') {
      checks.push(
        {
          id: 'len',
          label: 'Length',
          actualText: `${formatCmFromMm(L)} cm`,
          limitText: '≤ 90.0 cm',
          pct: Math.min(100, Math.round((L / 900) * 100)),
          status: checkStatus(L, 900)
        },
        {
          id: 'dia',
          label: 'Diameter',
          actualText: `${formatCmFromMm(W)} cm`,
          limitText: 'Tube mode',
          pct: Math.min(100, Math.round((W / 450) * 100)),
          status: 'ok'
        },
        {
          id: 'tubeRule',
          label: 'L + 2×Diameter',
          actualText: `${formatCmFromMm(tubeFormulaMm)} cm`,
          limitText: '< 104.0 cm',
          pct: Math.min(100, Math.round((tubeFormulaMm / 1040) * 100)),
          status: checkStatus(tubeFormulaMm, 1039)
        },
        {
          id: 'wt',
          label: 'Weight',
          actualText: formatWeight(actualWeightG),
          limitText: '≤ 2 kg',
          pct: Math.min(100, Math.round((actualWeightG / 2000) * 100)),
          status: checkStatus(actualWeightG, 2000)
        }
      );
    } else {
      checks.push(
        {
          id: 'len',
          label: 'Longest side',
          actualText: `${formatCmFromMm(L)} cm`,
          limitText: '≤ 60.0 cm',
          pct: Math.min(100, Math.round((L / 600) * 100)),
          status: checkStatus(L, 600)
        },
        {
          id: 'comb',
          label: 'L + W + D',
          actualText: `${formatCmFromMm(combinedMm)} cm`,
          limitText: '≤ 90.0 cm',
          pct: Math.min(100, Math.round((combinedMm / 900) * 100)),
          status: checkStatus(combinedMm, 900)
        },
        {
          id: 'wt',
          label: 'Weight',
          actualText: formatWeight(actualWeightG),
          limitText: '≤ 2 kg',
          pct: Math.min(100, Math.round((actualWeightG / 2000) * 100)),
          status: checkStatus(actualWeightG, 2000)
        }
      );
    }
  } else {
    // Parcel or Oversize
    checks.push(
      {
        id: 'len',
        label: 'Length',
        actualText: `${formatCmFromMm(L)} cm`,
        limitText: '≤ 150.0 cm',
        pct: Math.min(100, Math.round((L / 1500) * 100)),
        status: checkStatus(L, 1500)
      },
      {
        id: 'girth',
        label: 'L + Girth',
        actualText: `${formatCmFromMm(lengthPlusGirthMm)} cm`,
        limitText: '≤ 300.0 cm',
        pct: Math.min(100, Math.round((lengthPlusGirthMm / 3000) * 100)),
        status: checkStatus(lengthPlusGirthMm, 3000)
      },
      {
        id: 'wt',
        label: volumetricApplied ? 'Volumetric wt' : 'Weight',
        actualText: formatWeight(billableWeightG),
        limitText: '≤ 20 kg',
        pct: Math.min(100, Math.round((billableWeightG / 20000) * 100)),
        status: checkStatus(billableWeightG, 20000)
      }
    );
  }

  // Bottleneck / Why upgraded explanation
  const bottleneckReasons = [];
  if (shape === 'tube' && tierId === 'packet') {
    bottleneckReasons.push('Cylindrical tubes are classified as Packet (or Parcel if larger).');
  } else if (tierId === 'large') {
    if (L > TIERS.letter.maxLmm) bottleneckReasons.push(`Length ${formatCmFromMm(L)} cm exceeds 23.5 cm Letter max.`);
    if (W > TIERS.letter.maxWmm) bottleneckReasons.push(`Width ${formatCmFromMm(W)} cm exceeds 16.2 cm Letter max.`);
    if (D > TIERS.letter.maxDmm) bottleneckReasons.push(`Thickness ${D} mm exceeds 5 mm Letter slot.`);
    if (actualWeightG > TIERS.letter.maxG) bottleneckReasons.push(`Weight ${formatWeight(actualWeightG)} exceeds 100 g Letter limit.`);
  } else if (tierId === 'packet' && shape === 'box') {
    if (L > TIERS.large.maxLmm) bottleneckReasons.push(`Length ${formatCmFromMm(L)} cm exceeds 40.0 cm Large Envelope max.`);
    if (W > TIERS.large.maxWmm) bottleneckReasons.push(`Width ${formatCmFromMm(W)} cm exceeds 30.0 cm Large Envelope max.`);
    if (D > TIERS.large.maxDmm) bottleneckReasons.push(`Thickness ${D} mm exceeds 25 mm Large Envelope slot.`);
    if (actualWeightG > TIERS.large.maxG) bottleneckReasons.push(`Weight ${formatWeight(actualWeightG)} exceeds 500 g Large Envelope limit.`);
  } else if (tierId === 'parcel') {
    if (shape === 'box') {
      if (L > TIERS.packet.maxSingleBoxMm) bottleneckReasons.push(`Longest side ${formatCmFromMm(L)} cm exceeds 60.0 cm Packet limit.`);
      if (combinedMm > TIERS.packet.maxCombinedBoxMm) bottleneckReasons.push(`L+W+D (${formatCmFromMm(combinedMm)} cm) exceeds 90.0 cm Packet limit.`);
    } else {
      if (L > TIERS.packet.maxSingleTubeMm) bottleneckReasons.push(`Tube length ${formatCmFromMm(L)} cm exceeds 90.0 cm Packet limit.`);
      if (tubeFormulaMm >= 1040) bottleneckReasons.push(`L + 2×Diameter (${formatCmFromMm(tubeFormulaMm)} cm) must be < 104.0 cm for Packet.`);
    }
    if (actualWeightG > TIERS.packet.maxG) bottleneckReasons.push(`Weight ${formatWeight(actualWeightG)} exceeds 2 kg Packet limit.`);
  } else if (tierId === 'oversize') {
    if (L > TIERS.parcel.maxLmm) bottleneckReasons.push(`Length ${formatCmFromMm(L)} cm exceeds 150.0 cm Parcel max.`);
    if (lengthPlusGirthMm > TIERS.parcel.maxLengthPlusGirthMm) bottleneckReasons.push(`L + Girth (${formatCmFromMm(lengthPlusGirthMm)} cm) exceeds 300.0 cm Parcel max.`);
    if (billableWeightG > TIERS.parcel.maxG) bottleneckReasons.push(`${volumetricApplied ? 'Volumetric' : 'Actual'} weight (${formatWeight(billableWeightG)}) exceeds 20 kg limit.`);
  }

  const belowMinSize = (tierId === 'letter' || tierId === 'large') && hasPositiveSize && (L < 140 || W < 90);
  const bottleneck = tierId === 'empty'
    ? 'Enter non-zero dimensions and weight (or tap a Quick Irish Preset) to check An Post formats and rates.'
    : bottleneckReasons.length
      ? bottleneckReasons.join(' ')
      : tierId === 'letter'
        ? 'Fits cleanly inside the standard 5 mm Letter slot.'
        : '';

  // Compute domestic rates in integer euro cents
  const rates = [];
  let primaryCents = null;
  const coverAddCents = expressCover ? 200 : 0;
  const expressSuffix = expressCover ? ' (incl. Signature & €350 cover)' : ' (tracked, no cover)';

  if (!hasPositiveSize) {
    tierId = 'empty';
  } else if (!hasPositiveInput) {
    primaryCents = null;
  } else if (tierId === 'letter') {
    primaryCents = 185;
    rates.push(
      { service: 'Standard Post (N Stamp)', detail: 'ROI & NI · 0–100 g', cents: 185, isFrom: false, highlight: true },
      { service: 'Digital Stamp', detail: 'An Post app · ROI letter', cents: 285, isFrom: false, highlight: false },
      { service: 'Registered Post', detail: 'Proof + signature + €320 cover', cents: 1000, isFrom: false, highlight: false },
      { service: 'Express Post', detail: `Next working day ROI${expressSuffix}`, cents: 1000 + coverAddCents, isFrom: false, highlight: false }
    );
  } else if (tierId === 'large') {
    primaryCents = 350;
    rates.push(
      { service: 'Standard Post', detail: 'ROI & NI · 0–500 g flat tier (Franking €3.40)', cents: 350, isFrom: false, highlight: true },
      { service: 'Registered Post', detail: 'Proof + signature + €320 cover', cents: 1000, isFrom: true, highlight: false },
      { service: 'Express Post', detail: `Next working day ROI${expressSuffix}`, cents: 1000 + coverAddCents, isFrom: false, highlight: false }
    );
  } else if (tierId === 'packet') {
    let stdCents = 440;
    let band = '0–100 g';
    if (actualWeightG > 500) { stdCents = 900; band = '501 g–2 kg'; }
    else if (actualWeightG > 250) { stdCents = 700; band = '251–500 g'; }
    else if (actualWeightG > 100) { stdCents = 550; band = '101–250 g'; }
    primaryCents = stdCents;

    const frankCents = stdCents - 10;
    const expBase = actualWeightG > 500 ? 1200 : 1000;
    rates.push(
      { service: 'Standard Post', detail: `ROI & NI · ${band} (Franking ${formatEur(frankCents)})`, cents: stdCents, isFrom: false, highlight: true },
      { service: 'Registered Post', detail: 'Proof + signature + €320 cover', cents: 1000, isFrom: actualWeightG > 100, highlight: false },
      { service: 'Express Post', detail: `Next working day ROI${expressSuffix}`, cents: expBase + coverAddCents, isFrom: false, highlight: false }
    );
  } else if (tierId === 'parcel') {
    let stdCents = 900;
    let band = '0–2 kg';
    if (billableWeightG > 15000) { stdCents = 1600; band = '15–20 kg'; }
    else if (billableWeightG > 5000) { stdCents = 1300; band = '5–15 kg'; }
    else if (billableWeightG > 2000) { stdCents = 1100; band = '2–5 kg'; }
    primaryCents = stdCents;

    const expCents = billableWeightG <= 2000
      ? 1200 + coverAddCents
      : billableWeightG > 15000
        ? 1900 + coverAddCents
        : 1400 + coverAddCents;
    const expFrom = billableWeightG > 2000 && billableWeightG <= 15000;

    rates.push(
      { service: 'Standard Post Parcel', detail: `Tracked ROI & NI · ${band}`, cents: stdCents, isFrom: false, highlight: true },
      { service: 'Registered Post Parcel', detail: 'Signature + €320 cover', cents: 1300, isFrom: billableWeightG > 2000, highlight: false },
      { service: 'Express Post Parcel', detail: `Next working day ROI${expressSuffix}`, cents: expCents, isFrom: expFrom, highlight: false }
    );
  }

  // Actionable savings / optimisation tip
  let nextCheaperHint = '';
  if (hasPositiveInput) {
    if (tierId === 'large' && D > 5 && D <= 8 && L <= 235 && W <= 162 && actualWeightG <= 100) {
      nextCheaperHint = `Saving tip: Reducing thickness by ${D - 5} mm to ≤ 5 mm qualifies as a Letter (€1.85 instead of €3.50, saving €1.65).`;
    } else if (tierId === 'packet' && shape === 'box' && D > 25 && D <= 30 && L <= 400 && W <= 300 && actualWeightG <= 500) {
      nextCheaperHint = `Saving tip: Flattening thickness by ${D - 25} mm to ≤ 25 mm fits a Large Envelope (€3.50 vs ${formatEur(primaryCents)}).`;
    } else if (tierId === 'parcel' && volumetricApplied) {
      nextCheaperHint = `Volumetric weight active: Box volume is ${formatWeight(volumetricWeightG)} vs ${formatWeight(actualWeightG)} actual; the higher weight determines the parcel band.`;
    }
  }

  return {
    shape,
    sortedMm,
    actualWeightG,
    volumetricWeightG,
    billableWeightG,
    volumetricApplied,
    hasPositiveInput,
    tierId,
    tier,
    checks,
    belowMinSize,
    bottleneck,
    nextCheaperHint,
    primaryCents,
    rates
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    TIERS,
    PRESETS,
    MAX_DIM_CM,
    MAX_WEIGHT_G,
    VOLUMETRIC_DIVISOR,
    parseUtcDate,
    isReviewDue,
    clampDimCm,
    cmToMm,
    clampWeightG,
    formatEur,
    formatCmFromMm,
    formatWeight,
    computeVolumetricGrams,
    evaluateItem
  };
}

// Map a ReaEQ bell bandwidth (octaves) + band gain to a dLive PEQ width index.
// No dependencies. Values measured on dLive 2.12; see data/dlive_peq_width.json.
// dLive width labels are NOT ReaEQ octave widths.

const B12 = [
  3.3445788, 3.1711789, 2.9921095, 2.8038047, 2.6100741,
  2.4089220, 2.3061529, 2.2005073, 2.0941647, 1.9843282,
  1.8728060, 1.7602137, 1.6834855, 1.5271638, 1.4080716,
  1.2869035, 1.1641492, 1.0397661, 0.8712874, 0.7860812,
  0.6570954, 0.5271905, 0.4400936, 0.3439270, 0.3176213,
];
const EXP = [
  0.7793163, 0.8026305, 0.8246929, 0.8509020, 0.8790754,
  0.9082285, 0.9225815, 0.9382810, 0.9530427, 0.9691680,
  0.9849167, 1.0002159, 1.0111817, 1.0317835, 1.0465453,
  1.0615138, 1.0753123, 1.0880867, 1.1044500, 1.1115770,
  1.1214543, 1.1297839, 1.1333537, 1.1357128, 1.1361936,
];
const GAIN_NODES = [[3.0, 1.1977525276574719], [6.0, 1.1535464011267690], [12.0, 1.0]];

function kForGain(gainDb) {
  const g = Math.abs(gainDb);
  if (g <= GAIN_NODES[0][0]) return GAIN_NODES[0][1];
  if (g >= GAIN_NODES[GAIN_NODES.length - 1][0]) return 1.0;
  for (let i = 0; i < GAIN_NODES.length - 1; i++) {
    const [g0, k0] = GAIN_NODES[i];
    const [g1, k1] = GAIN_NODES[i + 1];
    if (g <= g1) return k0 + (k1 - k0) * ((g - g0) / (g1 - g0));
  }
  return 1.0;
}

function predictedBw(index, gainDb) {
  return B12[index] * Math.pow(kForGain(gainDb), EXP[index]);
}

function widthIndex(reaeqBwOct, gainDb) {
  if (reaeqBwOct <= 0) return 0;
  let best = 0;
  let bestErr = Infinity;
  for (let i = 0; i < B12.length; i++) {
    const err = Math.abs(predictedBw(i, gainDb) - reaeqBwOct);
    if (err < bestErr) {
      bestErr = err;
      best = i;
    }
  }
  return best;
}

function shelfFrequency(kind, reaeqFreqHz) {
  let f = reaeqFreqHz;
  if (kind === "low_shelf") f = reaeqFreqHz * 0.396241;
  else if (kind === "high_shelf") f = reaeqFreqHz * 2.502452;
  return Math.max(20, Math.min(20000, f));
}

for (const [bw, gain] of [[0.75, 12], [0.75, 6], [0.75, 3],
                           [1.0, 12], [1.0, 6], [1.5, 12], [1.5, 6]]) {
  const i = widthIndex(bw, gain);
  console.log(`ReaEQ BW ${bw.toFixed(2)} oct @ ${gain > 0 ? "+" : ""}${gain} dB -> dLive index ${i}, predicted ${predictedBw(i, gain).toFixed(3)} oct`);
}
console.log("low shelf 100 Hz ->", shelfFrequency("low_shelf", 100));
console.log("high shelf 5 kHz ->", shelfFrequency("high_shelf", 5000));

module.exports = { predictedBw, widthIndex, shelfFrequency, kForGain };

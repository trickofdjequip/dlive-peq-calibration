# Measurement method

## Setup

- dLive firmware 2.12; 48 kHz.
- Electrical loopback: interface output → one dLive input channel → interface
  input. No microphone, no room.
- One PEQ bell at 1 kHz; all other PEQ bands bypassed, gate/compressor off,
  channel gain/trim 0, fader 0, output path flat.
- REW: 512k log swept sine, 2 sweeps at −30 dBFS, no timing reference.
- Bypass measurement used to normalize every curve (subtract in dB on the
  measurement grid).

## Test matrix

| Block | What | Count |
|---|---|---:|
| +12 dB | all 25 widths, 1 kHz bell | 25 |
| +6 / −6 dB | all 25 widths each | 50 |
| +3 / −3 dB | all 25 widths each | 50 |
| Shelves | low 100 Hz, high 5 kHz, ±12 dB | 4 |
| HPF | 80/100/120 Hz | 3 |
| LPF | 8/12/16 kHz | 3 |
| Bypass / controls | dLive bypass, ReaEQ controls | 5 |
| Real preset | dLive/ReaEQ vocal preset | 2 (not saved) |

Total saved in the two .mdat files: 51 + 100 = **151 measurements**.
The two real-preset rows were not captured.

## Analysis

- Peak gain and peak frequency near 1 kHz.
- Half-gain edges: level = peak/2 dB (e.g. +6 dB for a +12 dB bell).
- Interpolate edges linearly in `log10(f)`.
- Equivalent ReaEQ BW = `log2(f_high / f_low)`.
- `Q = f0 / (f_high - f_low)`.
- Sign symmetry: compare +g and −g at the same width.

## Validation

- New +6/−6 data reproduce the old +6/−6 `w12` within 0.001 oct.
- +6 vs −6: max difference **0.00076 oct**.
- +3 vs −3: max difference **0.00080 oct**.
- Gain peaks: +6.010…6.012 dB, −6.011…6.013 dB, +3.008…3.012 dB,
  −3.010…3.012 dB.
- Model `B(i,g) = B12[i] * k(g)^a[i]` fits all 100 gain measurements to
  **<0.0016 oct**.
- ReaEQ control: Q within 0.02%, gain within 0.000 dB (narrow `bw0.11` is
  under-sampled by the 1/48-oct export).

## Files

Derived data:

- `data/width_bw_by_gain.csv`
- `data/dlive_width_map_2d.csv`
- `data/dlive_width_map_long.csv`
- `data/dlive_peq_width.json`

Raw `.mdat` files are not included. The derived tables are sufficient to
reproduce the mapping; raw curves are available on request.

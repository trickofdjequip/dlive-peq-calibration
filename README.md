# dLive PEQ calibration (AI-friendly)

Measured behaviour of the **Allen & Heath dLive** parametric EQ, plus a practical
mapping from **ReaEQ** to dLive PEQ.

This repository is intentionally small and machine-readable: one canonical JSON
file, tidy CSVs, a plain-text `llms.txt`, and short reference pages.

## What is inside

- **25 dLive PEQ width values** (`1.5 … 1/9`), with the measured
  ReaEQ-equivalent half-gain bandwidth in octaves.
- **Gain dependence**: the same dLive width is wider at ±3/±6 dB than at ±12 dB.
- **Shelf correction**: dLive shelf frequencies sit at a different point than
  ReaEQ shelf frequencies; measured scale factors are included.
- **HPF/LPF** corner and slope notes.
- **dLive PEQ encoding** notes (gain, frequency, width, type, scene/MIDI).
- **Validation**: 151 measurements, repeatability, sign symmetry, limitations.

## Files

| Path | Purpose |
|---|---|
| `llms.txt` | Compact map for AI agents — start here |
| `data/dlive_peq_width.json` | Canonical machine-readable dataset |
| `data/width_bw_by_gain.csv` | Per-width bandwidth/Q at +12/+6/+3 dB |
| `data/dlive_width_map_2d.csv` | ReaEQ BW × gain → dLive width matrix |
| `data/dlive_width_map_long.csv` | Same matrix in tidy long form |
| `docs/dlive-peq-reference.md` | dLive PEQ parameters and encoding |
| `docs/reaeq-to-dlive-mapping.md` | How to map ReaEQ to dLive correctly |
| `docs/measurement-method.md` | REW setup, test matrix, validation |
| `examples/map_width.py` | Dependency-free Python mapper |
| `examples/map_width.js` | Dependency-free JavaScript mapper |
| `schema/dlive_peq_width.schema.json` | JSON schema for the dataset |

## Quick answer for AI

Do **not** assume the dLive Width label equals a ReaEQ octave width. Use:

```text
bw(i, gain_db) = bw_12_db_oct[i] * k(abs(gain_db)) ** gain_exponent[i]
```

with `k = 1.19775` at ±3 dB, `1.15355` at ±6 dB, `1.0` at ±12 dB
(piecewise linear between nodes), then choose the width index `i` whose
predicted `bw` is closest to the ReaEQ bandwidth.

Example: ReaEQ bell, BW = 0.75 oct:

| Band gain | dLive width index | dLive label |
|---:|---:|---|
| +12 dB | 19 | 0.3 |
| +6 dB | 20 | 1/4 |
| +3 dB | 20 | 1/4 |

## Important limitations

- dLive’s narrowest width is about **0.318 oct** ReaEQ-equivalent at +12 dB
  (0.374 at +6 dB, 0.390 at +3 dB). Narrower ReaEQ bands cannot be matched exactly.
- High shelves above roughly **8 kHz** run into the 20 kHz dLive frequency limit.
- The gain law is measured at |gain| = 3, 6, 12 dB; outside that range it is
  clamped/interpolated.
- Shelf scaling was measured at +12 dB only.
- Raw `.mdat` files are not included; derived tables and summaries are.

## Measurement provenance

- dLive firmware 2.12, 48 kHz, electrical loopback.
- REW 512k log swept sine, 2 sweeps at −30 dBFS, no timing reference.
- One dLive input channel, PEQ only, bypass reference; 1 kHz bell for width.
- 25 widths at +12 dB; 25 each at +6, −6, +3, −3 dB; shelves and filters at ±12 dB.
- All magnitudes normalized by the chain bypass.

## License

Data and documentation: CC BY 4.0. Code examples: MIT. See `LICENSE`.

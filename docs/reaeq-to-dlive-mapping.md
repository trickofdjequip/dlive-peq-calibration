# ReaEQ → dLive PEQ mapping

ReaEQ's `Bandwidth` is a half-gain bandwidth in octaves. dLive's `Width` is a
25-step parameter whose label is **not** the same octave width. The mapping below
was measured directly with REW.

## Bell bands

For a ReaEQ bell at `f0`, bandwidth `bw` octaves and band gain `gain_db`:

1. Compute the predicted dLive equivalent bandwidth for every width index:

   ```text
   B(i, g) = B12[i] * k(abs(g)) ** a[i]
   ```

   `B12`, `a`, and `k` are in `data/dlive_peq_width.json`.

2. Choose the index `i` in `0..24` minimizing `abs(B(i, g) - bw)`.

3. Write that index to the dLive PEQ band width (high byte of the width field,
   or MIDI `Vv`).

### Gain factor k

| |gain| | k |
|---:|---:|
| 3 dB | 1.1977525 |
| 6 dB | 1.1535464 |
| 12 dB | 1.0 |

Interpolate linearly between nodes. For |gain| ≤ 3 use `k(3)`; for |gain| ≥ 12
use `1.0`.

### Why gain matters

At `w12` (label `2/3`):

| Gain | Equivalent ReaEQ BW | Q |
|---:|---:|---:|
| +12 dB | 1.683 oct | 0.811 |
| +6 dB | 1.945 oct | 0.689 |
| +3 dB | 2.020 oct | 0.659 |

So a single static width table is not enough; use the gain-dependent formula.

### Examples

| ReaEQ BW | +12 dB | +6 dB | +3 dB |
|---:|---|---|---|
| 0.50 oct | w21 (0.2) | w22 (1/6) | w22 (1/6) |
| 0.75 oct | w19 (0.3) | w20 (1/4) | w20 (1/4) |
| 1.00 oct | w17 (0.4) | w18 (1/3) | w19 (0.3) |
| 1.50 oct | w13 (0.6) | w15 (0.5) | w15 (0.5) |
| 2.00 oct | w9 (0.8) | w11 (0.7) | w12 (2/3) |
| 3.00 oct | w2 (1.3) | w4 (1.1) | w4 (1.1) |

The full matrix is in `data/dlive_width_map_2d.csv`.

## Shelves

dLive shelves have no width/Q. Use the ReaEQ shelf frequency only as input and
shift it:

```text
low shelf:  f_dlive = clamp(f_reaeq * 0.396241, 20, 20000)
high shelf: f_dlive = clamp(f_reaeq * 2.502452, 20, 20000)
```

The plateau gain is written unchanged. Why: at +12 dB a dLive low shelf set to
100 Hz has its half-gain point at 252.4 Hz; a high shelf set to 5 kHz has it at
1998 Hz.

High shelves above about 8 kHz hit the 20 kHz limit and cannot be placed exactly.

## Filters

HPF and LPF corners matched within 0.26% in the measurements. Keep the ReaEQ
frequency; HPF slope/type is a separate dLive choice.

## Limits

- Narrowest dLive width ≈ 0.318 oct ReaEQ-equivalent at +12 dB; 0.374 at +6 dB;
  0.390 at +3 dB. Narrower ReaEQ bands cannot be matched exactly.
- Gain law measured at |gain| = 3, 6, 12 dB; outside that range it is
  clamped/interpolated.
- Shelf scaling was measured at +12 dB only.

## Reference implementation

- `examples/map_width.py`
- `examples/map_width.js`
- `data/dlive_peq_width.json`

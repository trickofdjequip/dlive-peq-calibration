# Data files

## `dlive_peq_width.json`

Canonical machine-readable dataset. Key fields:

- `widths[]` — 25 entries with:
  - `index` 0..24
  - `label` — dLive UI label (`1.5` … `1/9`)
  - `bw_12_db_oct` — measured ReaEQ-equivalent half-gain BW at +12 dB
  - `bw_6_db_oct`, `bw_3_db_oct` — measured at +6 / +3 dB
  - `q_12_db`, `q_6_db`, `q_3_db` — equivalent Q
  - `gain_exponent` — `a[i]` in the gain model
- `k_nodes` — gain multiplier nodes (3, 6, 12 dB)
- `formula` — `bw(i,g) = bw_12_db_oct[i] * k(abs(g)) ** gain_exponent[i]`
- `shelf` — low/high shelf frequency scales
- `filters` — HPF/LPF notes
- `limitations` — do not ignore these
- `mapping_examples` — spot checks

## `width_bw_by_gain.csv`

One row per width. Columns:

| Column | Meaning |
|---|---|
| `width_index` | 0..24 |
| `width_label` | dLive label |
| `b12` | ReaEQ-equivalent BW at +12 dB, oct |
| `bw_p6`, `bw_m6` | BW at +6 / −6 dB |
| `bw_p3`, `bw_m3` | BW at +3 / −3 dB |
| `q_p6`, `q_m6`, `q_p3`, `q_m3` | equivalent Q |
| `ratio_p6`, `ratio_m6`, `ratio_p3`, `ratio_m3` | ratio to `b12` |
| `per_width_exponent_a` | gain-model exponent |
| `equiv_c_p6`, `equiv_c_p3` | auxiliary fit values, ignore for normal use |

## `dlive_width_map_2d.csv`

Matrix:

- rows: ReaEQ bandwidth in octaves, 0.10 … 5.00 in 0.05 steps
- columns: gain in dB (−12, −9, −6, −3, +3, +6, +9, +12)
- cells: dLive width label (`w24`, `w23`, …). `wNN` means width index NN.
- `below_range` / ends: requested BW is outside what dLive can match.

Use this file if you want a lookup table instead of the formula.

## `dlive_width_map_long.csv`

Same mapping in tidy long form:

`reaeq_bw_oct,gain_db,width_index,width_label,predicted_dlive_bw_oct,match_error_pct,clip,k_gain,k_source,per_width_correction_applied`

Useful for SQL/DataFrame joins.

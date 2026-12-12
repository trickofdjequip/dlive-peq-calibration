# dLive PEQ reference

Measured on **dLive firmware 2.12**; scene/MIDI details are from the public
dLive MIDI over TCP Protocol V2.0 document and the Director 2.12 scene format.

## Bands and parameters

- 4 fully parametric bands per channel.
- Frequency: 20 Hz … 20 kHz.
- Gain: ±15 dB.
- Band types: bell, low shelf, high shelf, low-pass, high-pass.
  - Band 0 can be bell / LF shelf / high-pass.
  - Band 3 can be bell / HF shelf / low-pass.
- Width: **25 discrete values**, index `0..24`. It applies to bell-shaped bands.
  Shelves have no width/Q parameter.

Width labels and their measured ReaEQ-equivalent half-gain bandwidth are in
`data/dlive_peq_width.json` and `data/width_bw_by_gain.csv`.

## The width label is not a ReaEQ octave width

This is the most important gotcha. At +12 dB the dLive label `2/3` produces a
bell whose half-gain bandwidth is about **1.683 oct**, not 0.667 oct. The label
is a dLive UI label, not the measured ReaEQ BW. Use the calibration in this
repository.

The same width is also gain dependent: at ±3 dB the bell is 15–23% wider than
at ±12 dB. The model and tables account for this.

## Measured shelves

dLive shelves have no Q. Their transition sits at a different point than
ReaEQ's shelf frequency:

| Shelf | Measured half-gain point | dLive frequency scale |
|---|---:|---:|
| Low shelf | 2.52371 × f0 | ReaEQ f × 0.396241 |
| High shelf | 0.399608 × f0 | ReaEQ f × 2.502452 |

Plateau gain matches within about 0.1 dB. Clamp the result to 20 Hz … 20 kHz.

## HPF / LPF

- HPF: 20 Hz … 2 kHz; 6, 12, 18 or 24 dB/oct; Butterworth or Bessel.
- LPF: 20 Hz … 20 kHz; fixed 12 dB/oct.
- Measured −3 dB points were within 0.26% of nominal.
- Local slopes measured 9.3–10.9 dB/oct between nearby points; the 2nd-order
  asymptote is 12 dB/oct.

## Scene encoding (dLive Director scene)

PEQ section: 38 bytes.

| Field | Encoding |
|---|---|
| Gain | signed 16-bit, 1/256 dB; −32767 = −inf |
| Frequency | unsigned 16-bit, `4 * 2^(raw/4608)` Hz |
| Width | high byte = index `0..24`; low byte 0 for PEQ bands |
| Type | 0 bell, 1 LF shelf, 2 HF shelf, 3 LPF, 4 HPF |
| Band bypass | 1 = bypassed |
| Section bypass | 1 = whole PEQ bypassed |

The LPF scene payload uses width `0x0A80` (index 10 plus a low-byte flag).

## MIDI over TCP width values

Parametric EQ width via NRPN uses `Vv` 0..24:

| Vv | Width | Vv | Width | Vv | Width |
|---:|---|---:|---|---:|---|
| 0 | 1.5 | 9 | 0.8 | 18 | 1/3 |
| 1 | 1.4 | 10 | 3/4 | 19 | 0.3 |
| 2 | 1.3 | 11 | 0.7 | 20 | 1/4 |
| 3 | 1.2 | 12 | 2/3 | 21 | 0.2 |
| 4 | 1.1 | 13 | 0.6 | 22 | 1/6 |
| 5 | 1 | 14 | 0.55 | 23 | 0.13 |
| 6 | 0.95 | 15 | 0.5 | 24 | 1/9 |
| 7 | 0.9 | 16 | 0.45 | | |
| 8 | 0.85 | 17 | 0.4 | | |

The scene field uses the same index in the high byte.

## See also

- `docs/reaeq-to-dlive-mapping.md` — how to choose a dLive width for a ReaEQ band.
- `data/dlive_peq_width.json` — canonical dataset.

"""Map a ReaEQ bell bandwidth (octaves) + band gain to a dLive PEQ width index.

No dependencies. Values from data/dlive_peq_width.json (measured on dLive 2.12).
dLive width labels are NOT ReaEQ octave widths; do not use the label as the BW.
"""

B12 = [
    3.3445788, 3.1711789, 2.9921095, 2.8038047, 2.6100741,
    2.4089220, 2.3061529, 2.2005073, 2.0941647, 1.9843282,
    1.8728060, 1.7602137, 1.6834855, 1.5271638, 1.4080716,
    1.2869035, 1.1641492, 1.0397661, 0.8712874, 0.7860812,
    0.6570954, 0.5271905, 0.4400936, 0.3439270, 0.3176213,
]
EXP = [
    0.7793163, 0.8026305, 0.8246929, 0.8509020, 0.8790754,
    0.9082285, 0.9225815, 0.9382810, 0.9530427, 0.9691680,
    0.9849167, 1.0002159, 1.0111817, 1.0317835, 1.0465453,
    1.0615138, 1.0753123, 1.0880867, 1.1044500, 1.1115770,
    1.1214543, 1.1297839, 1.1333537, 1.1357128, 1.1361936,
]
GAIN_NODES = ((3.0, 1.1977525276574719), (6.0, 1.1535464011267690), (12.0, 1.0))


def k_for_gain(gain_db: float) -> float:
    g = abs(float(gain_db))
    if g <= GAIN_NODES[0][0]:
        return GAIN_NODES[0][1]
    if g >= GAIN_NODES[-1][0]:
        return 1.0
    for (g0, k0), (g1, k1) in zip(GAIN_NODES, GAIN_NODES[1:]):
        if g <= g1:
            t = (g - g0) / (g1 - g0)
            return k0 + (k1 - k0) * t
    return 1.0


def predicted_bw(index: int, gain_db: float) -> float:
    """dLive width index -> ReaEQ-equivalent half-gain BW, octaves."""
    return B12[index] * (k_for_gain(gain_db) ** EXP[index])


def width_index(reaeq_bw_oct: float, gain_db: float) -> int:
    """Nearest dLive width index (0..24) for a ReaEQ BW at this band gain."""
    if reaeq_bw_oct <= 0:
        return 0
    return min(range(25), key=lambda i: abs(predicted_bw(i, gain_db) - reaeq_bw_oct))


def shelf_frequency(kind: str, reaeq_freq_hz: float) -> float:
    """dLive shelf frequency for a ReaEQ shelf frequency (low/high shelf)."""
    if kind == "low_shelf":
        f = reaeq_freq_hz * 0.396241
    elif kind == "high_shelf":
        f = reaeq_freq_hz * 2.502452
    else:
        return reaeq_freq_hz
    return max(20.0, min(20000.0, f))


if __name__ == "__main__":
    for bw, gain in ((0.75, 12), (0.75, 6), (0.75, 3),
                     (1.0, 12), (1.0, 6), (1.5, 12), (1.5, 6)):
        i = width_index(bw, gain)
        print(f"ReaEQ BW {bw:.2f} oct @ {gain:+d} dB -> dLive index {i}, "
              f"predicted {predicted_bw(i, gain):.3f} oct")
    print("low shelf 100 Hz ->", shelf_frequency("low_shelf", 100.0))
    print("high shelf 5 kHz ->", shelf_frequency("high_shelf", 5000.0))

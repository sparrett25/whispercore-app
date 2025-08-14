export const TONES = ["Calm","Open","Focused","Heavy","Agitated","Joyful"];

export const MICRO_TONE_CATEGORIES = [
  "Companion Pounce","Laughter Snap","Ambient Shift","Music Lift","Nature Reset"
];

export function suggestProtocol(tone) {
  switch (tone) {
    case "Agitated": return { key:"coherence_5_5", label:"Coherence 5:5", in:5, out:5, hi:0, ho:0, minutes:3 };
    case "Heavy":    return { key:"box_4_4_4_4", label:"Box 4×4×4×4", in:4, out:4, hi:4, ho:4, minutes:2 };
    case "Focused":  return { key:"tri_4_6_2",   label:"Tri-Step 4/6 + 2 hold", in:4, out:6, hi:0, ho:2, minutes:3 };
    case "Calm":     return { key:"coherence_6_6",label:"Coherence 6:6", in:6, out:6, hi:0, ho:0, minutes:3 };
    case "Open":     return { key:"interval_6_6", label:"Interval Match (Open)", in:6, out:6, hi:0, ho:0, minutes:4 };
    case "Joyful":   return { key:"interval_4_4", label:"Interval Match (Bright)", in:4, out:4, hi:0, ho:0, minutes:3 };
    default:         return { key:"coherence_5_5",label:"Coherence 5:5", in:5, out:5, hi:0, ho:0, minutes:3 };
  }
}

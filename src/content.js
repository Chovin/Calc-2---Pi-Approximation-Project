// Words and labels for the presentation. Numbers never live here: they come from the math layer.

export const SLIDES = [
  { id: 'title', label: 'Title', showsSubintervalControl: false, forceTheme: 'dark' },
  { id: 'pi', label: 'Pi estimation', showsSubintervalControl: false },
  { id: 'setup', label: 'The problem', showsSubintervalControl: true },
  { id: 'midpoint', label: 'Midpoint Rule', showsSubintervalControl: true, props: { methodName: 'midpoint' } },
  { id: 'trapezoidal', label: 'Trapezoidal Rule', showsSubintervalControl: true, props: { methodName: 'trapezoidal' } },
  { id: 'simpsons', label: 'Simpson’s Rule', showsSubintervalControl: true, props: { methodName: 'simpsons' } },
  { id: 'results', label: 'Results table', showsSubintervalControl: true },
  { id: 'error', label: 'Error vs. n', showsSubintervalControl: true },
  { id: 'theory', label: 'Why Simpson should win', showsSubintervalControl: true },
  { id: 'twist', label: 'The twist', showsSubintervalControl: false },
  { id: 'thanks', label: 'Thank you!', showsSubintervalControl: false, forceTheme: 'dark' },
]

export const METHOD_COPY = {
  midpoint: {
    symbol: 'M',
    shortName: 'Midpoint',
    xi: 'midpoint',
    eyebrow: 'Method 1 · rectangles',
    idea: 'Cut the interval into n slices. Over each slice, build a rectangle as tall as the curve is at the slice’s middle.',
    signNote:
      'The semicircle bulges upward, so these flat tops poke above the curve more than they fall short of it. That is why Midpoint tends to overshoot.',
  },
  trapezoidal: {
    symbol: 'T',
    shortName: 'Trapezoidal',
    xi: 'trapezoidal',
    eyebrow: 'Method 2 · trapezoids',
    idea: 'Same slices, but join the curve’s height at each slice’s two edges with a straight line, so every slice becomes a trapezoid.',
    signNote:
      'On an upward-bulging curve, every straight chord lies below the arc it spans. That is why Trapezoidal tends to undershoot.',
  },
  simpsons: {
    symbol: 'S',
    shortName: 'Simpson’s',
    xi: 'simpsons',
    eyebrow: 'Method 3 · parabolas',
    idea: 'Take the slices two at a time and fit a parabola through three points on the curve. Each pair gets a curved top.',
    signNote:
      'Simpson’s Rule is a weighted blend of the other two, (2M + T) ⁄ 3, so their opposite errors partly cancel.',
  },
}

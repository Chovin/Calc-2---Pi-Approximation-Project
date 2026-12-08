// Number formatting for text (plain) and for KaTeX (latex). Pure functions, no Vue.

const SUPERSCRIPT_CHARACTERS = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }
const toSuperscript = (integer) => [...String(integer)].map((character) => SUPERSCRIPT_CHARACTERS[character]).join('')

function describeNonFinite(value, infinityText, notANumberText) {
  if (value === Infinity) return infinityText
  if (value === -Infinity) return `-${infinityText}`
  return notANumberText
}

/** value with exactly `decimalCount` decimals, e.g. 3.171995 (plain text, real minus sign). */
export function formatFixed(value, decimalCount) {
  if (!Number.isFinite(value)) return describeNonFinite(value, '∞', 'n/a').replace('-', '−')
  return value.toFixed(decimalCount).replace('-', '−')
}

/** Whole number with thousands separators; Infinity becomes ∞. */
export function formatCount(count) {
  if (count === null || count === undefined) return '—'
  if (!Number.isFinite(count)) return '∞'
  return Math.round(count).toLocaleString('en-US')
}

/**
 * Splits a number into display parts with `significantDigits` significant digits.
 * Ordinary sizes stay as plain decimals (0.0304); tiny/huge ones become mantissa + exponent (8.71 and -5).
 */
function splitSignificantParts(value, significantDigits) {
  const magnitude = Math.abs(value)
  if (magnitude >= 1e-3 && magnitude < 1e5) {
    const decimalCount = Math.max(0, significantDigits - 1 - Math.floor(Math.log10(magnitude)))
    return { text: value.toFixed(decimalCount), exponent: null }
  }
  const [mantissa, exponent] = value.toExponential(significantDigits - 1).split('e')
  return { text: mantissa, exponent: Number(exponent) }
}

/** e.g. 0.0304, -8.71×10⁻⁵ (plain text). */
export function formatSignificantPlain(value, significantDigits = 3) {
  if (!Number.isFinite(value)) return describeNonFinite(value, '∞', 'n/a').replace('-', '−')
  if (value === 0) return '0'
  const { text, exponent } = splitSignificantParts(value, significantDigits)
  const signedText = text.replace('-', '−')
  return exponent === null ? signedText : `${signedText}×10${toSuperscript(exponent)}`
}

/** Same as formatSignificantPlain, as LaTeX. */
export function formatSignificantLatex(value, significantDigits = 3) {
  if (!Number.isFinite(value)) return describeNonFinite(value, String.raw`\infty`, String.raw`\text{n/a}`)
  if (value === 0) return '0'
  const { text, exponent } = splitSignificantParts(value, significantDigits)
  return exponent === null ? text : String.raw`${text}\times10^{${exponent}}`
}

/** A power-of-ten style number with trailing zeros trimmed: 5\times10^{-5}, 1.58\times10^{-4}. */
export function formatTrimmedExponentLatex(value, maxFractionDigits = 2) {
  const [mantissa, exponent] = value.toExponential(maxFractionDigits).split('e')
  return String.raw`${Number(mantissa)}\times10^{${Number(exponent)}}`
}

export function formatTrimmedExponentPlain(value, maxFractionDigits = 2) {
  const [mantissa, exponent] = value.toExponential(maxFractionDigits).split('e')
  return `${Number(mantissa)}×10${toSuperscript(Number(exponent))}`
}

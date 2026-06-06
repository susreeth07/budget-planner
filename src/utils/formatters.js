const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/**
 * Formats a number as Indian rupees.
 * @param {number} value
 * @returns {string}
 */
export function formatCurrency(value) {
  return inrFormatter.format(Number.isFinite(value) ? value : 0)
}

/**
 * Formats a number as a signed percentage.
 * @param {number} value
 * @returns {string}
 */
export function formatPercent(value) {
  const safeValue = Number.isFinite(value) ? value : 0
  return `${safeValue > 0 ? '+' : ''}${safeValue.toFixed(1)}%`
}

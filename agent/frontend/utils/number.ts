
export function formatNumber(number: number) {
  return new Intl.NumberFormat().format(number)
}

export function financialNumber(number: number, minimumFractionDigits = 2, maximumFractionDigits = 2) {
  return new Intl.NumberFormat(undefined, { minimumFractionDigits, maximumFractionDigits }).format(number)
}

export function decimalNumber(number: number, minimumFractionDigits = 2, maximumFractionDigits = 2) {
  return financialNumber(number, minimumFractionDigits, maximumFractionDigits)
}

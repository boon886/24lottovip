export function generateOTPToken(): number {
  const randomNum: number = Math.random() * 9000
  return Math.floor(1000 + randomNum)
}

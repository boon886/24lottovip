export type BillSummary = {
  child: {
    sent: number
    discount: number
    refund: number
    total: number
  }
  parent: {
    sent: number
    discount: number
    refund: number
    total: number
  }
  me: {
    sent: number
    discount: number
    refund: number
    total: number
  }
  total: {
    collect: number
    net: number
  }
}

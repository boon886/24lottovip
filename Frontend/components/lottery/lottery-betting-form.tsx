"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Clock, Trash2, AlertCircle, Info, X, Sparkles, Zap } from "lucide-react"
import { NumberInput } from "@/components/lottery/number-input"
import { BetTypeButtons } from "@/components/lottery/bet-type-buttons"
import Image from "next/image"

interface LotteryBettingFormProps {
  lotteryName: string
  lotteryImage: string
  timeRemaining: string
  className?: string
}

export function LotteryBettingForm({ lotteryName, lotteryImage, timeRemaining, className }: LotteryBettingFormProps) {
  const [selectedBetType, setSelectedBetType] = useState<string>("3-digit-top")
  const [selectedBetTypeLabel, setSelectedBetTypeLabel] = useState<string>("3 ตัวตรง")
  const [maxDigits, setMaxDigits] = useState<number>(3)
  const [payout, setPayout] = useState<string>("900/90/90")
  const [numbers, setNumbers] = useState<{ type: string; typeLabel: string; number: string; amount: number }[]>([])
  const [showBetTypes, setShowBetTypes] = useState<boolean>(true)
  const [showNumberInput, setShowNumberInput] = useState<boolean>(false)
  const [showDigitSelection, setShowDigitSelection] = useState<boolean>(false)
  const [betList, setBetList] = useState<any[]>([])
  const [selectedNumbers, setSelectedNumbers] = useState<string[]>([])
  const [totalAmount, setTotalAmount] = useState<number>(0)

  // ฟังก์ชันเลือกประเภทการแทง
  const handleSelectBetType = (betType: string, label: string, digits: number, payoutRate: string) => {
    setSelectedBetType(betType)
    setSelectedBetTypeLabel(label)
    setMaxDigits(digits)
    setPayout(payoutRate)
    setShowBetTypes(false)
    setShowNumberInput(true)
  }

  // ฟังก์ชันเพิ่มตัวเลข
  const handleNumberSubmit = (number: string, betType: string) => {
    setNumbers([...numbers, { type: betType, typeLabel: selectedBetTypeLabel, number, amount: 10 }])
    setBetList([...betList, { type: betType, typeLabel: selectedBetTypeLabel, number, amount: 10 }])
    setTotalAmount(totalAmount + 10)
    setShowNumberInput(false)
    setShowBetTypes(true)
  }

  // ฟังก์ชันลบตัวเลข
  const removeNumber = (index: number) => {
    const newNumbers = [...numbers]
    newNumbers.splice(index, 1)
    setNumbers(newNumbers)

    const newBetList = [...betList]
    setTotalAmount(totalAmount - newBetList[index].amount)
    newBetList.splice(index, 1)
    setBetList(newBetList)
  }

  // ฟังก์ชันคำนวณยอดเงินทั้งหมด
  const calculateTotal = () => {
    return numbers.reduce((sum, item) => sum + item.amount, 0)
  }

  // ฟังก์ชันกลับไปเลือกประเภทการแทง
  const handleBackToBetTypes = () => {
    setShowNumberInput(false)
    setShowBetTypes(true)
  }

  const confirmBetting = () => {
    if (betList.length === 0) {
      alert("กรุณาเลือกหมายเลขที่ต้องการแทงอย่างน้อย 1 รายการ")
      return
    }

    // จำลองการส่งข้อมูลไปยังเซิร์ฟเวอร์
    alert(`ยืนยันการแทงสำเร็จ! จำนวนเงินทั้งหมด: ${totalAmount} บาท`)

    // ล้างรายการแทงหลังจากยืนยันเสร็จสิ้น
    setBetList([])
    setSelectedNumbers([])
    setTotalAmount(0)
  }

  return (
    <Card className="border-2 border-blue-500/20 overflow-hidden shadow-md bg-white">
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-4 flex justify-between items-center">
        <div className="flex items-center">
          <Image src={lotteryImage || "/placeholder.svg"} alt={lotteryName} width={32} height={24} className="mr-2" />
          <h2 className="text-xl font-bold text-white">{lotteryName}</h2>
        </div>
        <div className="flex items-center bg-white/20 rounded-md px-3 py-1 text-white">
          <Clock className="h-4 w-4 mr-2" />
          <span>{timeRemaining}</span>
        </div>
      </div>

      <div className="grid md:grid-cols-12 divide-y md:divide-y-0 md:divide-x">
        {/* ส่วนแสดงรายการแทง */}
        <div className="md:col-span-7 p-4">
          <div className="mb-4">
            <h3 className="text-lg font-semibold mb-2 flex items-center">
              <Zap className="h-5 w-5 mr-2 text-blue-500" />
              รายการแทง
            </h3>

            <div className="border rounded-md overflow-hidden border-blue-200 shadow-sm">
              <div className="grid grid-cols-3 bg-gradient-to-r from-blue-50 to-blue-100 p-3 border-b border-blue-200">
                <div className="font-medium">ประเภท</div>
                <div className="font-medium">เลข</div>
                <div className="font-medium text-right">ราคา</div>
              </div>
              <div className="max-h-[400px] overflow-y-auto">
                {numbers.length > 0 ? (
                  <div className="divide-y divide-blue-200">
                    {numbers.map((item, index) => (
                      <div key={index} className="grid grid-cols-3 p-3 items-center">
                        <div className="text-sm">{item.typeLabel}</div>
                        <div className="font-medium">{item.number}</div>
                        <div className="flex items-center justify-end">
                          <span className="font-medium mr-2">฿{item.amount}</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-100"
                            onClick={() => removeNumber(index)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center text-muted-foreground">
                    <AlertCircle className="h-12 w-12 mx-auto mb-4 text-blue-500/50" />
                    <h3 className="text-lg font-medium mb-2">ยังไม่มีรายการแทง</h3>
                    <p className="text-sm">กรุณาเพิ่มตัวเลขที่ต้องการแทง</p>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 flex justify-between items-center p-3 bg-gradient-to-r from-blue-50 to-blue-100 rounded-md border border-blue-200 shadow-sm">
              <span className="font-medium">ยอดรวมทั้งหมด</span>
              <span className="text-xl font-bold text-blue-600">฿{calculateTotal().toLocaleString()}</span>
            </div>

            {numbers.length > 0 && (
              <Button
                className="w-full mt-4 h-12 text-lg font-medium bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 border-0 text-white shadow-md"
                onClick={confirmBetting}
                disabled={betList.length === 0}
              >
                ยืนยันการแทง
              </Button>
            )}
          </div>
        </div>

        {/* ส่วนเลือกประเภทการแทงและป้อนตัวเลข */}
        <div className="md:col-span-5 p-4">
          {showBetTypes && (
            <>
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <Sparkles className="h-5 w-5 mr-2 text-blue-500" />
                เลือกประเภทการแทง
              </h3>
              <BetTypeButtons onSelectBetType={handleSelectBetType} />
            </>
          )}

          {showNumberInput && (
            <>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold flex items-center">
                  <Sparkles className="h-5 w-5 mr-2 text-blue-500" />
                  ใส่ตัวเลข
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                  onClick={handleBackToBetTypes}
                >
                  <X className="h-4 w-4 mr-1" />
                  ยกเลิก
                </Button>
              </div>
              <NumberInput
                maxDigits={maxDigits}
                onNumberSubmit={handleNumberSubmit}
                betType={selectedBetType}
                betTypeLabel={selectedBetTypeLabel}
                payout={payout}
              />
              <div className="mt-4 text-sm text-muted-foreground flex items-center bg-blue-50 p-3 rounded-md border border-blue-100">
                <Info className="h-4 w-4 mr-2 text-blue-500" />
                {selectedBetType.includes("3-digit-top")
                  ? "3 ตัวตรง: ตัวเลข 3 หลักตรงกับผลรางวัล"
                  : selectedBetType.includes("3-digit-tod")
                    ? "3 ตัวโต๊ด: ตัวเลข 3 หลักตรงกับผลรางวัลโดยไม่เรียงลำดับ"
                    : selectedBetType.includes("2-digit-top")
                      ? "2 ตัวบน: ตัวเลข 2 หลักตรงกับผลรางวัลเลขท้าย 2 ตัว"
                      : selectedBetType.includes("2-digit-under")
                        ? "2 ตัวล่าง: ตัวเลข 2 หลักตรงกับผลรางวัลเลขท้าย 2 ตัว (รางวัลที่ 2)"
                        : selectedBetType.includes("run-top")
                          ? "วิ่งบน: ตัวเลข 1 หลักมีอยู่ในผลรางวัลที่ 1"
                          : "วิ่งล่าง: ตัวเลข 1 หลักมีอยู่ในผลรางวัลเลขท้าย 2 ตัว"}
              </div>
            </>
          )}
        </div>
      </div>
    </Card>
  )
}

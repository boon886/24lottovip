"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BetTypeButtons } from "@/components/lottery/bet-type-buttons"
import { NumberInput } from "@/components/lottery/number-input"
import { LotteryBettingForm } from "@/components/lottery/lottery-betting-form"

export default function BetTypeDemo() {
  const [selectedBetType, setSelectedBetType] = useState<string>("3-digit-top")
  const [selectedBetTypeLabel, setSelectedBetTypeLabel] = useState<string>("3 ตัวตรง")
  const [maxDigits, setMaxDigits] = useState<number>(3)
  const [payout, setPayout] = useState<number>(850)
  const [showNumberInput, setShowNumberInput] = useState<boolean>(false)

  // ฟังก์ชันเลือกประเภทการแทง
  const handleSelectBetType = (betType: string, label: string, digits: number, payoutRate: number) => {
    setSelectedBetType(betType)
    setSelectedBetTypeLabel(label)
    setMaxDigits(digits)
    setPayout(payoutRate)
    setShowNumberInput(true)
  }

  // ฟังก์ชันจัดการการส่งตัวเลข
  const handleNumberSubmit = (number: string, betType: string) => {
    alert(`เพิ่มเลข ${number} ประเภท ${betType} เรียบร้อยแล้ว`)
    setShowNumberInput(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">ตัวอย่างปุ่มประเภทการแทง</h1>
          <p className="text-muted-foreground">ตัวอย่างปุ่มประเภทการแทงและช่องป้อนตัวเลข</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        <Card className="md:col-span-6 border-2 border-blue-500/20 overflow-hidden shadow-md bg-white">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 border-b border-blue-200">
            <CardTitle className="flex items-center text-lg">ปุ่มประเภทการแทง</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <BetTypeButtons onSelectBetType={handleSelectBetType} />

            {showNumberInput && (
              <div className="mt-6 pt-6 border-t border-blue-200">
                <h3 className="text-lg font-semibold mb-4">ใส่ตัวเลข</h3>
                <NumberInput
                  maxDigits={maxDigits}
                  onNumberSubmit={handleNumberSubmit}
                  betType={selectedBetType}
                  betTypeLabel={selectedBetTypeLabel}
                  payout={payout}
                />
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="md:col-span-6 border-2 border-blue-500/20 overflow-hidden shadow-md bg-white">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 border-b border-blue-200">
            <CardTitle className="flex items-center text-lg">ตัวอย่างฟอร์มแทงหวย</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <LotteryBettingForm lotteryName="หวยรัฐบาลไทย" lotteryImage="/thailand-flag.png" timeRemaining="04:26:18" />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

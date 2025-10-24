"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

// ปรับปรุง interface ให้รองรับการเพิ่มรายการแทง
interface OtherBettingOptionsProps {
  onSelect?: (option: string, value: string) => void
  onAddBet?: (bet: {
    type: string
    number: string
    amount: number
    category: string
    label: string
    potentialWinning: number
    rate: number
    remove?: boolean
  }) => void
  selectedBets?: Array<{
    type: string
    number: string
    label?: string
    category: string
  }>
  betAmount?: number
}

// แก้ไขฟังก์ชัน OtherBettingOptions
export function OtherBettingOptions({
  onSelect,
  onAddBet,
  selectedBets = [],
  betAmount = 100,
}: OtherBettingOptionsProps) {
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({})

  const handleOptionSelect = (category: string, value: string) => {
    // ตรวจสอบว่าตัวเลือกนี้ถูกเลือกอยู่แล้วหรือไม่
    const isAlreadySelected = selectedOptions[category] === value

    // ถ้าเลือกอยู่แล้ว ให้ยกเลิกการเลือก
    if (isAlreadySelected) {
      const newSelectedOptions = { ...selectedOptions }
      delete newSelectedOptions[category]
      setSelectedOptions(newSelectedOptions)

      // แจ้ง parent component ว่ามีการยกเลิกการเลือก
      if (onSelect) {
        onSelect(category, "")
      }
    } else {
      // ถ้ายังไม่ได้เลือก ให้เลือกและยกเลิกตัวเลือกอื่นในหมวดหมู่เดียวกัน
      const newSelectedOptions = { ...selectedOptions, [category]: value }
      setSelectedOptions(newSelectedOptions)

      if (onSelect) {
        onSelect(category, value)
      }
    }
    // ไม่เพิ่มรายการเดิมพันอัตโนมัติ - ให้ผู้ใช้กดปุ่มยืนยันเท่านั้น
  }

  // เพิ่มฟังก์ชันสำหรับยืนยันการเลือกและเพิ่มรายการเดิมพัน
  const handleConfirmBet = () => {
    if (onAddBet && Object.keys(selectedOptions).length > 0) {
      // เพิ่มรายการแทงสำหรับทุกตัวเลือกที่เลือกไว้
      Object.entries(selectedOptions).forEach(([category, value]) => {
        const rate = 1.95
        onAddBet({
          type: `${category}-${value}`,
          number: value,
          label: `${category} - ${value}`,
          amount: betAmount,
          category,
          potentialWinning: betAmount * rate,
          rate,
        })
      })
      
      // รีเซ็ตตัวเลือกหลังจากเพิ่มรายการแทง
      setSelectedOptions({})
    }
  }

  const options = [
    {
      category: "สูง/ต่ำ บน",
      options: [
        { value: "ต่ำ", payout: 1.95, description: "เดิมพันว่าผลรวมของเลขที่ออกจะต่ำกว่า 50" },
        { value: "สูง", payout: 1.95, description: "เดิมพันว่าผลรวมของเลขที่ออกจะสูงกว่า 50" },
      ],
    },
    {
      category: "สูง/ต่ำ ล่าง",
      options: [
        { value: "ต่ำ", payout: 1.95, description: "เดิมพันว่าผลรวมของเลขท้ายจะต่ำกว่า 50" },
        { value: "สูง", payout: 1.95, description: "เดิมพันว่าผลรวมของเลขท้ายจะสูงกว่า 50" },
      ],
    },
    {
      category: "คู่/คี่ บน",
      options: [
        { value: "คู่", payout: 1.95, description: "เดิมพันว่าเลขที่ออกจะเป็นเลขคู่" },
        { value: "คี่", payout: 1.95, description: "เดิมพันว่าเลขที่ออกจะเป็นเลขคี่" },
      ],
    },
    {
      category: "คู่/คี่ ล่าง",
      options: [
        { value: "คู่", payout: 1.95, description: "เดิมพันว่าเลขท้ายจะเป็นเลขคู่" },
        { value: "คี่", payout: 1.95, description: "เดิมพันว่าเลขท้ายจะเป็นเลขคี่" },
      ],
    },
  ]

  const isOptionSelected = (category: string, value: string) => {
    // ตรวจสอบว่าตัวเลือกนี้ถูกเลือกในรายการแทงหรือไม่
    return (
      selectedBets?.some((bet) => bet.type === `${category}-${value}` && bet.category === category) ||
      selectedOptions[category] === value
    )
  }

  return (
    <div className="w-full space-y-6">
      {options.map((categoryOption) => (
        <div key={categoryOption.category} className="space-y-3">
          <h3 className="text-sm font-medium text-gray-700">{categoryOption.category}</h3>
          <div className="grid grid-cols-2 gap-3">
            {categoryOption.options.map((option) => (
              <button
                key={`${categoryOption.category}-${option.value}`}
                onClick={() => handleOptionSelect(categoryOption.category, option.value)}
                className={cn(
                  "py-3 px-4 rounded-md text-white font-medium text-center transition-all relative",
                  isOptionSelected(categoryOption.category, option.value)
                    ? "bg-blue-700"
                    : "bg-blue-600 hover:bg-blue-700",
                )}
              >
                <div className="flex flex-col items-center">
                  <span className="text-center whitespace-normal">{option.value}</span>
                  <Badge
                    variant="secondary"
                    className={cn(
                      "mt-1 border-transparent",
                      isOptionSelected(categoryOption.category, option.value)
                        ? "bg-white text-blue-600"
                        : "bg-blue-100 text-blue-800",
                    )}
                  >
                    X{option.payout}
                  </Badge>
                </div>
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {categoryOption.options[0].description} / {categoryOption.options[1].description}
          </p>
        </div>
      ))}
      
      {/* แสดงปุ่มยืนยันการเลือกเสมอ */}
        <div className="mt-6">
          <Button
            onClick={handleConfirmBet}
          disabled={Object.keys(selectedOptions).length === 0}
          className="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-medium rounded-md shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ยืนยันการเลือก
          </Button>
        </div>
    </div>
  )
}

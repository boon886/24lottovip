"use client"

import { useCallback } from "react"
import { cn } from "@/lib/utils"

interface NumberSetGridProps {
  selectedNumbers: string[]
  onSelectNumber: (number: string) => void
  betType: string
}

export function NumberSetGrid({ selectedNumbers, onSelectNumber, betType }: NumberSetGridProps) {
  // ตรวจสอบว่าเป็นประเภทการแทงกี่หลัก
  const getDigits = useCallback(() => {
    if (betType.includes("3-digit")) {
      return 3
    } else if (betType.includes("2-digit")) {
      return 2
    } else if (betType.includes("run")) {
      return 1
    }
    return 2 // ค่าเริ่มต้น
  }, [betType])

  // สร้างตารางตัวเลข
  const renderNumberGrid = useCallback(() => {
    const digits = getDigits()

    if (digits === 1) {
      // สร้างตัวเลข 0-9 สำหรับวิ่ง
      return (
        <div className="grid grid-cols-5 gap-2">
          {Array.from({ length: 10 }, (_, i) => i.toString()).map((num) => (
            <button
              key={num}
              className={cn(
                "h-12 rounded-md flex items-center justify-center font-bold text-lg",
                selectedNumbers.includes(num)
                  ? "bg-blue-500 text-white"
                  : "bg-white text-blue-800 border border-blue-200 hover:bg-blue-50",
              )}
              onClick={() => onSelectNumber(num)}
            >
              {num}
            </button>
          ))}
        </div>
      )
    } else if (digits === 2) {
      // สร้างตัวเลข 00-99 สำหรับ 2 หลัก
      return (
        <div className="grid grid-cols-10 gap-2">
          {Array.from({ length: 100 }, (_, i) => i.toString().padStart(2, "0")).map((num) => (
            <button
              key={num}
              className={cn(
                "h-10 rounded-md flex items-center justify-center",
                selectedNumbers.includes(num)
                  ? "bg-blue-500 text-white"
                  : "bg-white text-blue-800 border border-blue-200 hover:bg-blue-50",
              )}
              onClick={() => onSelectNumber(num)}
            >
              {num}
            </button>
          ))}
        </div>
      )
    } else {
      // สำหรับ 3 หลัก แสดงเฉพาะตัวเลขที่ใช้บ่อย
      const commonNumbers = [
        "000",
        "111",
        "222",
        "333",
        "444",
        "555",
        "666",
        "777",
        "888",
        "999",
        "123",
        "234",
        "345",
        "456",
        "567",
        "678",
        "789",
        "890",
        "901",
        "012",
        "100",
        "200",
        "300",
        "400",
        "500",
        "600",
        "700",
        "800",
        "900",
        "001",
        "002",
        "003",
        "004",
        "005",
        "006",
        "007",
        "008",
        "009",
      ]

      return (
        <div className="grid grid-cols-5 gap-2">
          {commonNumbers.map((num) => (
            <button
              key={num}
              className={cn(
                "h-10 rounded-md flex items-center justify-center",
                selectedNumbers.includes(num)
                  ? "bg-blue-500 text-white"
                  : "bg-white text-blue-800 border border-blue-200 hover:bg-blue-50",
              )}
              onClick={() => onSelectNumber(num)}
            >
              {num}
            </button>
          ))}
        </div>
      )
    }
  }, [getDigits, selectedNumbers, onSelectNumber])

  return <div className="mt-4">{renderNumberGrid()}</div>
}

"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface BetTypeButtonsProps {
  onSelectBetType: (betType: string, label: string, digits: number, payout: string) => void
  className?: string
}

export function BetTypeButtons({ onSelectBetType, className }: BetTypeButtonsProps) {
  const [activeCategory, setActiveCategory] = useState<string>("3-digit")

  // ข้อมูลประเภทการแทงหวย
  const betCategories = [
    { id: "3-digit", label: "3 ตัว" },
    { id: "2-digit", label: "2 ตัว" },
    { id: "run", label: "วิ่ง" },
  ]

  // ข้อมูลประเภทการแทงหวยย่อย
  const betTypes = {
    "3-digit": [
      { id: "3บน", label: "3 ตัวตรง", payout: "850/90/90", digits: 3, color: "bg-blue-100" },
      { id: "3บน", label: "3 ตัวกลับ", payout: "850/90/90", digits: 3, color: "bg-blue-100" },
      { id: "3โต้ด", label: "3 ตัวโต๊ด", payout: "150/90/90", digits: 3, color: "bg-white" },
      { id: "3บน", label: "3 ตัวตรง/โต๊ด", payout: "850/90/90", digits: 3, color: "bg-white" },
    ],
    "2-digit": [
      { id: "2บน", label: "2 ตัวบน", payout: "90/90/90", digits: 2, color: "bg-blue-100" },
      { id: "2ล่าง", label: "2 ตัวล่าง", payout: "90/90/90", digits: 2, color: "bg-white" },
    ],
    run: [
      { id: "วิ่งบน", label: "วิ่งบน", payout: "3.2/90/90", digits: 1, color: "bg-blue-100" },
      { id: "วิ่งล่าง", label: "วิ่งล่าง", payout: "4.2/90/90", digits: 1, color: "bg-white" },
    ],
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* ปุ่มเลือกหมวดหมู่ */}
      <div className="grid grid-cols-3 gap-2">
        {betCategories.map((category) => (
          <Button
            key={category.id}
            type="button"
            variant={activeCategory === category.id ? "default" : "outline"}
            className={cn(
              "h-10 text-sm font-medium",
              activeCategory === category.id
                ? "bg-blue-500 hover:bg-blue-600 text-white"
                : "border-blue-200 hover:bg-blue-50 text-blue-700",
            )}
            onClick={() => setActiveCategory(category.id)}
          >
            {category.label}
          </Button>
        ))}
      </div>

      {/* ปุ่มเลือกประเภทการแทงย่อย */}
      <div className="grid grid-cols-2 gap-3">
        {betTypes[activeCategory as keyof typeof betTypes].map((type) => (
          <button
            key={type.id}
            type="button"
            className={cn(
              "flex flex-col items-center justify-center h-auto min-h-[4.5rem] py-2 rounded-md border border-blue-200 shadow-sm transition-all",
              type.color,
              "hover:border-blue-400 hover:shadow-md",
            )}
            onClick={() => onSelectBetType(type.id, type.label, type.digits, type.payout)}
          >
            <div className="flex flex-col items-center px-2">
              <span className="text-sm font-medium text-blue-800 text-center mb-1 line-clamp-2 whitespace-normal">
                {type.label}
              </span>
              <span className="text-xs font-medium text-orange-500 mt-1 bg-white/70 px-2 py-0.5 rounded-full">
                X{type.payout}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

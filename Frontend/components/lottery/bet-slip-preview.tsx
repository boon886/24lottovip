import { cn } from "@/lib/utils"
import { Check, X } from "lucide-react"

interface BetSlipNumber {
  number: string
  amount: number
  isWinning?: boolean
}

interface BetSlipGroup {
  type: string
  label: string
  numbers: BetSlipNumber[]
  amountPerNumber: number
}

interface BetSlipPreviewProps {
  groups: BetSlipGroup[]
  className?: string
}

export function BetSlipPreview({ groups, className }: BetSlipPreviewProps) {
  const totalNumbers = groups.reduce((sum, group) => sum + group.numbers.length, 0)

  const getNumberColor = (isWinning?: boolean) => {
    if (typeof isWinning === 'undefined') {
      return "bg-gradient-to-r from-blue-500 to-blue-600" // ยังไม่ประกาศผล
    }
    return isWinning
      ? "bg-gradient-to-r from-green-500 to-green-600" // ถูกรางวัล
      : "bg-gradient-to-r from-red-500 to-red-600" // ไม่ถูกรางวัล
  }

  return (
    <div className={cn("bg-gray-50 rounded-lg p-4", className)}>
      <h3 className="text-sm font-medium text-gray-700 mb-3">
        รายการที่แทง ({totalNumbers} ตัวเลข)
      </h3>
      <div className="space-y-4">
        {groups.map((group, groupIndex) => (
          <div key={groupIndex} className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-medium text-gray-500">
                {group.label} ({group.numbers.length} ตัวเลข) - {group.amountPerNumber} บาท/เลข
              </h4>
              <div className="flex items-center gap-2">
                {group.numbers.some(n => n.isWinning) && (
                  <span className="text-xs text-green-600 font-medium bg-green-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Check className="w-3 h-3" />
                    ถูกรางวัล
                  </span>
                )}
                {group.numbers.some(n => n.isWinning === false) && (
                  <span className="text-xs text-red-600 font-medium bg-red-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <X className="w-3 h-3" />
                    ไม่ถูกรางวัล
                  </span>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {group.numbers.map((num, numIndex) => (
                <div key={numIndex} className="relative group">
                  <div className={cn(
                    "px-3 py-1.5 rounded-md text-white font-medium text-sm shadow-sm",
                    getNumberColor(num.isWinning),
                    {
                      "ring-2 ring-offset-2 ring-green-500": num.isWinning === true,
                      "ring-2 ring-offset-2 ring-red-500": num.isWinning === false
                    }
                  )}>
                    {num.number}
                    <div className="absolute -top-2 -right-2">
                      {num.isWinning === true && (
                        <div className="bg-green-500 rounded-full p-0.5">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                      )}
                      {num.isWinning === false && (
                        <div className="bg-red-500 rounded-full p-0.5">
                          <X className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="absolute -bottom-5 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-black text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                    {num.isWinning ? "ถูกรางวัล" : num.isWinning === false ? "ไม่ถูกรางวัล" : "รอผล"}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ตัวอย่างการใช้งาน:
/*
const groups = [
  {
    type: "3-digit-top",
    label: "3 ตัวบน",
    numbers: [
      { number: "111", amount: 50, isWinning: true },
      { number: "222", amount: 50, isWinning: false },
      { number: "333", amount: 50 }
    ],
    amountPerNumber: 50
  },
  {
    type: "2-digit-top",
    label: "2 ตัวบน",
    numbers: [
      { number: "11", amount: 100, isWinning: true },
      { number: "22", amount: 100, isWinning: false },
      { number: "33", amount: 100 }
    ],
    amountPerNumber: 100
  },
  {
    type: "2-digit-under",
    label: "2 ตัวล่าง",
    numbers: [
      { number: "44", amount: 100, isWinning: false },
      { number: "55", amount: 100, isWinning: true },
      { number: "66", amount: 100 }
    ],
    amountPerNumber: 100
  }
]

<BetSlipPreview groups={groups} />
*/ 
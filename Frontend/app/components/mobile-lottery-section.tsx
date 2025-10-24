"use client"

import { useState } from "react"
import { ChevronDown, ChevronUp } from "lucide-react"
import Image from "next/image"
import LotteryResultCardMobile from "@/components/lottery-result-card-mobile"

interface Lottery {
  id: number
  name: string
  payout: string
}

interface MobileLotterySectionProps {
  title: string
  flagSrc: string
  lotteries: Lottery[]
  initialExpanded?: boolean
}

export default function MobileLotterySection({
  title,
  flagSrc,
  lotteries,
  initialExpanded = false,
}: MobileLotterySectionProps) {
  const [isExpanded, setIsExpanded] = useState(initialExpanded)

  return (
    <div className="mb-4 border border-gray-200 rounded-lg overflow-hidden shadow-sm">
      <div
        className="flex items-center justify-between p-3 bg-gray-50 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center">
          <Image src={flagSrc || "/placeholder.svg"} alt={title} width={24} height={18} className="mr-2" />
          <h3 className="font-bold">{title}</h3>
          <span className="ml-2 text-xs text-gray-500">({lotteries.length})</span>
        </div>
        {isExpanded ? (
          <ChevronUp className="h-5 w-5 text-gray-500" />
        ) : (
          <ChevronDown className="h-5 w-5 text-gray-500" />
        )}
      </div>

      {isExpanded && (
        <div className="p-3 grid grid-cols-1 gap-3">
          {lotteries.map((lottery) => (
            <LotteryResultCardMobile
              key={lottery.id}
              id={lottery.id.toString()}
              name={lottery.name}
              flagSrc={flagSrc}
              date="16 พ.ค. 2566"
              threeDigitTop="123"
              twoDigitBottom="45"
              bgColor="bg-blue-50"
            />
          ))}
        </div>
      )}
    </div>
  )
}

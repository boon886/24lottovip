"use client"

import { Card } from "@/components/ui/card"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Trophy } from "lucide-react"

interface LotteryResultCardGridProps {
  id: string
  name: string
  flagSrc: string
  date: string
  threeDigitTop: string
  twoDigitBottom: string
  bgColor?: string
  textColor?: string
}

export default function LotteryResultCardGrid({
  id,
  name,
  flagSrc,
  date,
  threeDigitTop,
  twoDigitBottom,
  bgColor = "from-blue-500 to-blue-600",
  textColor = "text-white",
}: LotteryResultCardGridProps) {
  return (
    <Card className="overflow-hidden border border-gray-200 shadow-sm hover:shadow-md transition-all duration-300">
      <div className={`flex items-center justify-between p-2 bg-gradient-to-r ${bgColor}`}>
        <div className="flex items-center">
          <Image src={flagSrc || "/placeholder.svg"} alt={name} width={20} height={15} className="mr-2 rounded-sm" />
          <h4 className={`font-medium text-sm ${textColor} truncate max-w-[80px]`}>{name}</h4>
        </div>
        <Badge className="bg-white/20 text-white border-0 text-xs backdrop-blur-sm">{date.split(" ").pop()}</Badge>
      </div>
      <div className="p-2">
        <div className="grid grid-cols-2 gap-2 mb-2">
          <div>
            <div className="text-xs text-gray-500 text-center mb-1">3 ตัวบน</div>
            <div className="flex justify-center">
              {threeDigitTop.split("").map((digit, idx) => (
                <div
                  key={idx}
                  className="w-7 h-8 flex items-center justify-center text-sm font-bold bg-gradient-to-b from-blue-50 to-blue-100 rounded-md border border-blue-200 mx-0.5 shadow-sm"
                >
                  {digit}
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-500 text-center mb-1">2 ตัวล่าง</div>
            <div className="flex justify-center">
              {twoDigitBottom.split("").map((digit, idx) => (
                <div
                  key={idx}
                  className="w-7 h-8 flex items-center justify-center text-sm font-bold bg-gradient-to-b from-blue-50 to-blue-100 rounded-md border border-blue-200 mx-0.5 shadow-sm"
                >
                  {digit}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="flex space-x-2">
          <Link href={`/lottery-results?id=${id}`} className="flex-1">
            <Button variant="outline" className="w-full border-blue-200 text-blue-600 hover:bg-blue-50 text-xs h-8">
              <Trophy className="h-3 w-3 mr-1" />
              ดูผล
            </Button>
          </Link>
          <Link href={`/lottery-betting?id=${id}`} className="flex-1">
            <Button className="w-full bg-blue-500 hover:bg-blue-600 text-white text-xs h-8">แทงหวย</Button>
          </Link>
        </div>
      </div>
    </Card>
  )
}

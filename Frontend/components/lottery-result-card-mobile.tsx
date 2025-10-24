"use client"

import { Card } from "@/components/ui/card"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"

interface LotteryResultCardMobileProps {
  id: string
  name: string
  flagSrc: string
  date: string
  threeDigitTop?: string
  twoDigitBottom?: string
  bgColor: string
}

export default function LotteryResultCardMobile({
  id,
  name,
  flagSrc,
  date,
  threeDigitTop = "xxx",
  twoDigitBottom = "xx",
  bgColor,
}: LotteryResultCardMobileProps) {
  return (
    <Card className="rounded-lg bg-white text-gray-800 border border-blue-100 shadow-sm hover:shadow-md transition-all">
      <div className={`${bgColor} text-gray-800 px-3 py-1 text-sm font-medium flex items-center justify-between`}>
        <div className="flex items-center">
          <Image src={flagSrc || "/placeholder.svg"} alt={name} width={16} height={12} className="mr-2" />
          <span className="truncate">{name}</span>
        </div>
        <div className="text-xs">{date}</div>
      </div>
      <div className="grid grid-cols-2 gap-2 p-2">
        <div>
          <div className="text-xs text-gray-500 text-center mb-1">3ตัวบน</div>
          <div className="border rounded-sm p-2 text-center">{threeDigitTop}</div>
        </div>
        <div>
          <div className="text-xs text-gray-500 text-center mb-1">2ตัวล่าง</div>
          <div className="border rounded-sm p-2 text-center">{twoDigitBottom}</div>
        </div>
      </div>
      <div className="px-2 pb-2">
        <Link href={`/lottery-betting?id=${id}`}>
          <Button className="w-full bg-blue-500 hover:bg-blue-600 text-white shadow-sm text-xs h-7">แทงหวย</Button>
        </Link>
      </div>
    </Card>
  )
}

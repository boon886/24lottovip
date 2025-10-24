"use client"

import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Clock } from "lucide-react"

interface UpcomingLotteryCardMobileProps {
  id: string
  name: string
  image?: string
  time: string
  status: "upcoming" | "open" | "closed" | "drawing"
  hours: string
  minutes: string
}

export function UpcomingLotteryCardMobile({
  id,
  name,
  image = "/images/default-lottery.png",
  time,
  status,
  hours,
  minutes
}: UpcomingLotteryCardMobileProps) {
  return (
    <div className="rounded-lg bg-white text-gray-800 shadow-sm overflow-hidden border border-gray-200 hover:shadow-md transition-all duration-300">
      <div className="h-1 bg-gradient-to-r from-blue-500 to-blue-600"></div>
      <div className="p-3">
        {/* หัวข้อและชื่อหวย */}
        <div className="flex items-center mb-2">
          <div className="relative w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center mr-2 overflow-hidden">
            <Image
              alt={name}
              src={image}
              fill
              className="object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-bold text-base text-gray-800 truncate">{name}</h3>
          </div>
        </div>

        {/* เวลาและสถานะ */}
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center text-sm text-gray-600">
            <Clock className="w-4 h-4 mr-1" />
            <span className="truncate">{time}</span>
          </div>
          <div className="inline-flex items-center rounded-full border font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 hover:bg-blue-600 bg-blue-100 text-blue-700 border-blue-200 text-xs px-2 py-0.5 whitespace-nowrap">
            {status === "upcoming" && "เร็วๆ นี้"}
            {status === "open" && "เปิดรับแทง"}
            {status === "closed" && "ปิดรับแทง"}
            {status === "drawing" && "กำลังออกผล"}
          </div>
        </div>

        {/* เวลาที่เหลือ */}
        <div className="bg-blue-50 rounded-md p-2 mb-2 border border-blue-100">
          <div className="text-sm text-center text-gray-500 mb-1">เหลือเวลา</div>
          <div className="flex justify-center space-x-1.5">
            <div className="flex flex-col items-center">
              <div className="bg-blue-100 text-blue-800 font-bold rounded px-2 py-1 text-sm">
                {hours}
              </div>
              <span className="text-xs text-gray-500">ชม.</span>
            </div>
            <span className="text-blue-800 font-bold text-sm self-start mt-1">:</span>
            <div className="flex flex-col items-center">
              <div className="bg-blue-100 text-blue-800 font-bold rounded px-2 py-1 text-sm">
                {minutes}
              </div>
              <span className="text-xs text-gray-500">นาที</span>
            </div>
          </div>
        </div>

        {/* ปุ่มแทงหวย */}
        <Link href={`/lottery-betting?id=${id}`}>
          <Button className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 w-full bg-blue-600 hover:bg-blue-700 text-white text-sm h-10">
            แทงหวย
          </Button>
        </Link>
      </div>
    </div>
  )
} 
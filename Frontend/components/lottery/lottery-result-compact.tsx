"use client"

import Image from "next/image"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useScreenSize } from "@/hooks/use-screen-size"
import type { LotteryType } from "@/types/lottery"

interface LotteryResultCompactProps {
  id: string
  name: string
  date: string
  time: string
  topDigits: string[]
  bottomDigits: string[]
  status: "open" | "closed" | "drawing" | "completed"
  type: LotteryType
  onViewResult?: (id: string) => void
  onPlaceBet?: (id: string) => void
}

export function LotteryResultCompact({
  id,
  name,
  date,
  time,
  topDigits,
  bottomDigits,
  status,
  type,
  onViewResult,
  onPlaceBet,
}: LotteryResultCompactProps) {
  const { isMobile } = useScreenSize()

  // กำหนดสีพื้นหลังตามประเภทหวย
  const getBgColor = () => {
    switch (type) {
      case "thai":
        return "bg-red-500"
      case "laos":
        return "bg-blue-500"
      case "hanoi":
      case "hanoi-special":
        return "bg-green-500"
      case "malay":
        return "bg-yellow-500"
      case "yeekee":
        return "bg-purple-500"
      default:
        return "bg-gray-500"
    }
  }

  // กำหนดไอคอนธงตามประเภทหวย
  const getFlagIcon = () => {
    switch (type) {
      case "thai":
        return "/thailand-flag.png"
      case "laos":
        return "/laos-flag.png"
      case "hanoi":
      case "hanoi-special":
        return "/vietnam-flag.png"
      case "malay":
        return "/malaysia-flag.png"
      default:
        return "/international-flags.png"
    }
  }

  // แปลสถานะเป็นภาษาไทย
  const getStatusText = () => {
    switch (status) {
      case "open":
        return "เปิดรับแทง"
      case "closed":
        return "ปิดรับแทง"
      case "drawing":
        return "กำลังออกผล"
      case "completed":
        return "ออกผลแล้ว"
      default:
        return "ไม่ทราบสถานะ"
    }
  }

  // กำหนดสีของ Badge ตามสถานะ
  const getStatusColor = () => {
    switch (status) {
      case "open":
        return "bg-green-100 text-green-800 border-green-200"
      case "closed":
        return "bg-red-100 text-red-800 border-red-200"
      case "drawing":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "completed":
        return "bg-blue-100 text-blue-800 border-blue-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  return (
    <Card className={`overflow-hidden border-0 shadow-md ${getBgColor()}`}>
      <CardContent className="p-0">
        <div className="relative p-3">
          {/* ส่วนหัวการ์ด */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 relative flex-shrink-0">
                <Image
                  src={getFlagIcon() || "/placeholder.svg"}
                  alt={`${name} flag`}
                  fill
                  className="object-cover rounded-full"
                />
              </div>
              <h3 className="text-sm font-medium text-white truncate max-w-[110px]">{name}</h3>
            </div>
            <Badge className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor()}`} variant="outline">
              {getStatusText()}
            </Badge>
          </div>

          {/* วันที่และเวลา */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1 text-white/90">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-3.5 h-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <span className="text-xs">{date}</span>
            </div>
            <div className="flex items-center gap-1 text-white/90">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-3.5 h-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span className="text-xs">{time}</span>
            </div>
          </div>

          {/* ผลรางวัล */}
          <div className="mb-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-white/90">3 ตัวบน</span>
              <span className="text-xs text-white/90">2 ตัวล่าง</span>
            </div>
            <div className="flex justify-between">
              {/* 3 ตัวบน */}
              <div className="flex gap-0.5">
                {topDigits.map((digit, index) => (
                  <div
                    key={`top-${index}`}
                    className="w-6 h-6 bg-white rounded-md flex items-center justify-center text-sm font-medium text-gray-800"
                  >
                    {digit}
                  </div>
                ))}
              </div>

              {/* 2 ตัวล่าง */}
              <div className="flex gap-0.5">
                {bottomDigits.map((digit, index) => (
                  <div
                    key={`bottom-${index}`}
                    className="w-6 h-6 bg-white rounded-md flex items-center justify-center text-sm font-medium text-gray-800"
                  >
                    {digit}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ปุ่มดำเนินการ */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-1 h-8 bg-white/20 text-white border-white/30 hover:bg-white/30 hover:text-white"
              onClick={() => onViewResult?.(id)}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-4 h-4 mr-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                />
              </svg>
              ดูผล
            </Button>
            <Button
              size="sm"
              className="flex-1 h-8 bg-blue-500 hover:bg-blue-600 text-white"
              onClick={() => onPlaceBet?.(id)}
              disabled={status !== "open"}
            >
              แทงหวย
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

"use client"

import Image from "next/image"
import LiveCountdownTimer from "@/components/live-countdown-timer"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Star, Clock, Calendar, Bell, Tag } from "lucide-react"

interface LotteryInfo {
  id: string
  name: string
  countryCode: string
  drawDate: Date
  closeTime: string
  openTime: string
  payRates: string
  stars: number
  maxStars: number
  image?: string
}

interface UpcomingDrawCardProps {
  lotteryInfo: LotteryInfo
  className?: string
}

export function UpcomingDrawCard({ lotteryInfo, className }: UpcomingDrawCardProps) {
  const drawTime = new Intl.DateTimeFormat('th-TH', {
    hour: '2-digit',
    minute: '2-digit'
  }).format(lotteryInfo.drawDate)

  return (
    <div className={cn(
      "relative rounded-xl border border-gray-200 bg-white",
      "overflow-hidden shadow-lg transition-all duration-300 ease-in-out hover:shadow-xl hover:scale-[1.01]",
      "flex flex-col",
      className
    )}>
      <div className="h-1.5 bg-green-500"></div>

      <div className="p-4 flex-grow flex flex-col justify-between">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            {lotteryInfo.image ? (
              <Image 
                src={lotteryInfo.image} 
                alt={lotteryInfo.name}
                width={40}
                height={40}
                className="rounded-full border-2 border-white shadow-md"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center border-2 border-white shadow-md">
                <span className="text-sm font-bold text-gray-600">
                  {lotteryInfo.countryCode}
                </span>
              </div>
            )}
            <div>
              <h3 className="text-md font-bold text-gray-800 leading-tight">
                {lotteryInfo.name}
              </h3>
              <div className="flex items-center gap-0.5 mt-1">
                {[...Array(lotteryInfo.maxStars)].map((_, i) => (
                  <Star
                    key={i}
                    className={cn(
                      "w-3.5 h-3.5",
                      i < lotteryInfo.stars 
                        ? "text-yellow-400 fill-yellow-400" 
                        : "text-gray-300"
                    )}
                  />
                ))}
              </div>
            </div>
          </div>
          
          <div className="flex flex-col items-end text-right">
            <div className="bg-green-100 text-green-700 text-xs font-semibold px-2.5 py-1 rounded-full border border-green-200">
              เปิดรับแทง
            </div>
            <span className="text-xs text-gray-500 mt-1 flex items-center">
              <Clock size={12} className="mr-1 text-gray-400" />
              {drawTime} น.
            </span>
          </div>
        </div>

        <div className="my-3 text-center">
          <LiveCountdownTimer 
            targetDate={lotteryInfo.drawDate}
            variant="default"
            size="md"
            showLabels={true}
            showTitle={true}
            title="เหลือเวลา"
            className="mx-auto"
          />
        </div>

        <div className="space-y-1.5 text-xs text-gray-600 mb-4">
          <div className="flex items-center">
            <Clock size={14} className="mr-1.5 text-gray-400" />
            <span>ปิดรับแทง {lotteryInfo.closeTime} น.</span>
          </div>
          <div className="flex items-center">
            <Tag size={14} className="mr-1.5 text-gray-400" />
            <span>จ่าย {lotteryInfo.payRates}</span>
          </div>
           <div className="flex items-center">
            <Calendar size={14} className="mr-1.5 text-gray-400" />
            <span>{new Intl.DateTimeFormat('th-TH', { day: 'numeric', month: 'short', year: 'numeric' }).format(lotteryInfo.drawDate)}</span>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" size="sm" className="flex items-center justify-center text-gray-700 border-gray-300 hover:bg-gray-50">
            <Bell size={14} className="mr-1.5" />
            แจ้งเตือน
          </Button>
          <Button variant="default" size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
            แทงหวย
          </Button>
        </div>
      </div>
    </div>
  )
} 
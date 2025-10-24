import Link from "next/link"
import Image from "next/image"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Clock, Award } from "lucide-react"
import type { Lottery } from "@/types/lottery"

interface LotteryCategoryProps {
  title: string
  lotteries: Lottery[]
}

export default function LotteryCategory({ title, lotteries }: LotteryCategoryProps) {
  // ฟังก์ชันแสดงธงชาติตามประเภทหวย
  const getLotteryFlag = (lotteryName: string) => {
    // ใช้ default-lottery.png สำหรับทุกประเภทหวย เนื่องจากไม่มีรูปธงชาติ
    return "/images/default-lottery.png"
  }

  // สุ่มเวลาปิดรับแทง (เพื่อการสาธิต)
  const getRandomCloseTime = () => {
    const hours = Math.floor(Math.random() * 24)
      .toString()
      .padStart(2, "0")
    const minutes = Math.floor(Math.random() * 60)
      .toString()
      .padStart(2, "0")
    return `${hours}:${minutes}`
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {lotteries.map((lottery) => {
          // สุ่มสถานะ (เปิด/ปิด) สำหรับการสาธิต
          const isOpen = Math.random() > 0.3
          const closeTime = getRandomCloseTime()

          return (
            <Card
              key={lottery.id}
              className="overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 bg-white"
            >
              <div className="h-1 bg-gradient-to-r from-blue-500 to-blue-600"></div>
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center">
                    <Image
                      src={getLotteryFlag(lottery.name) || "/placeholder.svg"}
                      alt={lottery.name}
                      width={20}
                      height={14}
                      className="mr-2"
                    />
                    <h3 className="font-bold text-sm">{lottery.name}</h3>
                  </div>
                  <Badge
                    variant={isOpen ? "outline" : "destructive"}
                    className={isOpen ? "bg-green-50 text-green-700 border-green-200" : ""}
                  >
                    {isOpen ? "เปิดรับแทง" : "ปิดรับแทง"}
                  </Badge>
                </div>

                <div className="flex items-center text-xs text-gray-500 mb-2">
                  <Clock size={12} className="mr-1" />
                  <span>ปิดรับ {closeTime} น.</span>
                </div>

                <div className="flex items-center text-xs text-gray-500 mb-3">
                  <Award size={12} className="mr-1" />
                  <span>อัตราจ่าย {lottery.payout}</span>
                </div>

                <Link href={`/lottery-betting?id=${lottery.id}`} passHref>
                  <Button
                    className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
                    disabled={!isOpen}
                  >
                    แทงหวย
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

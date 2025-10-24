import { lotteries } from "@/data/lotteries"
import Image from "next/image"
import { Badge } from "@/components/ui/badge"

export default function UpcomingDraws() {
  // สุ่มเวลาที่เหลือก่อนออกรางวัล (เพื่อการสาธิต)
  const getRandomTime = () => {
    const hours = Math.floor(Math.random() * 24)
    const minutes = Math.floor(Math.random() * 60)
    return { hours, minutes }
  }

  // ฟังก์ชันแสดงธงชาติตามประเภทหวย
  const getLotteryFlag = (lotteryName: string) => {
    // ใช้ default-lottery.png สำหรับทุกประเภทหวย เนื่องจากไม่มีรูปธงชาติ
    return "/images/default-lottery.png"
  }

  // สุ่มเลือกหวยที่กำลังจะออกรางวัล
  const upcomingLotteries = lotteries
    .sort(() => 0.5 - Math.random())
    .slice(0, 5)
    .map((lottery) => {
      const time = getRandomTime()
      return {
        ...lottery,
        timeRemaining: time,
      }
    })
    .sort((a, b) => {
      const aTime = a.timeRemaining.hours * 60 + a.timeRemaining.minutes
      const bTime = b.timeRemaining.hours * 60 + b.timeRemaining.minutes
      return aTime - bTime
    })

  return (
    <div className="space-y-3">
      {upcomingLotteries.map((lottery) => {
        const { hours, minutes } = lottery.timeRemaining
        let timeColor = "text-green-600"
        let bgColor = "bg-green-50"

        if (hours < 1) {
          timeColor = "text-red-600"
          bgColor = "bg-red-50"
        } else if (hours < 3) {
          timeColor = "text-yellow-600"
          bgColor = "bg-yellow-50"
        }

        return (
          <div
            key={lottery.id}
            className="flex items-center justify-between p-3 rounded-lg border border-gray-100 bg-white hover:border-blue-200 transition-colors"
          >
            <div className="flex items-center space-x-3">
              <Image
                src={getLotteryFlag(lottery.name) || "/placeholder.svg"}
                alt={lottery.name}
                width={24}
                height={16}
                className="rounded-sm"
              />
              <div>
                <h4 className="font-medium text-sm">{lottery.name}</h4>
                <p className="text-xs text-gray-500">อัตราจ่าย {lottery.payout}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs font-medium text-gray-500">เหลือเวลา</div>
              <div className={`text-sm font-bold ${timeColor}`}>
                <Badge className={`${bgColor} border-0 ${timeColor}`}>
                  {hours}:{minutes.toString().padStart(2, "0")}
                </Badge>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

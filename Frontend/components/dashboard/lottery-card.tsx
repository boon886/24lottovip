import { Clock, Award } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import type { Lottery } from "@/types/lottery"

interface LotteryCardProps {
  lottery: Lottery
}

export default function LotteryCard({ lottery }: LotteryCardProps) {
  // สุ่มเวลาปิดรับแทง (เพื่อการสาธิต)
  const hours = Math.floor(Math.random() * 24)
    .toString()
    .padStart(2, "0")
  const minutes = Math.floor(Math.random() * 60)
    .toString()
    .padStart(2, "0")
  const closeTime = `${hours}:${minutes}`

  // สุ่มสถานะ (เปิด/ปิด) สำหรับการสาธิต
  const isOpen = Math.random() > 0.3

  // กำหนดสีพื้นหลังตามประเภทหวย
  let bgColor = "from-blue-500 to-purple-600"
  let badgeColor = "bg-blue-500/20 text-blue-400"

  if (lottery.name.includes("รัฐบาลไทย") || lottery.name.includes("ออมสิน") || lottery.name.includes("ธกส")) {
    bgColor = "from-red-500 to-yellow-500"
    badgeColor = "bg-red-500/20 text-red-400"
  } else if (lottery.name.includes("ลาว")) {
    bgColor = "from-blue-500 to-cyan-400"
    badgeColor = "bg-blue-500/20 text-blue-400"
  } else if (lottery.name.includes("ฮานอย")) {
    bgColor = "from-green-500 to-emerald-400"
    badgeColor = "bg-green-500/20 text-green-400"
  } else if (lottery.name.includes("แม่โขง")) {
    bgColor = "from-purple-500 to-pink-500"
    badgeColor = "bg-purple-500/20 text-purple-400"
  }

  return (
    <Card className="overflow-hidden border shadow-sm hover:shadow-md transition-all duration-300">
      <div className={`h-2 bg-gradient-to-r ${bgColor}`}></div>
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-3">
          <h3 className="font-bold text-lg">{lottery.name}</h3>
          <Badge
            variant="outline"
            className={`text-xs px-2 py-1 rounded-full ${isOpen ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}`}
          >
            {isOpen ? "เปิดรับแทง" : "ปิดรับแทง"}
          </Badge>
        </div>

        <div className="flex items-center text-sm text-muted-foreground mb-3">
          <Clock size={14} className="mr-1" />
          <span>ปิดรับ {closeTime} น.</span>
        </div>

        <div className="flex items-center text-sm text-muted-foreground">
          <Award size={14} className="mr-1" />
          <span>อัตราจ่าย {lottery.payout}</span>
        </div>

        <Link href={`/lottery-betting?id=${lottery.id}`} passHref>
          <Button className="w-full mt-4 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70">
            แทงหวย
          </Button>
        </Link>
      </CardContent>
    </Card>
  )
}

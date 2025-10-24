import Image from "next/image"
import Link from "next/link"
import { Clock, Award } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Lottery } from "@/types/lottery"

interface LotteryCardProps {
  lottery: Lottery
}

export default function LotteryCard({ lottery }: LotteryCardProps) {
  // สร้างเวลาและสถานะที่แน่นอนโดยอิงจาก ID ของหวย เพื่อแก้ปัญหา Hydration Mismatch
  const getDeterministicValues = (id: number) => {
    const seed = id;
    const hours = (seed * 7 + 13) % 24;
    const minutes = (seed * 17 + 31) % 60;
    const isOpen = (seed % 10) / 10 > 0.3; // 70% chance of being open
    
    return {
      closeTime: `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`,
      isOpen
    };
  };

  const { closeTime, isOpen } = getDeterministicValues(lottery.id);

  // กำหนดสีพื้นหลังและธงชาติตามประเภทหวย
  let bgColor = "from-blue-500 to-purple-600"
  let bgColorClass = "bg-blue-100"
  let iconColorClass = "text-blue-500"
  let flagSrc = "/international-flags.png"

  if (lottery.name.includes("รัฐบาลไทย") || lottery.name.includes("ออมสิน") || lottery.name.includes("ธกส")) {
    bgColor = "from-red-500 to-yellow-500"
    bgColorClass = "bg-red-100"
    iconColorClass = "text-red-500"
    flagSrc = "/thailand-flag.png"
  } else if (lottery.name.includes("ลาว")) {
    bgColor = "from-blue-500 to-cyan-400"
    bgColorClass = "bg-blue-100"
    iconColorClass = "text-blue-500"
    flagSrc = "/laos-flag.png"
  } else if (lottery.name.includes("ฮานอย")) {
    bgColor = "from-green-500 to-emerald-400"
    bgColorClass = "bg-green-100"
    iconColorClass = "text-green-500"
    flagSrc = "/vietnam-flag.png"
  } else if (lottery.name.includes("แม่โขง")) {
    bgColor = "from-purple-500 to-pink-500"
    bgColorClass = "bg-purple-100"
    iconColorClass = "text-purple-500"
    flagSrc = "/thailand-flag.png"
  } else if (lottery.name.includes("นิเคอิ") || lottery.name.includes("ญี่ปุ่น")) {
    bgColorClass = "bg-purple-100"
    iconColorClass = "text-purple-500"
    flagSrc = "/japan-flag.png"
  }

  // กำหนดคำอธิบายตามประเภทหวย
  let description = "ออกรางวัลทุกวัน"

  if (lottery.name.includes("รัฐบาลไทย")) {
    description = "ออกทุกวันที่ 1 และ 16 ของเดือน"
  } else if (lottery.name.includes("ฮานอย")) {
    description = "ออกทุกวัน เวลา 18:30 น."
  } else if (lottery.name.includes("ลาว")) {
    description = "ออกทุกวันจันทร์ และวันพฤหัสบดี"
  } else if (lottery.name.includes("นิเคอิ")) {
    description = "ออกทุกวันจันทร์-ศุกร์ เวลา 13:00 น."
  }

  return (
    <Card className="overflow-hidden border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all duration-300">
      <div className={`h-2 bg-gradient-to-r ${bgColor}`}></div>
      <CardContent className="p-4">
        <div className="flex items-center mb-3">
          <div
            className={`w-10 h-10 rounded-full ${bgColorClass} flex items-center justify-center mr-3 overflow-hidden`}
          >
            <Image 
              src={flagSrc || "/placeholder.svg"} 
              alt={lottery.name} 
              width={32} 
              height={32}
              className="object-cover" 
            />
          </div>
          <div>
            <h3 className="font-bold text-sm">{lottery.name}</h3>
            <p className="text-xs text-gray-500">{description}</p>
          </div>
        </div>

        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center text-xs text-gray-600">
            <Clock size={12} className={`mr-1 ${iconColorClass}`} />
            <span>ปิดรับ {closeTime} น.</span>
          </div>
          <Badge
            className={isOpen ? "bg-green-50 text-green-700 border-green-200" : "bg-red-50 text-red-700 border-red-200"}
          >
            {isOpen ? "เปิดรับแทง" : "ปิดรับแทง"}
          </Badge>
        </div>

        <div className="flex items-center text-xs text-gray-600 mb-3">
          <Award size={12} className={`mr-1 ${iconColorClass}`} />
          <span>อัตราจ่าย {lottery.payout}</span>
        </div>

        <Link href={`/lottery-betting?id=${lottery.id}`} passHref>
          <button
            className={`w-full py-2 rounded-md bg-gradient-to-r ${bgColor} hover:brightness-95 text-white font-medium`}
          >
            แทงหวย
          </button>
        </Link>
      </CardContent>
    </Card>
  )
}

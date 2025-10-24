import { Trophy } from "lucide-react"
import { lotteries } from "@/data/lotteries"
import Image from "next/image"
import Link from "next/link"

export default function RecentResults() {
  // สุ่มผลหวย (เพื่อการสาธิต)
  const getRandomResult = () => {
    const firstPrize = Math.floor(Math.random() * 1000000)
      .toString()
      .padStart(6, "0")

    const lastTwoDigits = Math.floor(Math.random() * 100)
      .toString()
      .padStart(2, "0")

    const lastThreeDigits = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, "0")

    return { firstPrize, lastTwoDigits, lastThreeDigits }
  }

  // ฟังก์ชันแสดงธงชาติตามประเภทหวย
  const getLotteryFlag = (lotteryName: string) => {
    // ใช้ default-lottery.png สำหรับทุกประเภทหวย เนื่องจากไม่มีรูปธงชาติ
    return "/images/default-lottery.png"
  }

  // สุ่มเลือกหวยที่ออกรางวัลล่าสุด
  const recentResults = lotteries
    .sort(() => 0.5 - Math.random())
    .slice(0, 5)
    .map((lottery) => {
      const result = getRandomResult()
      return {
        ...lottery,
        result,
      }
    })

  return (
    <div className="space-y-3">
      {recentResults.map((lottery) => (
        <Link
          key={lottery.id}
          href={`/lottery-results?id=${lottery.id}`}
          className="flex items-center justify-between p-3 rounded-lg border border-gray-100 bg-white hover:border-blue-200 transition-colors block"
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
              <p className="text-xs text-gray-500">วันที่ {new Date().toLocaleDateString("th-TH")}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs font-medium text-gray-500">รางวัลที่ 1</div>
            <div className="text-sm font-bold text-blue-600">{lottery.result.firstPrize}</div>
          </div>
        </Link>
      ))}
      <div className="text-center pt-2">
        <Link
          href="/lottery-results"
          className="text-blue-600 hover:text-blue-700 text-sm font-medium inline-flex items-center"
        >
          ดูผลหวยทั้งหมด <Trophy className="w-3 h-3 ml-1" />
        </Link>
      </div>
    </div>
  )
}

"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useScreenSize } from "@/hooks/use-screen-size"
import { Search, X } from "lucide-react"
import { Input } from "@/components/ui/input"

// ประเภทของหวย
type LotteryType = "all" | "thai" | "international" | "stock" | "yeekee"

// สถานะของหวย
type LotteryStatus = "open" | "closed" | "upcoming" | "drawing"

// ข้อมูลหวย
interface Lottery {
  id: string
  name: string
  date: string
  time: string
  type: LotteryType
  status: LotteryStatus
  rounds: number
  digits: number
  numbers?: string[]
  flagSrc?: string
}

export function AllLotteryResultsCompact() {
  const [searchQuery, setSearchQuery] = useState("")
  const [visibleItems, setVisibleItems] = useState(6)
  const { isMobile } = useScreenSize()

  // กรองหวยตามการค้นหา
  const filteredLotteries = lotteries.filter((lottery) =>
    lottery.name.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  // แสดงเพิ่มเติม
  const handleShowMore = () => {
    setVisibleItems((prev) => prev + 6)
  }

  return (
    <div>
      {/* ช่องค้นหา */}
      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        <Input
          type="text"
          placeholder="ค้นหาหวย..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 pr-10 py-2 w-full border border-blue-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* แสดงผลลัพธ์การค้นหา */}
      {searchQuery && (
        <div className="mb-3 text-sm text-gray-600">
          พบ {filteredLotteries.length} รายการสำหรับ "{searchQuery}"
        </div>
      )}

      {/* แสดงรายการหวย */}
      {filteredLotteries.length > 0 ? (
        <div className="grid grid-cols-2 gap-2">
          {filteredLotteries.slice(0, visibleItems).map((lottery) => (
            <Card key={lottery.id} className="overflow-hidden border-0 shadow-sm">
              <div className="relative">
                {/* ส่วนหัวการ์ด */}
                <div className={`p-2 flex items-center gap-2 ${getLotteryHeaderColor(lottery.type)}`}>
                  {lottery.flagSrc && (
                    <div className="w-5 h-5 relative flex-shrink-0">
                      <Image
                        src={lottery.flagSrc || "/placeholder.svg"}
                        alt={lottery.name}
                        fill
                        className="object-cover rounded-sm"
                      />
                    </div>
                  )}
                  <h3 className="text-xs font-medium text-white truncate flex-1">{lottery.name}</h3>
                  <Badge
                    variant="outline"
                    className={`text-[10px] py-0 h-5 px-1.5 ${getLotteryStatusStyle(lottery.status)}`}
                  >
                    {getLotteryStatusText(lottery.status)}
                  </Badge>
                </div>

                {/* ข้อมูลวันที่และเวลา */}
                <div className="p-2 bg-white">
                  <div className="flex items-center text-xs text-gray-600 mb-1">
                    <svg
                      className="w-3 h-3 mr-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                      <line x1="16" y1="2" x2="16" y2="6"></line>
                      <line x1="8" y1="2" x2="8" y2="6"></line>
                      <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                    {lottery.date}
                    <svg
                      className="w-3 h-3 mx-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <circle cx="12" cy="12" r="10"></circle>
                      <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                    {lottery.time}
                  </div>

                  {/* แสดงตัวเลขผลหวย */}
                  {lottery.numbers && (
                    <div className="flex flex-wrap gap-1 mb-2">
                      {lottery.numbers.map((num, idx) => (
                        <div
                          key={idx}
                          className="w-6 h-6 rounded-md bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-medium"
                        >
                          {num}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* ปุ่มดูผลและแทงหวย */}
                  <div className="flex gap-1">
                    <Link href={`/lottery-results?id=${lottery.id}`} className="flex-1">
                      <Button variant="outline" size="sm" className="text-xs h-7 w-full border-blue-200 text-blue-600">
                        <svg
                          className="w-3 h-3 mr-1"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                          <circle cx="12" cy="12" r="3"></circle>
                        </svg>
                        ดูผล
                      </Button>
                    </Link>
                    <Link href={`/lottery-betting?id=${lottery.id}`} className="flex-1">
                      <Button size="sm" className="text-xs h-7 w-full bg-blue-500">
                        แทงหวย
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <Search className="w-10 h-10 mx-auto mb-2 text-gray-300" />
          <p>ไม่พบรายการหวยที่ตรงกับการค้นหา</p>
          <button
            onClick={() => setSearchQuery("")}
            className="mt-2 text-blue-500 hover:text-blue-700 text-sm font-medium"
          >
            ล้างการค้นหา
          </button>
        </div>
      )}

      {/* ปุ่มแสดงเพิ่มเติม */}
      {filteredLotteries.length > visibleItems && (
        <Button variant="outline" onClick={handleShowMore} className="w-full mt-4 text-sm">
          แสดงเพิ่มเติม
        </Button>
      )}

      {/* ปุ่มดูทั้งหมด */}
      <div className="mt-4 text-center">
        <Link
          href="/lottery-results"
          className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-blue-600 text-white hover:bg-blue-700 text-sm font-medium shadow-md transition-all"
        >
          ดูรายการหวยทั้งหมด{" "}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="ml-1 h-4 w-4"
          >
            <line x1="5" y1="12" x2="19" y2="12"></line>
            <polyline points="12 5 19 12 12 19"></polyline>
          </svg>
        </Link>
      </div>
    </div>
  )
}

// ฟังก์ชันช่วยสำหรับสีพื้นหลังตามประเภทหวย
function getLotteryHeaderColor(type: LotteryType): string {
  switch (type) {
    case "thai":
      return "bg-red-500"
    case "international":
      return "bg-blue-500"
    case "stock":
      return "bg-green-500"
    case "yeekee":
      return "bg-purple-500"
    default:
      return "bg-gray-500"
  }
}

// ฟังก์ชันช่วยสำหรับสถานะหวย
function getLotteryStatusText(status: LotteryStatus): string {
  switch (status) {
    case "open":
      return "เปิดรับแทง"
    case "closed":
      return "ปิดรับแทง"
    case "upcoming":
      return "เร็วๆ นี้"
    case "drawing":
      return "กำลังออกผล"
    default:
      return ""
  }
}

// ฟังก์ชันช่วยสำหรับสไตล์ของสถานะหวย
function getLotteryStatusStyle(status: LotteryStatus): string {
  switch (status) {
    case "open":
      return "bg-green-100 text-green-700 border-green-200"
    case "closed":
      return "bg-red-100 text-red-700 border-red-200"
    case "upcoming":
      return "bg-yellow-100 text-yellow-700 border-yellow-200"
    case "drawing":
      return "bg-purple-100 text-purple-700 border-purple-200"
    default:
      return "bg-gray-100 text-gray-700 border-gray-200"
  }
}

// ข้อมูลจำลองสำหรับหวย
const lotteries: Lottery[] = [
  {
    id: "1",
    name: "หวยรัฐบาลไทย",
    date: "16 พ.ค. 2566",
    time: "14:30",
    type: "thai",
    status: "open",
    rounds: 3,
    digits: 2,
    numbers: ["1", "2", "3"],
    flagSrc: "/thailand-flag.png",
  },
  {
    id: "2",
    name: "หวยลาว",
    date: "15 พ.ค. 2566",
    time: "20:30",
    type: "international",
    status: "open",
    rounds: 3,
    digits: 2,
    numbers: ["6", "7", "8"],
    flagSrc: "/laos-flag.png",
  },
  {
    id: "3",
    name: "หวยฮานอย",
    date: "14 พ.ค. 2566",
    time: "18:30",
    type: "international",
    status: "closed",
    rounds: 3,
    digits: 2,
    numbers: ["2", "3", "4"],
    flagSrc: "/vietnam-flag.png",
  },
  {
    id: "4",
    name: "หวยฮานอยพิเศษ",
    date: "14 พ.ค. 2566",
    time: "17:30",
    type: "international",
    status: "closed",
    rounds: 3,
    digits: 2,
    numbers: ["7", "8", "9"],
    flagSrc: "/vietnam-flag.png",
  },
  {
    id: "5",
    name: "หวยหุ้นไทย",
    date: "17 พ.ค. 2566",
    time: "16:45",
    type: "stock",
    status: "upcoming",
    rounds: 1,
    digits: 3,
    flagSrc: "/thailand-flag.png",
  },
  {
    id: "6",
    name: "หวยหุ้นนิเคอิ",
    date: "17 พ.ค. 2566",
    time: "13:00",
    type: "stock",
    status: "upcoming",
    rounds: 1,
    digits: 3,
    flagSrc: "/japan-flag.png",
  },
  {
    id: "7",
    name: "หวยยี่กีรอบเช้า",
    date: "16 พ.ค. 2566",
    time: "11:00",
    type: "yeekee",
    status: "drawing",
    rounds: 5,
    digits: 2,
  },
  {
    id: "8",
    name: "หวยยี่กีรอบบ่าย",
    date: "16 พ.ค. 2566",
    time: "15:00",
    type: "yeekee",
    status: "upcoming",
    rounds: 5,
    digits: 2,
  },
  {
    id: "9",
    name: "หวยหุ้นดาวโจนส์",
    date: "18 พ.ค. 2566",
    time: "05:30",
    type: "stock",
    status: "upcoming",
    rounds: 1,
    digits: 3,
    flagSrc: "/american-flag-waving.png",
  },
  {
    id: "10",
    name: "หวยหุ้นจีน",
    date: "18 พ.ค. 2566",
    time: "14:00",
    type: "stock",
    status: "upcoming",
    rounds: 1,
    digits: 3,
    flagSrc: "/china-flag.png",
  },
  {
    id: "11",
    name: "หวยหุ้นฮั่งเส็ง",
    date: "19 พ.ค. 2566",
    time: "15:00",
    type: "stock",
    status: "upcoming",
    rounds: 1,
    digits: 3,
    flagSrc: "/china-flag.png",
  },
  {
    id: "12",
    name: "หวยหุ้นไต้หวัน",
    date: "19 พ.ค. 2566",
    time: "12:30",
    type: "stock",
    status: "upcoming",
    rounds: 1,
    digits: 3,
    flagSrc: "/taiwan-flag.png",
  },
]

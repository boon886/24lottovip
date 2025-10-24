"use client"

import { useState, useEffect, useMemo } from "react"
import Image from "next/image"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useScreenSize } from "@/hooks/use-screen-size"
import { Search, Trophy, Calendar, Clock, Filter, X, ChevronDown, ChevronUp } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { lotteries } from "@/data/lotteries"
import { getStatusBadge, renderPopularity, getLotteryFlag } from "./lottery-status-utils"

interface LotteryResult {
  id: number
  name: string
  flagSrc?: string
  date?: string
  drawTime?: string
  nextDrawDate?: Date
  top3?: string
  bottom2?: string
  status?: "open" | "closed" | "drawing" | "upcoming"
  category?: "thai" | "laos" | "hanoi" | "stock" | "international" | "vip" | "yeekee"
  popularity?: number
  payout: string
}

interface AllLotteryResultsCardProps {
  title?: string
  showViewAll?: boolean
  maxItems?: number
  className?: string
}

export default function AllLotteryResultsCard({
  title = "รายการหวยทั้งหมด",
  showViewAll = true,
  maxItems = 8,
  className = "",
}: AllLotteryResultsCardProps) {
  const { isMobile, isTablet, isDesktop } = useScreenSize()
  const [searchQuery, setSearchQuery] = useState("")
  const [activeCategory, setActiveCategory] = useState("all")
  const [isExpanded, setIsExpanded] = useState(false)
  const [filteredResults, setFilteredResults] = useState<LotteryResult[]>([])

  // แปลงข้อมูลจาก lotteries เป็น LotteryResult
  const lotteryResults = useMemo(() => {
    return lotteries.map((lottery) => {
      // สุ่มสถานะแบบคงที่โดยใช้ ID
      const statuses = ["open", "closed", "drawing", "upcoming"] as const
      const randomStatus = statuses[lottery.id % statuses.length]

      // สร้างผลรางวัลแบบคงที่โดยใช้ ID
      const top3 = (((lottery.id * 137) + 349) % 1000).toString().padStart(3, '0')
      const bottom2 = (((lottery.id * 251) + 557) % 100).toString().padStart(2, '0')

      // กำหนดหมวดหมู่ตามชื่อหวย
      let category: "thai" | "laos" | "hanoi" | "stock" | "international" | "vip" | "yeekee" = "international"

      if (lottery.name.includes("รัฐบาลไทย") || lottery.name.includes("ออมสิน") || lottery.name.includes("ธกส")) {
        category = "thai"
      } else if (lottery.name.includes("ลาว")) {
        category = "laos"
      } else if (lottery.name.includes("ฮานอย")) {
        category = "hanoi"
      } else if (lottery.name.includes("หุ้น") || lottery.name.includes("นิเคอิ") || lottery.name.includes("ฮั่งเส็ง")) {
        category = "stock"
      } else if (lottery.name.includes("VIP")) {
        category = "vip"
      } else if (lottery.name.includes("จับยี่กี")) {
        category = "yeekee"
      }

      // สร้างความนิยมแบบคงที่โดยใช้ ID (1-5 ดาว)
      const popularity = (lottery.id % 5) + 1

      // สร้างวันที่แบบคงที่โดยใช้ ID
      const today = new Date()
      const dateOffset = (lottery.id % 7) - 3 // -3 ถึง 3 วัน
      const randomDate = new Date(today)
      randomDate.setDate(today.getDate() + dateOffset)

      const formattedDate = randomDate.toLocaleDateString("th-TH", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })

      // สร้างเวลาแบบคงที่โดยใช้ ID
      const hours = (lottery.id * 13) % 24
      const minutes = (lottery.id * 31) % 60
      const formattedTime = `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`

      return {
        ...lottery,
        flagSrc: lottery.image || "/placeholder.svg",
        date: formattedDate,
        drawTime: formattedTime,
        nextDrawDate: randomDate,
        top3,
        bottom2,
        status: randomStatus,
        category,
        popularity,
      }
    })
  }, [])

  // กำหนดหมวดหมู่หวย
  const categories = useMemo(() => {
    const counts = {
      all: lotteryResults.length,
      thai: lotteryResults.filter((result) => result.category === "thai").length,
      laos: lotteryResults.filter((result) => result.category === "laos").length,
      hanoi: lotteryResults.filter((result) => result.category === "hanoi").length,
      stock: lotteryResults.filter((result) => result.category === "stock").length,
      international: lotteryResults.filter((result) => result.category === "international").length,
      vip: lotteryResults.filter((result) => result.category === "vip").length,
      yeekee: lotteryResults.filter((result) => result.category === "yeekee").length,
    }

    return [
      { id: "all", name: "ทั้งหมด", count: counts.all },
      { id: "thai", name: "หวยไทย", count: counts.thai },
      { id: "laos", name: "หวยลาว", count: counts.laos },
      { id: "hanoi", name: "หวยฮานอย", count: counts.hanoi },
      { id: "stock", name: "หวยหุ้น", count: counts.stock },
      { id: "international", name: "หวยต่างประเทศ", count: counts.international },
      { id: "vip", name: "หวย VIP", count: counts.vip },
      { id: "yeekee", name: "หวยจับยี่กี", count: counts.yeekee },
    ].filter((category) => category.count > 0)
  }, [lotteryResults])

  // กรองผลหวยตามการค้นหาและหมวดหมู่
  useEffect(() => {
    let filtered = [...lotteryResults]

    // กรองตามการค้นหา
    if (searchQuery) {
      filtered = filtered.filter((result) => result.name.toLowerCase().includes(searchQuery.toLowerCase()))
    }

    // กรองตามหมวดหมู่
    if (activeCategory !== "all") {
      filtered = filtered.filter((result) => result.category === activeCategory)
    }

    setFilteredResults(filtered)
  }, [searchQuery, activeCategory, lotteryResults])

  // จำนวนรายการที่แสดง
  const itemsPerPage = 16 // 4x4 grid
  const displayCount = isExpanded ? filteredResults.length : Math.min(itemsPerPage, filteredResults.length)
  const displayResults = filteredResults.slice(0, displayCount)

  return (
    <div className={`rounded-lg overflow-hidden bg-white shadow-md ${className}`}>
      {/* ส่วนหัว */}
      <div className="bg-gradient-to-r from-blue-700 to-blue-800 px-4 py-3 flex justify-between items-center">
        <h2 className="text-white font-bold flex items-center text-lg">
          <Trophy className="mr-2 h-5 w-5" />
          {title}
        </h2>
        {showViewAll && (
          <Link href="/lottery-results" className="text-blue-100 hover:text-white text-sm flex items-center">
            ดูทั้งหมด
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
              className="ml-1"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </Link>
        )}
      </div>

      {/* ส่วนค้นหาและกรอง */}
      <div className="p-4 bg-gradient-to-b from-blue-50 to-white border-b border-gray-200">
        <div className="space-y-3">
          {/* ช่องค้นหา */}
          <div className="relative">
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

          {/* แท็บหมวดหมู่ */}
          <div className="overflow-x-auto pb-2 flex justify-center md:flex-row sm:flex-col">
            <Tabs
              defaultValue="all"
              value={activeCategory}
              onValueChange={setActiveCategory}
              className="w-auto md:w-auto sm:w-full"
            >
              <TabsList className="inline-flex h-auto p-1 bg-gray-100 border border-gray-200 rounded-md">
                {categories.map((category) => (
                  <TabsTrigger
                    key={category.id}
                    value={category.id}
                    className="py-1.5 px-3 text-xs md:text-sm text-gray-700 font-medium whitespace-nowrap data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-blue-600 data-[state=active]:text-white data-[state=active]:font-semibold data-[state=active]:shadow-sm"
                  >
                    {category.name} ({category.count})
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
        </div>
      </div>

      {/* แสดงผลลัพธ์การค้นหา */}
      {searchQuery && (
        <div className="px-4 py-2 text-sm text-gray-600 bg-gray-50 border-b border-gray-200">
          พบ {filteredResults.length} รายการสำหรับ "{searchQuery}"
          {activeCategory !== "all" && <span> ในหมวด "{categories.find((c) => c.id === activeCategory)?.name}"</span>}
        </div>
      )}

      {/* ส่วนเนื้อหา */}
      <div className="p-4 bg-gradient-to-b from-blue-50 to-white">
        {displayResults.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {displayResults.map((result) => (
              <Card
                key={result.id}
                className="overflow-hidden border border-gray-200 hover:shadow-md transition-all duration-300"
              >
                {/* แถบสีด้านบน */}
                <div className="h-1 bg-gradient-to-r from-blue-500 to-blue-600"></div>

                <CardContent className="p-3">
                  {/* ส่วนหัวการ์ด */}
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center">
                      <div className="relative w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center mr-2 overflow-hidden">
                        <Image
                          src={result.flagSrc || "/placeholder.svg"}
                          alt={result.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-gray-800">{result.name}</h3>
                        <div className="flex items-center">{renderPopularity(result.popularity)}</div>
                      </div>
                    </div>
                    {getStatusBadge(result.status || "closed")}
                  </div>

                  {/* วันที่และเวลาออกรางวัล */}
                  <div className="bg-gray-50 rounded-md p-2 mb-2 border border-gray-200">
                    <div className="flex justify-between items-center mb-1">
                      <div className="flex items-center text-xs text-gray-600">
                        <Calendar className="w-3 h-3 mr-1" />
                        <span>{result.date}</span>
                      </div>
                      <div className="flex items-center text-xs text-gray-600">
                        <Clock className="w-3 h-3 mr-1" />
                        <span>{result.drawTime}</span>
                      </div>
                    </div>
                  </div>

                  {/* ผลรางวัล */}
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <div>
                      <div className="text-xs text-gray-500 text-center mb-1">3 ตัวบน</div>
                      <div className="flex justify-center">
                        {result.top3?.split("").map((digit, idx) => (
                          <div
                            key={idx}
                            className="w-7 h-8 flex items-center justify-center text-sm font-bold bg-white rounded-md border border-blue-200 mx-0.5 shadow-sm"
                          >
                            {digit}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 text-center mb-1">2 ตัวล่าง</div>
                      <div className="flex justify-center">
                        {result.bottom2?.split("").map((digit, idx) => (
                          <div
                            key={idx}
                            className="w-7 h-8 flex items-center justify-center text-sm font-bold bg-white rounded-md border border-blue-200 mx-0.5 shadow-sm"
                          >
                            {digit}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* ปุ่มดำเนินการ */}
                  <div className="flex space-x-2">
                    <Link href={`/lottery-results?id=${result.id}`} className="flex-1">
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full border-gray-200 hover:bg-gray-50 text-xs h-8"
                      >
                        <Trophy className="w-3 h-3 mr-1" />
                        ดูผล
                      </Button>
                    </Link>
                    <Link href={`/lottery-betting?id=${result.id}`} className="flex-1">
                      <Button size="sm" className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs h-8">
                        แทงหวย
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Filter className="w-12 h-12 mx-auto mb-2 text-gray-300" />
            <p>ไม่พบรายการหวยที่ตรงกับการค้นหา</p>
            <button
              onClick={() => {
                setSearchQuery("")
                setActiveCategory("all")
              }}
              className="mt-2 text-blue-500 hover:text-blue-700 text-sm font-medium"
            >
              ล้างการค้นหา
            </button>
          </div>
        )}

        {/* ปุ่มแสดงเพิ่มเติม */}
        {filteredResults.length > itemsPerPage && (
          <div className="mt-4 text-center">
            <Button
              variant="outline"
              onClick={() => setIsExpanded(!isExpanded)}
              className="border-blue-200 text-blue-600 hover:bg-blue-50"
            >
              {isExpanded ? (
                <>
                  <ChevronUp className="w-4 h-4 mr-1" /> แสดงน้อยลง
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4 mr-1" /> แสดงเพิ่มเติม ({filteredResults.length - itemsPerPage})
                </>
              )}
            </Button>
          </div>
        )}

        {/* ปุ่มดูทั้งหมด */}
        {showViewAll && displayResults.length > 0 && (
          <div className="mt-4 text-center">
            <Link
              href="/lottery-results"
              className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 text-sm font-medium shadow-md transition-all"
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
                className="ml-1"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

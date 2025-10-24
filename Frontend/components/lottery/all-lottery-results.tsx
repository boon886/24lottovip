"use client"

import { useState, useEffect, useMemo } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Search, Filter, Trophy, Clock, Calendar, X, ChevronDown, ChevronUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useScreenSize } from "@/hooks/use-screen-size"

interface LotteryResult {
  id: string
  name: string
  flagSrc: string
  date: string
  drawTime: string
  nextDrawDate?: Date
  top3: string
  bottom2: string
  status: "open" | "closed" | "drawing" | "upcoming"
  category: "thai" | "laos" | "hanoi" | "stock" | "international" | "vip" | "yeekee"
}

interface AllLotteryResultsProps {
  title?: string
  showViewAll?: boolean
  maxItems?: number
}

export default function AllLotteryResults({
  title = "ผลหวยทั้งหมด",
  showViewAll = true,
  maxItems = 8,
}: AllLotteryResultsProps) {
  const screenSize = useScreenSize()
  const [searchQuery, setSearchQuery] = useState("")
  const [activeCategory, setActiveCategory] = useState("all")
  const [isExpanded, setIsExpanded] = useState(false)
  const [filteredResults, setFilteredResults] = useState<LotteryResult[]>([])

  // สร้างข้อมูลจำลองสำหรับผลหวย
  const lotteryResults = useMemo(() => {
    return [
      {
        id: "1",
        name: "หวยรัฐบาลไทย",
        flagSrc: "/thailand-flag.png",
        date: "16 พ.ค. 2566",
        drawTime: "14:30",
        nextDrawDate: new Date(2023, 5, 16, 14, 30),
        top3: "123",
        bottom2: "45",
        status: "open" as const,
        category: "thai" as const,
      },
      {
        id: "2",
        name: "หวยลาว",
        flagSrc: "/laos-flag.png",
        date: "15 พ.ค. 2566",
        drawTime: "20:30",
        nextDrawDate: new Date(2023, 5, 15, 20, 30),
        top3: "678",
        bottom2: "90",
        status: "open" as const,
        category: "laos" as const,
      },
      {
        id: "3",
        name: "หวยฮานอย",
        flagSrc: "/vietnam-flag.png",
        date: "14 พ.ค. 2566",
        drawTime: "18:30",
        nextDrawDate: new Date(2023, 5, 14, 18, 30),
        top3: "234",
        bottom2: "56",
        status: "open" as const,
        category: "hanoi" as const,
      },
      {
        id: "4",
        name: "หวยฮานอยพิเศษ",
        flagSrc: "/vietnam-flag.png",
        date: "14 พ.ค. 2566",
        drawTime: "17:30",
        nextDrawDate: new Date(2023, 5, 14, 17, 30),
        top3: "789",
        bottom2: "12",
        status: "closed" as const,
        category: "hanoi" as const,
      },
      {
        id: "5",
        name: "หวยหุ้นนิเคอิ",
        flagSrc: "/japan-flag.png",
        date: "13 พ.ค. 2566",
        drawTime: "13:00",
        nextDrawDate: new Date(2023, 5, 13, 13, 0),
        top3: "345",
        bottom2: "67",
        status: "drawing" as const,
        category: "stock" as const,
      },
      {
        id: "6",
        name: "หวยหุ้นฮั่งเส็ง",
        flagSrc: "/china-flag.png",
        date: "13 พ.ค. 2566",
        drawTime: "15:00",
        nextDrawDate: new Date(2023, 5, 13, 15, 0),
        top3: "890",
        bottom2: "23",
        status: "upcoming" as const,
        category: "stock" as const,
      },
      {
        id: "7",
        name: "หวยหุ้นอังกฤษ",
        flagSrc: "/uk-flag.png",
        date: "12 พ.ค. 2566",
        drawTime: "22:00",
        nextDrawDate: new Date(2023, 5, 12, 22, 0),
        top3: "456",
        bottom2: "78",
        status: "open" as const,
        category: "international" as const,
      },
      {
        id: "8",
        name: "หวยหุ้นดาวโจนส์",
        flagSrc: "/american-flag-waving.png",
        date: "12 พ.ค. 2566",
        drawTime: "01:00",
        nextDrawDate: new Date(2023, 5, 13, 1, 0),
        top3: "901",
        bottom2: "34",
        status: "upcoming" as const,
        category: "international" as const,
      },
      {
        id: "9",
        name: "หวยลาว VIP",
        flagSrc: "/laos-flag.png",
        date: "11 พ.ค. 2566",
        drawTime: "20:45",
        nextDrawDate: new Date(2023, 5, 11, 20, 45),
        top3: "567",
        bottom2: "89",
        status: "closed" as const,
        category: "vip" as const,
      },
      {
        id: "10",
        name: "หวยฮานอย VIP",
        flagSrc: "/vietnam-flag.png",
        date: "11 พ.ค. 2566",
        drawTime: "19:30",
        nextDrawDate: new Date(2023, 5, 11, 19, 30),
        top3: "012",
        bottom2: "45",
        status: "closed" as const,
        category: "vip" as const,
      },
      {
        id: "11",
        name: "หวยจับยี่กี รอบ 1",
        flagSrc: "/thailand-flag.png",
        date: "วันนี้",
        drawTime: "09:00",
        nextDrawDate: new Date(2023, 5, 10, 9, 0),
        top3: "678",
        bottom2: "90",
        status: "closed" as const,
        category: "yeekee" as const,
      },
      {
        id: "12",
        name: "หวยจับยี่กี รอบ 2",
        flagSrc: "/thailand-flag.png",
        date: "วันนี้",
        drawTime: "10:00",
        nextDrawDate: new Date(2023, 5, 10, 10, 0),
        top3: "234",
        bottom2: "56",
        status: "drawing" as const,
        category: "yeekee" as const,
      },
    ]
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
  const displayCount = isExpanded ? filteredResults.length : Math.min(maxItems, filteredResults.length)
  const displayResults = filteredResults.slice(0, displayCount)

  // ฟังก์ชันแสดงสถานะของหวย
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "open":
        return (
          <Badge className="bg-green-100 text-green-700 border-green-200 text-[10px] px-1.5 py-0.5 whitespace-nowrap">
            เปิดรับแทง
          </Badge>
        )
      case "closed":
        return (
          <Badge className="bg-gray-100 text-gray-700 border-gray-200 text-[10px] px-1.5 py-0.5 whitespace-nowrap">
            ปิดรับแทง
          </Badge>
        )
      case "drawing":
        return (
          <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200 text-[10px] px-1.5 py-0.5 whitespace-nowrap">
            กำลังออกผล
          </Badge>
        )
      case "upcoming":
        return (
          <Badge className="bg-blue-100 text-blue-700 border-blue-200 text-[10px] px-1.5 py-0.5 whitespace-nowrap">
            เร็วๆ นี้
          </Badge>
        )
      default:
        return (
          <Badge className="bg-gray-100 text-gray-700 border-gray-200 text-[10px] px-1.5 py-0.5 whitespace-nowrap">
            {status}
          </Badge>
        )
    }
  }

  // ฟังก์ชันแสดงสีพื้นหลังตามประเภทหวย
  const getCategoryColor = (category: string) => {
    switch (category) {
      case "thai":
        return "bg-red-500"
      case "laos":
        return "bg-blue-500"
      case "hanoi":
        return "bg-green-500"
      case "stock":
        return "bg-purple-500"
      case "international":
        return "bg-indigo-500"
      case "vip":
        return "bg-amber-500"
      case "yeekee":
        return "bg-pink-500"
      default:
        return "bg-gray-500"
    }
  }

  return (
    <div className="rounded-xl overflow-hidden bg-white border border-gray-200 shadow-md">
      {/* ส่วนหัว */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-3">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <Trophy className="w-5 h-5 mr-2 text-white" />
            <h2 className="text-lg font-bold text-white">{title}</h2>
          </div>
          {showViewAll && (
            <Link href="/lottery-results" className="text-white text-sm flex items-center hover:underline">
              ดูทั้งหมด <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          )}
        </div>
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
          <div className={`overflow-x-auto pb-2 ${screenSize !== "mobile" ? "flex justify-center" : ""}`}>
            <Tabs
              defaultValue="all"
              value={activeCategory}
              onValueChange={setActiveCategory}
              className={`${screenSize !== "mobile" ? "w-auto" : "w-full"}`}
            >
              <TabsList className="inline-flex h-auto p-1 bg-gray-100 border border-gray-200 rounded-md">
                {categories.map((category) => (
                  <TabsTrigger
                    key={category.id}
                    value={category.id}
                    className={`py-1.5 px-3 text-gray-700 font-medium whitespace-nowrap data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-blue-600 data-[state=active]:text-white data-[state=active]:font-semibold data-[state=active]:shadow-sm ${
                      screenSize === "mobile" ? "text-xs" : "text-sm"
                    }`}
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

      {/* แสดงรายการหวย */}
      <div className="p-4">
        {displayResults.length > 0 ? (
          <div
            className={`grid ${
              screenSize === "mobile"
                ? "grid-cols-2 gap-2"
                : screenSize === "tablet"
                  ? "grid-cols-3 gap-3"
                  : "grid-cols-4 gap-3"
            }`}
          >
            {displayResults.map((result) => (
              <div
                key={result.id}
                className="overflow-hidden bg-white border border-gray-200 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col rounded-lg"
              >
                {/* ส่วนหัวการ์ด */}
                <div className={`${getCategoryColor(result.category)} px-2 py-1.5 flex items-center justify-between`}>
                  <div className="flex items-center">
                    <Image
                      src={result.flagSrc || "/placeholder.svg"}
                      alt={result.name}
                      width={16}
                      height={12}
                      className="mr-1.5 rounded-sm"
                    />
                    <h3 className="font-medium text-xs text-white truncate max-w-[80px]">{result.name}</h3>
                  </div>
                  {getStatusBadge(result.status)}
                </div>

                {/* ส่วนเนื้อหา */}
                <div className="p-2">
                  {/* วันที่และเวลา */}
                  <div className="flex justify-between items-center mb-1.5 text-gray-600 text-[10px]">
                    <div className="flex items-center">
                      <Calendar className="mr-0.5 w-3 h-3" />
                      <span>{result.date}</span>
                    </div>
                    <div className="flex items-center">
                      <Clock className="mr-0.5 w-3 h-3" />
                      <span>{result.drawTime}</span>
                    </div>
                  </div>

                  {/* ผลรางวัล */}
                  <div className="grid grid-cols-2 gap-1.5 mb-2">
                    <div>
                      <div className="text-[10px] text-gray-500 text-center mb-0.5">3 ตัวบน</div>
                      <div className="flex justify-center">
                        {result.top3.split("").map((digit, idx) => (
                          <div
                            key={idx}
                            className="w-5 h-6 flex items-center justify-center text-xs font-medium bg-gradient-to-b from-blue-50 to-blue-100 rounded-md border border-blue-200 mx-0.5 shadow-sm"
                          >
                            {digit}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-gray-500 text-center mb-0.5">2 ตัวล่าง</div>
                      <div className="flex justify-center">
                        {result.bottom2.split("").map((digit, idx) => (
                          <div
                            key={idx}
                            className="w-5 h-6 flex items-center justify-center text-xs font-medium bg-gradient-to-b from-blue-50 to-blue-100 rounded-md border border-blue-200 mx-0.5 shadow-sm"
                          >
                            {digit}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* ปุ่มดูรายละเอียดและแทงหวย */}
                  <div className="flex space-x-1">
                    <Link href={`/lottery-results?id=${result.id}`} className="flex-1">
                      <Button
                        variant="outline"
                        className="w-full border-blue-200 text-blue-600 hover:bg-blue-50 text-[10px] h-7 px-1"
                      >
                        <Trophy className="h-3 w-3 mr-0.5" />
                        ดูผล
                      </Button>
                    </Link>
                    <Link href={`/lottery-betting?id=${result.id}`} className="flex-1">
                      <Button className="w-full bg-blue-500 hover:bg-blue-600 text-white text-[10px] h-7 px-1">
                        แทงหวย
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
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
        {filteredResults.length > maxItems && (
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
                  <ChevronDown className="w-4 h-4 mr-1" /> แสดงเพิ่มเติม ({filteredResults.length - maxItems})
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
              ดูรายการหวยทั้งหมด <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

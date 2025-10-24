"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Gift,
  Trophy,
  TrendingUp,
  Calendar,
  Clock,
  Users,
  Info,
  ArrowRight,
  Sparkles,
  Star,
  Zap,
  DollarSign,
  BarChart3,
  History,
  ChevronRight,
  Flame,
  Award,
  Target,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"

// ประเภทของเนื้อหาที่สามารถแสดงได้
export type ContentType = "lottery-results" | "promotions" | "user-info" | "yeekee-rounds" | "hot-numbers"

// ข้อมูลสำหรับรอบหวยจับยี่กี
interface YeekeeRound {
  id: number
  startTime: string
  endTime: string
  players: number
  status: "open" | "drawing" | "closed" | "upcoming"
  timeRemaining?: string
}

// ข้อมูลสำหรับผลหวย
interface LotteryResult {
  id: number
  name: string
  date: string
  firstPrize: string
  lastTwoDigits: string
  flagSrc: string
}

// ข้อมูลสำหรับโปรโมชัน
interface Promotion {
  id: number
  title: string
  description: string
  expiry: string
  imageSrc: string
  buttonText: string
  buttonLink: string
}

// ข้อมูลสำหรับเลขเด็ด
interface HotNumber {
  number: string
  type: string
  popularity: number
  source?: string
  winHistory?: {
    date: string
    lottery: string
  }[]
  payout?: {
    top3: number
    top2: number
    bottom2: number
  }
}

// ข้อมูลสำหรับข้อมูลผู้ใช้
interface UserInfo {
  balance: number
  pendingBets: number
  lastWin?: {
    amount: number
    date: string
    lotteryName: string
  }
}

interface DynamicContentSectionProps {
  defaultContentType?: ContentType
  showTabs?: boolean
  title?: string
  subtitle?: string
  className?: string
}

export default function DynamicContentSection({
  defaultContentType = "lottery-results",
  showTabs = true,
  title = "เนื้อหาที่น่าสนใจ",
  subtitle = "ติดตามข่าวสารและข้อมูลล่าสุด",
  className = "",
}: DynamicContentSectionProps) {
  const [contentType, setContentType] = useState<ContentType>(defaultContentType)
  const [isLoading, setIsLoading] = useState(true)
  const [activeHotNumberTab, setActiveHotNumberTab] = useState<"popular" | "recent" | "special">("popular")

  // จำลองการโหลดข้อมูล
  useEffect(() => {
    setIsLoading(true)
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 1000)

    return () => clearTimeout(timer)
  }, [contentType])

  // ข้อมูลจำลองสำหรับรอบหวยจับยี่กี
  const yeekeeRounds: YeekeeRound[] = [
    {
      id: 1,
      startTime: "08:00",
      endTime: "09:00",
      players: 142,
      status: "open",
      timeRemaining: "0:00 นาที",
    },
    {
      id: 2,
      startTime: "09:00",
      endTime: "10:00",
      players: 98,
      status: "open",
      timeRemaining: "รอผลการเลือก",
    },
    {
      id: 3,
      startTime: "10:00",
      endTime: "11:00",
      players: 203,
      status: "drawing",
    },
    {
      id: 4,
      startTime: "11:00",
      endTime: "12:00",
      players: 0,
      status: "upcoming",
    },
  ]

  // ข้อมูลจำลองสำหรับผลหวย
  const lotteryResults: LotteryResult[] = [
    {
      id: 1,
      name: "หวยรัฐบาลไทย",
      date: "16 พ.ค. 2566",
      firstPrize: "123456",
      lastTwoDigits: "78",
      flagSrc: "/thailand-flag.png",
    },
    {
      id: 2,
      name: "หวยฮานอย",
      date: "17 พ.ค. 2566",
      firstPrize: "987",
      lastTwoDigits: "45",
      flagSrc: "/vietnam-flag.png",
    },
    {
      id: 3,
      name: "หวยลาว",
      date: "18 พ.ค. 2566",
      firstPrize: "654",
      lastTwoDigits: "32",
      flagSrc: "/laos-flag.png",
    },
    {
      id: 4,
      name: "หวยหุ้นนิเคอิ",
      date: "19 พ.ค. 2566",
      firstPrize: "543",
      lastTwoDigits: "21",
      flagSrc: "/japan-flag.png",
    },
    {
      id: 5,
      name: "หวยฮั่งเส็ง",
      date: "20 พ.ค. 2566",
      firstPrize: "321",
      lastTwoDigits: "87",
      flagSrc: "/china-flag.png",
    },
  ]

  // ข้อมูลจำลองสำหรับโปรโมชัน
  const promotions: Promotion[] = [
    {
      id: 1,
      title: "โบนัสต้อนรับ 100%",
      description: "รับโบนัสสูงสุด 1,000 บาท สำหรับการฝากครั้งแรก",
      expiry: "31 พ.ค. 2566",
      imageSrc: "/lottery-promotion-banner.png",
      buttonText: "รับโบนัส",
      buttonLink: "/promotions/welcome",
    },
    {
      id: 2,
      title: "โบนัสเติมเงิน 10%",
      description: "รับโบนัส 10% ทุกครั้งที่เติมเงิน ไม่จำกัดจำนวนครั้ง",
      expiry: "ไม่มีกำหนด",
      imageSrc: "/lottery-jackpot-banner.png",
      buttonText: "เติมเงิน",
      buttonLink: "/deposit",
    },
  ]

  // ข้อมูลจำลองสำหรับเลขเด็ด
  const hotNumbers: HotNumber[] = [
    {
      number: "123",
      type: "3 ตัวบน",
      popularity: 95,
      source: "หมอดูชื่อดัง",
      winHistory: [
        { date: "16 พ.ค. 2566", lottery: "หวยรัฐบาลไทย" },
        { date: "01 เม.ย. 2566", lottery: "หวยฮานอย" },
      ],
      payout: {
        top3: 900,
        top2: 90,
        bottom2: 90,
      },
    },
    {
      number: "56",
      type: "2 ตัวบน",
      popularity: 92,
      source: "เลขเด็ดวัดดัง",
      winHistory: [{ date: "01 พ.ค. 2566", lottery: "หวยลาว" }],
      payout: {
        top3: 0,
        top2: 90,
        bottom2: 90,
      },
    },
    {
      number: "789",
      type: "3 ตัวบน",
      popularity: 88,
      source: "ความฝัน",
      winHistory: [{ date: "16 มี.ค. 2566", lottery: "หวยรัฐบาลไทย" }],
      payout: {
        top3: 900,
        top2: 90,
        bottom2: 90,
      },
    },
    {
      number: "99",
      type: "2 ตัวบน",
      popularity: 85,
      source: "เลขวิ่ง",
      winHistory: [{ date: "16 ก.พ. 2566", lottery: "หวยฮานอย" }],
      payout: {
        top3: 0,
        top2: 90,
        bottom2: 90,
      },
    },
  ]

  // เลขเด็ดล่าสุด
  const recentHotNumbers: HotNumber[] = [
    {
      number: "456",
      type: "3 ตัวบน",
      popularity: 82,
      source: "เลขเด็ดจากวัด",
      payout: {
        top3: 900,
        top2: 90,
        bottom2: 90,
      },
    },
    {
      number: "78",
      type: "2 ตัวบน",
      popularity: 79,
      source: "ทะเบียนรถ",
      payout: {
        top3: 0,
        top2: 90,
        bottom2: 90,
      },
    },
    {
      number: "321",
      type: "3 ตัวบน",
      popularity: 76,
      source: "เลขวันเกิด",
      payout: {
        top3: 900,
        top2: 90,
        bottom2: 90,
      },
    },
    {
      number: "00",
      type: "2 ตัวล่าง",
      popularity: 74,
      source: "เลขมงคล",
      payout: {
        top3: 0,
        top2: 0,
        bottom2: 90,
      },
    },
  ]

  // เลขเด็ดพิเศษ
  const specialHotNumbers: HotNumber[] = [
    {
      number: "999",
      type: "3 ตัวบน",
      popularity: 95,
      source: "เลขมหาเฮง",
      payout: {
        top3: 900,
        top2: 90,
        bottom2: 90,
      },
    },
    {
      number: "19",
      type: "2 ตัวบน",
      popularity: 92,
      source: "เลขเด็ดประจำเดือน",
      payout: {
        top3: 0,
        top2: 90,
        bottom2: 90,
      },
    },
  ]

  // ข้อมูลจำลองสำหรับข้อมูลผู้ใช้
  const userInfo: UserInfo = {
    balance: 5000,
    pendingBets: 3,
    lastWin: {
      amount: 1200,
      date: "15 พ.ค. 2566",
      lotteryName: "หวยฮานอย",
    },
  }

  // ฟังก์ชันสำหรับแสดงสถานะของรอบหวยจับยี่กี
  const getRoundStatusBadge = (status: YeekeeRound["status"]) => {
    switch (status) {
      case "open":
        return <Badge className="bg-green-50 text-green-700 border-green-200">เปิดรับแทง</Badge>
      case "drawing":
        return <Badge className="bg-yellow-50 text-yellow-700 border-yellow-200">กำลังออกผล</Badge>
      case "closed":
        return <Badge className="bg-red-50 text-red-700 border-red-200">ปิดรับแทง</Badge>
      case "upcoming":
        return <Badge className="bg-purple-50 text-purple-700 border-purple-200">แทงล่วงหน้า</Badge>
    }
  }

  // ฟังก์ชันสำหรับแสดงปุ่มแทงหวย
  const getBetButton = (round: YeekeeRound) => {
    if (round.status === "open") {
      return (
        <Link href={`/lottery-yeekee?round=${round.id}`}>
          <Button className="w-full bg-green-500 hover:bg-green-600 text-white">แทงหวย</Button>
        </Link>
      )
    } else if (round.status === "drawing") {
      return (
        <Button className="w-full bg-yellow-500 hover:bg-yellow-600 text-white" disabled>
          ปิดรับแทง
        </Button>
      )
    } else if (round.status === "upcoming") {
      return (
        <Link href={`/lottery-yeekee?round=${round.id}`}>
          <Button className="w-full bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white">
            แทงล่วงหน้า
          </Button>
        </Link>
      )
    } else {
      return (
        <Button className="w-full bg-red-500 hover:bg-red-600 text-white" disabled>
          ปิดรับแทง
        </Button>
      )
    }
  }

  // แสดงเนื้อหาตามประเภทที่เลือก
  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      )
    }

    switch (contentType) {
      case "yeekee-rounds":
        return (
          <div>
            <h3 className="text-lg font-semibold mb-3 text-blue-700">รอบต่อไป</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {yeekeeRounds
                .filter((round) => round.status === "upcoming" || round.status === "open")
                .sort((a, b) => {
                  // เรียงลำดับตามสถานะ (open ก่อน upcoming) และตามเวลาเริ่ม
                  if (a.status === "open" && b.status === "upcoming") return -1
                  if (a.status === "upcoming" && b.status === "open") return 1
                  return a.id - b.id
                })
                .map((round) => (
                  <Card key={round.id} className="border border-blue-100 overflow-hidden">
                    <div className="bg-blue-50 px-4 py-2 border-b border-blue-100 flex justify-between items-center">
                      <div className="font-bold text-blue-700">รอบที่ {round.id}</div>
                      {getRoundStatusBadge(round.status)}
                    </div>
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-center text-sm">
                          <Clock className="w-4 h-4 mr-2 text-blue-500" />
                          <span>เวลา: </span>
                          <span className="ml-1 font-medium">
                            {round.startTime} - {round.endTime} น.
                          </span>
                        </div>
                        <div className="flex items-center text-sm">
                          <Users className="w-4 h-4 mr-2 text-blue-500" />
                          <span>ผู้เล่น: </span>
                          <span className="ml-1 font-medium">{round.players} คน</span>
                        </div>
                        {round.timeRemaining && (
                          <div className="flex items-center text-sm">
                            <Clock className="w-4 h-4 mr-2 text-blue-500" />
                            <span>เหลือเวลา: </span>
                            <span className="ml-1 font-medium">{round.timeRemaining}</span>
                          </div>
                        )}
                        <div className="pt-2">{getBetButton(round)}</div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
            <div className="text-center mt-4">
              <Link href="/lottery-yeekee" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                ดูรอบทั้งหมด
              </Link>
            </div>
          </div>
        )

      case "lottery-results":
        return (
          <div className="space-y-4 h-full flex flex-col">
            <div className="flex-1 overflow-auto">
              {lotteryResults.map((result) => (
                <Card
                  key={result.id}
                  className="border border-blue-100 overflow-hidden hover:shadow-lg transition-all duration-300 mb-4 last:mb-0"
                >
                  <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-2 border-b border-blue-200">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center">
                        <Image
                          src={result.flagSrc || "/placeholder.svg"}
                          alt={result.name}
                          width={20}
                          height={14}
                          className="rounded-sm mr-2"
                        />
                        <h4 className="font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.7)]">{result.name}</h4>
                      </div>
                      <span className="text-xs text-white/90 drop-shadow-[0_1px_1px_rgba(0,0,0,0.7)]">
                        วันที่ {result.date}
                      </span>
                    </div>
                  </div>
                  <CardContent className="p-4 bg-gradient-to-b from-blue-50/50 to-white">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white rounded-lg p-3 border border-blue-100 shadow-sm">
                        <div className="text-xs text-gray-500 mb-2 font-medium text-center">รางวัลที่ 1</div>
                        <div className="flex justify-center">
                          {result.firstPrize.split("").map((digit, idx) => (
                            <div
                              key={idx}
                              className="w-8 h-9 flex items-center justify-center text-base font-bold bg-gradient-to-b from-blue-50 to-blue-100 rounded-md border border-blue-200 mx-0.5 shadow-sm"
                            >
                              {digit}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="bg-white rounded-lg p-3 border border-blue-100 shadow-sm">
                        <div className="text-xs text-gray-500 mb-2 font-medium text-center">เลขท้าย 2 ตัว</div>
                        <div className="flex justify-center">
                          {result.lastTwoDigits.split("").map((digit, idx) => (
                            <div
                              key={idx}
                              className="w-8 h-9 flex items-center justify-center text-base font-bold bg-gradient-to-b from-blue-50 to-blue-100 rounded-md border border-blue-200 mx-0.5 shadow-sm"
                            >
                              {digit}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 flex justify-center">
                      <Link href={`/lottery-results?id=${result.id}`}>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-blue-600 border-blue-200 hover:bg-blue-50 hover:border-blue-300 transition-all duration-300"
                        >
                          <Trophy className="h-4 w-4 mr-2 text-blue-500" />
                          ดูรายละเอียดผลรางวัล
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="text-center mt-2">
              <Link
                href="/lottery-results"
                className="inline-flex items-center py-2 px-4 rounded-full bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium transition-all duration-300 shadow-md hover:shadow-lg"
              >
                ดูผลหวยทั้งหมด
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </div>
          </div>
        )

      case "promotions":
        return (
          <div className="space-y-4">
            {promotions.map((promo) => (
              <Card key={promo.id} className="border border-blue-100 overflow-hidden">
                <div className="relative h-32 overflow-hidden">
                  <Image
                    src={promo.imageSrc || "/placeholder.svg"}
                    alt={promo.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-900/70 to-transparent"></div>
                  <div className="absolute inset-0 p-4 flex flex-col justify-center">
                    <h3 className="text-xl font-bold text-white">{promo.title}</h3>
                    <p className="text-sm text-white/90 mt-1">{promo.description}</p>
                  </div>
                </div>
                <CardContent className="p-4">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center text-sm text-gray-500">
                      <Calendar className="w-4 h-4 mr-1" />
                      <span>หมดเขต: {promo.expiry}</span>
                    </div>
                    <Link href={promo.buttonLink}>
                      <Button className="bg-blue-500 hover:bg-blue-600">{promo.buttonText}</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )

      case "hot-numbers":
        return (
          <div className="space-y-4 h-full">
            {/* แท็บสำหรับเลขเด็ด */}
            <div className="flex space-x-2 border-b border-gray-200 pb-2">
              <button
                onClick={() => setActiveHotNumberTab("popular")}
                className={`px-3 py-1.5 text-sm font-medium rounded-t-lg transition-all duration-200 ${
                  activeHotNumberTab === "popular"
                    ? "bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-md"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <Flame className="w-4 h-4 inline-block mr-1" />
                เลขมาแรง
              </button>
              <button
                onClick={() => setActiveHotNumberTab("recent")}
                className={`px-3 py-1.5 text-sm font-medium rounded-t-lg transition-all duration-200 ${
                  activeHotNumberTab === "recent"
                    ? "bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-md"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <History className="w-4 h-4 inline-block mr-1" />
                เลขเด็ดล่าสุด
              </button>
              <button
                onClick={() => setActiveHotNumberTab("special")}
                className={`px-3 py-1.5 text-sm font-medium rounded-t-lg transition-all duration-200 ${
                  activeHotNumberTab === "special"
                    ? "bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-md"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <Award className="w-4 h-4 inline-block mr-1" />
                เลขเด็ดพิเศษ
              </button>
            </div>

            {/* แสดงเลขเด็ดตามแท็บที่เลือก */}
            {activeHotNumberTab === "popular" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {hotNumbers.map((item, index) => (
                  <Card
                    key={index}
                    className="overflow-hidden border border-transparent shadow-md hover:shadow-lg transition-all duration-300 bg-gradient-to-b from-purple-50 to-white h-full"
                  >
                    <div className="h-1.5 bg-gradient-to-r from-purple-500 to-blue-500"></div>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-center mb-3">
                        <Badge className="bg-purple-100 text-purple-700 border-0 shadow-sm">{item.type}</Badge>
                        <div className="flex items-center">
                          <Badge className="bg-yellow-100 text-yellow-700 border-0 shadow-sm">
                            <Sparkles className="w-3 h-3 mr-1 text-yellow-500" />
                            {item.popularity}%
                          </Badge>
                        </div>
                      </div>

                      <div className="flex justify-center my-4">
                        {item.number.split("").map((digit, idx) => (
                          <div
                            key={idx}
                            className="w-12 h-14 flex items-center justify-center text-xl font-bold bg-white rounded-md border border-purple-200 mx-1 shadow-sm transform transition-all duration-300 hover:scale-110 hover:bg-purple-50 hover:border-purple-300"
                          >
                            {digit}
                          </div>
                        ))}
                      </div>

                      <div className="mt-3 mb-4 space-y-2">
                        {item.source && (
                          <div className="flex items-center text-sm text-gray-600">
                            <Info className="w-4 h-4 mr-2 text-purple-500" />
                            <span>ที่มา: {item.source}</span>
                          </div>
                        )}

                        {item.payout && (
                          <div className="flex items-center text-sm text-gray-600">
                            <DollarSign className="w-4 h-4 mr-2 text-green-500" />
                            <span>
                              อัตราจ่าย: {item.type === "3 ตัวบน" ? "900" : item.type === "2 ตัวล่าง" ? "90" : "90"} บาท
                            </span>
                          </div>
                        )}

                        {item.winHistory && item.winHistory.length > 0 && (
                          <div className="flex items-start text-sm text-gray-600">
                            <Trophy className="w-4 h-4 mr-2 text-yellow-500 mt-0.5" />
                            <div>
                              <span>ออกล่าสุด: {item.winHistory[0].date}</span>
                              <div className="text-xs text-gray-500">{item.winHistory[0].lottery}</div>
                            </div>
                          </div>
                        )}
                      </div>

                      <Link href={`/lottery-betting?number=${item.number}`}>
                        <Button className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white shadow-md hover:shadow-lg transition-all duration-300">
                          <Star className="w-4 h-4 mr-2 text-yellow-200" />
                          แทงเลขนี้
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {activeHotNumberTab === "recent" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recentHotNumbers.map((item, index) => (
                  <Card
                    key={index}
                    className="overflow-hidden border border-transparent shadow-md hover:shadow-lg transition-all duration-300 bg-gradient-to-b from-blue-50 to-white h-full"
                  >
                    <div className="h-1.5 bg-gradient-to-r from-blue-500 to-cyan-500"></div>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-center mb-3">
                        <Badge className="bg-blue-100 text-blue-700 border-0 shadow-sm">{item.type}</Badge>
                        <div className="flex items-center">
                          <Badge className="bg-yellow-100 text-yellow-700 border-0 shadow-sm">
                            <History className="w-3 h-3 mr-1 text-blue-500" />
                            ล่าสุด
                          </Badge>
                        </div>
                      </div>

                      <div className="flex justify-center my-4">
                        {item.number.split("").map((digit, idx) => (
                          <div
                            key={idx}
                            className="w-12 h-14 flex items-center justify-center text-xl font-bold bg-white rounded-md border border-blue-200 mx-1 shadow-sm transform transition-all duration-300 hover:scale-110 hover:bg-blue-50 hover:border-blue-300"
                          >
                            {digit}
                          </div>
                        ))}
                      </div>

                      <div className="mt-3 mb-4 space-y-2">
                        {item.source && (
                          <div className="flex items-center text-sm text-gray-600">
                            <Info className="w-4 h-4 mr-2 text-blue-500" />
                            <span>ที่มา: {item.source}</span>
                          </div>
                        )}

                        {item.payout && (
                          <div className="flex items-center text-sm text-gray-600">
                            <DollarSign className="w-4 h-4 mr-2 text-green-500" />
                            <span>
                              อัตราจ่าย:{" "}
                              {item.type.includes("3 ตัว")
                                ? `${item.payout.top3}`
                                : item.type.includes("ล่าง")
                                  ? `${item.payout.bottom2}`
                                  : `${item.payout.top2}`}{" "}
                              บาท
                            </span>
                          </div>
                        )}

                        <div className="flex items-center text-sm text-gray-600">
                          <BarChart3 className="w-4 h-4 mr-2 text-blue-500" />
                          <span>ความนิยม: {item.popularity}%</span>
                        </div>
                      </div>

                      <Link href={`/lottery-betting?number=${item.number}`}>
                        <Button className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white shadow-md hover:shadow-lg transition-all duration-300">
                          <Target className="w-4 h-4 mr-2 text-white" />
                          แทงเลขนี้
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {activeHotNumberTab === "special" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {specialHotNumbers.map((item, index) => (
                  <Card
                    key={index}
                    className="overflow-hidden border border-transparent shadow-md hover:shadow-lg transition-all duration-300 bg-gradient-to-b from-yellow-50 to-white h-full"
                  >
                    <div className="h-1.5 bg-gradient-to-r from-yellow-500 to-red-500"></div>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-center mb-3">
                        <Badge className="bg-yellow-100 text-yellow-700 border-0 shadow-sm">{item.type}</Badge>
                        <div className="flex items-center">
                          <Badge className="bg-red-100 text-red-700 border-0 shadow-sm">
                            <Award className="w-3 h-3 mr-1 text-yellow-500" />
                            พิเศษ
                          </Badge>
                        </div>
                      </div>

                      <div className="flex justify-center my-4">
                        {item.number.split("").map((digit, idx) => (
                          <div
                            key={idx}
                            className="w-12 h-14 flex items-center justify-center text-xl font-bold bg-white rounded-md border border-yellow-200 mx-1 shadow-sm transform transition-all duration-300 hover:scale-110 hover:bg-yellow-50 hover:border-yellow-300"
                          >
                            {digit}
                          </div>
                        ))}
                      </div>

                      <div className="mt-3 mb-4 space-y-2">
                        {item.source && (
                          <div className="flex items-center text-sm text-gray-600">
                            <Info className="w-4 h-4 mr-2 text-yellow-500" />
                            <span>ที่มา: {item.source}</span>
                          </div>
                        )}

                        {item.payout && (
                          <div className="flex items-center text-sm text-gray-600">
                            <DollarSign className="w-4 h-4 mr-2 text-green-500" />
                            <span>
                              อัตราจ่าย: {item.type.includes("3 ตัว") ? `${item.payout.top3}` : `${item.payout.top2}`} บาท
                            </span>
                          </div>
                        )}

                        <div className="flex items-center text-sm text-gray-600">
                          <BarChart3 className="w-4 h-4 mr-2 text-yellow-500" />
                          <span>ความนิยม: {item.popularity}%</span>
                        </div>
                      </div>

                      <Link href={`/lottery-betting?number=${item.number}`}>
                        <Button className="w-full bg-gradient-to-r from-yellow-500 to-red-500 hover:from-yellow-600 hover:to-red-600 text-white shadow-md hover:shadow-lg transition-all duration-300">
                          <Zap className="w-4 h-4 mr-2 text-white" />
                          แทงเลขนี้
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* สถิติเลขมาแรง */}
            <Card className="border border-purple-100 overflow-hidden shadow-sm mt-4 bg-gradient-to-r from-purple-50 to-white">
              <CardHeader className="py-3 px-4 border-b border-purple-100 bg-white">
                <CardTitle className="text-base flex items-center text-purple-800">
                  <Sparkles className="h-4 w-4 mr-2 text-purple-600" />
                  สถิติเลขมาแรงประจำเดือน
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between bg-white p-2 rounded-lg border border-purple-100 hover:shadow-md transition-all duration-300 hover:border-purple-200">
                    <div className="flex items-center space-x-3">
                      <div className="flex space-x-1">
                        <div className="w-7 h-8 flex items-center justify-center text-sm font-bold bg-purple-50 rounded-md border border-purple-200 shadow-sm">
                          1
                        </div>
                        <div className="w-7 h-8 flex items-center justify-center text-sm font-bold bg-purple-50 rounded-md border border-purple-200 shadow-sm">
                          2
                        </div>
                        <div className="w-7 h-8 flex items-center justify-center text-sm font-bold bg-purple-50 rounded-md border border-purple-200 shadow-sm">
                          3
                        </div>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-purple-800">ออกแล้ว 6 ครั้ง</div>
                        <div className="text-xs text-gray-500">หวยรัฐบาล, หวยฮานอย</div>
                      </div>
                    </div>
                    <Link href="/lottery-betting?number=123">
                      <Button size="sm" className="bg-purple-600 hover:bg-purple-700 shadow-sm">
                        แทงเลย
                      </Button>
                    </Link>
                  </div>

                  <div className="flex items-center justify-between bg-white p-2 rounded-lg border border-purple-100 hover:shadow-md transition-all duration-300 hover:border-purple-200">
                    <div className="flex items-center space-x-3">
                      <div className="flex space-x-1">
                        <div className="w-7 h-8 flex items-center justify-center text-sm font-bold bg-purple-50 rounded-md border border-purple-200 shadow-sm">
                          5
                        </div>
                        <div className="w-7 h-8 flex items-center justify-center text-sm font-bold bg-purple-50 rounded-md border border-purple-200 shadow-sm">
                          6
                        </div>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-purple-800">ออกแล้ว 5 ครั้ง</div>
                        <div className="text-xs text-gray-500">หวยลาว, หวยฮานอย</div>
                      </div>
                    </div>
                    <Link href="/lottery-betting?number=56">
                      <Button size="sm" className="bg-purple-600 hover:bg-purple-700 shadow-sm">
                        แทงเลย
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="px-4 py-3 bg-white border-t border-purple-100 flex justify-between items-center">
                <span className="text-sm text-gray-600">อัพเดทล่าสุด: วันนี้</span>
                <Link
                  href="/lottery-statistics"
                  className="text-purple-600 hover:text-purple-700 text-sm font-medium inline-flex items-center"
                >
                  ดูสถิติทั้งหมด <ChevronRight className="w-4 h-4 ml-1" />
                </Link>
              </CardFooter>
            </Card>

            {/* เคล็ดลับการเลือกเลขเด็ด */}
            <Card className="border border-blue-100 overflow-hidden shadow-sm bg-gradient-to-r from-blue-50 to-white">
              <CardHeader className="py-3 px-4 border-b border-blue-100 bg-white">
                <CardTitle className="text-base flex items-center text-blue-800">
                  <Info className="h-4 w-4 mr-2 text-blue-600" />
                  เคล็ดลับการเลือกเลขเด็ด
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <div className="space-y-3 text-sm text-gray-600">
                  <p>
                    <span className="font-medium text-blue-700">1. วิเคราะห์สถิติ</span> - ดูเลขที่ออกบ่อยในช่วงที่ผ่านมา
                  </p>
                  <p>
                    <span className="font-medium text-blue-700">2. ดูเลขเด็ดจากแหล่งต่างๆ</span> - เช่น เลขวัดดัง หรือหมอดูชื่อดัง
                  </p>
                  <p>
                    <span className="font-medium text-blue-700">3. ใช้เลขวันสำคัญ</span> - เช่น วันเกิด วันครบรอบ
                    หรือเหตุการณ์สำคัญ
                  </p>
                </div>
              </CardContent>
              <CardFooter className="px-4 py-3 bg-white border-t border-blue-100 flex justify-center">
                <Link href="/lottery-tips">
                  <Button variant="outline" className="text-blue-600 border-blue-200">
                    อ่านเคล็ดลับเพิ่มเติม
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          </div>
        )

      case "user-info":
        return (
          <Card className="border border-blue-100">
            <CardContent className="p-4">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-blue-50 rounded-lg p-3 border border-blue-100">
                    <div className="text-sm text-gray-500 mb-1">ยอดเงินคงเหลือ</div>
                    <div className="text-xl font-bold text-blue-700">{userInfo.balance.toLocaleString()} บาท</div>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-3 border border-blue-100">
                    <div className="text-sm text-gray-500 mb-1">โพยที่รอผล</div>
                    <div className="text-xl font-bold text-blue-700">{userInfo.pendingBets} รายการ</div>
                  </div>
                </div>

                {userInfo.lastWin && (
                  <div className="bg-green-50 rounded-lg p-3 border border-green-100">
                    <div className="text-sm text-gray-600 mb-1">ถูกรางวัลล่าสุด</div>
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-bold text-green-700">{userInfo.lastWin.amount.toLocaleString()} บาท</div>
                        <div className="text-xs text-gray-500">
                          {userInfo.lastWin.lotteryName} - {userInfo.lastWin.date}
                        </div>
                      </div>
                      <Trophy className="w-8 h-8 text-yellow-500" />
                    </div>
                  </div>
                )}

                <div className="flex justify-between pt-2">
                  <Link href="/deposit">
                    <Button className="bg-green-500 hover:bg-green-600">เติมเงิน</Button>
                  </Link>
                  <Link href="/lottery-tickets">
                    <Button variant="outline" className="border-blue-200 text-blue-600">
                      ดูโพยทั้งหมด
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        )

      default:
        return <div>ไม่พบข้อมูล</div>
    }
  }

  return (
    <div className={`relative h-full ${className}`}>
      <Card className="border border-blue-200 overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 h-full">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-4 border-b border-blue-300">
          <div>
            <h2 className="text-lg font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.7)]">{title}</h2>
            <p className="text-sm text-blue-100 drop-shadow-[0_1px_1px_rgba(0,0,0,0.5)]">{subtitle}</p>
          </div>
        </div>

        <CardContent className="p-4 bg-gradient-to-b from-blue-50 to-white h-full flex flex-col">
          {showTabs && (
            <Tabs
              defaultValue={contentType}
              className="mb-4"
              onValueChange={(value) => setContentType(value as ContentType)}
            >
              <TabsList className="grid grid-cols-5 mb-4 p-1 bg-gray-100/80 backdrop-blur-sm border border-gray-200 rounded-lg">
                <TabsTrigger
                  value="lottery-results"
                  className="text-xs sm:text-sm data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-blue-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                >
                  <Trophy className="w-4 h-4 mr-1 hidden sm:inline" />
                  ผลหวยล่าสุด
                </TabsTrigger>
                <TabsTrigger
                  value="yeekee-rounds"
                  className="text-xs sm:text-sm data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-blue-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                >
                  <Clock className="w-4 h-4 mr-1 hidden sm:inline" />
                  รอบจับยี่กี
                </TabsTrigger>
                <TabsTrigger
                  value="promotions"
                  className="text-xs sm:text-sm data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-blue-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                >
                  <Gift className="w-4 h-4 mr-1 hidden sm:inline" />
                  โปรโมชัน
                </TabsTrigger>
                <TabsTrigger
                  value="hot-numbers"
                  className="text-xs sm:text-sm data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-blue-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                >
                  <TrendingUp className="w-4 h-4 mr-1 hidden sm:inline" />
                  เลขเด็ด
                </TabsTrigger>
                <TabsTrigger
                  value="user-info"
                  className="text-xs sm:text-sm data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-blue-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                >
                  <Info className="w-4 h-4 mr-1 hidden sm:inline" />
                  ข้อมูลของฉัน
                </TabsTrigger>
              </TabsList>
            </Tabs>
          )}

          <div className="flex-1 flex flex-col">{renderContent()}</div>
        </CardContent>
      </Card>
    </div>
  )
}

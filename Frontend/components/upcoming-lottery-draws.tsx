"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Clock, Calendar, Bell, DollarSign, AlertCircle, CheckCircle2, Timer } from "lucide-react"
import { lotteries } from "@/data/lotteries"
import LiveCountdownTimer from "@/components/live-countdown-timer"

// ประเภทข้อมูลสำหรับหวยที่กำลังจะออกรางวัล
interface UpcomingLottery {
  id: number | string
  name: string
  country: string
  flagSrc: string
  drawDate: Date
  closeTime: string
  payout: string
  status: "upcoming" | "closing-soon" | "drawing" | "closed"
  popularity: number // 1-5 scale for popularity
  category: string
  notificationEnabled?: boolean
}

interface UpcomingLotteryDrawsProps {
  title?: string
  showViewAll?: boolean
  maxItems?: number
  className?: string
}

export default function UpcomingLotteryDraws({
  title = "หวยที่กำลังจะออกรางวัล",
  showViewAll = true,
  maxItems = 6,
  className = "",
}: UpcomingLotteryDrawsProps) {
  const [upcomingLotteries, setUpcomingLotteries] = useState<UpcomingLottery[]>([])
  const [currentTime, setCurrentTime] = useState<Date | null>(null)
  const [showNotificationPrompt, setShowNotificationPrompt] = useState(false)

  // Initialize current time after component mounts
  useEffect(() => {
    setCurrentTime(new Date())
  }, [])

  // จำลองการดึงข้อมูลหวยที่กำลังจะออกรางวัล
  useEffect(() => {
    if (!currentTime) return

    const getRandomTimeForLottery = () => {
      const hours = Math.floor(Math.random() * 24)
      const minutes = Math.floor(Math.random() * 60)
      return new Date(currentTime.getTime() + (hours * 60 + minutes) * 60 * 1000)
    }

    const getRandomStatus = () => {
      const statuses = ["upcoming", "closing-soon", "drawing"]
      const randomIndex = Math.floor(Math.random() * 3)
      return statuses[randomIndex]
    }

    // สร้างข้อมูลหวยที่กำลังจะออกรางวัลจากข้อมูลจริง
    const mockLotteries: UpcomingLottery[] = lotteries.slice(0, 8).map((lottery) => {
      const drawDate = getRandomTimeForLottery()
      const timeUntilDraw = drawDate.getTime() - currentTime.getTime()
      const status =
        timeUntilDraw < 30 * 60 * 1000 ? "closing-soon" : timeUntilDraw < 10 * 60 * 1000 ? "drawing" : "upcoming"

      return {
        id: lottery.id,
        name: lottery.name,
        country: lottery.name.includes("ไทย")
          ? "ไทย"
          : lottery.name.includes("ลาว")
            ? "ลาว"
            : lottery.name.includes("ฮานอย") || lottery.name.includes("เวียดนาม")
              ? "เวียดนาม"
              : lottery.name.includes("นิเคอิ") || lottery.name.includes("ญี่ปุ่น")
                ? "ญี่ปุ่น"
                : lottery.name.includes("ฮั่งเส็ง") || lottery.name.includes("จีน")
                  ? "จีน"
                  : lottery.name.includes("ไต้หวัน")
                    ? "ไต้หวัน"
                    : lottery.name.includes("เกาหลี")
                      ? "เกาหลี"
                      : lottery.name.includes("สิงคโปร์")
                        ? "สิงคโปร์"
                        : lottery.name.includes("มาเลเซีย")
                          ? "มาเลเซีย"
                          : lottery.name.includes("อินเดีย")
                            ? "อินเดีย"
                            : lottery.name.includes("อังกฤษ")
                              ? "อังกฤษ"
                              : lottery.name.includes("เยอรมัน")
                                ? "เยอรมัน"
                                : lottery.name.includes("รัสเซีย")
                                  ? "รัสเซีย"
                                  : lottery.name.includes("ดาวโจนส์")
                                    ? "อเมริกา"
                                    : "นานาชาติ",
        flagSrc: lottery.name.includes("ไทย")
          ? "/images/flags/thailand-flag.png"
          : lottery.name.includes("ฮานอย") || lottery.name.includes("เวียดนาม")
            ? "/images/flags/vietnam-flag.png"
            : "/images/default-lottery.png",
        drawDate: drawDate,
        closeTime: `${Math.floor(Math.random() * 24)
          .toString()
          .padStart(2, "0")}:${Math.floor(Math.random() * 60)
          .toString()
          .padStart(2, "0")} น.`,
        payout: lottery.payout,
        status: status as "upcoming" | "closing-soon" | "drawing" | "closed",
        popularity: Math.floor(Math.random() * 5) + 1, // 1-5 scale for popularity
        category: lottery.name.includes("หุ้น")
          ? "stock"
          : lottery.name.includes("ยี่กี")
            ? "yeekee"
            : lottery.name.includes("ไทย")
              ? "thai"
              : "international",
        notificationEnabled: false,
      }
    })

    // เรียงลำดับตามความใกล้ของเวลาออกรางวัล
    const sortedLotteries = mockLotteries.sort((a, b) => {
      // เรียงตามสถานะก่อน (drawing > closing-soon > upcoming > closed)
      const statusOrder = { drawing: 0, "closing-soon": 1, upcoming: 2, closed: 3 }
      if (statusOrder[a.status] !== statusOrder[b.status]) {
        return statusOrder[a.status] - statusOrder[b.status]
      }

      // ถ้าสถานะเหมือนกัน ให้เรียงตามเวลาที่จะออกรางวัล
      return a.drawDate.getTime() - b.drawDate.getTime()
    })

    setUpcomingLotteries(sortedLotteries)
  }, [currentTime])

  // อัพเดทเวลาทุก 1 นาที
  useEffect(() => {
    if (!currentTime) return

    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 60000)

    return () => clearInterval(timer)
  }, [currentTime])

  // คำนวณเวลาที่เหลือก่อนออกรางวัล
  const getTimeRemaining = (drawDate: Date) => {
    const totalSeconds = Math.max(0, Math.floor((drawDate.getTime() - currentTime!.getTime()) / 1000))
    const days = Math.floor(totalSeconds / (60 * 60 * 24))
    const hours = Math.floor((totalSeconds % (60 * 60 * 24)) / (60 * 60))
    const minutes = Math.floor((totalSeconds % (60 * 60)) / 60)
    const seconds = totalSeconds % 60

    return { days, hours, minutes, seconds, totalSeconds }
  }

  // แสดงเวลาที่เหลือในรูปแบบที่อ่านง่าย
  const formatTimeRemaining = (drawDate: Date) => {
    const { days, hours, minutes, totalSeconds } = getTimeRemaining(drawDate)

    if (totalSeconds <= 0) {
      return "กำลังออกผล"
    }

    if (days > 0) {
      return `${days} วัน ${hours} ชม.`
    }

    if (hours > 0) {
      return `${hours} ชม. ${minutes} นาที`
    }

    return `${minutes} นาที`
  }

  // กำหนดสีและคลาสตามสถานะและเวลาที่เหลือ
  const getStatusStyles = (lottery: UpcomingLottery) => {
    const { totalSeconds } = getTimeRemaining(lottery.drawDate)

    if (lottery.status === "drawing") {
      return {
        bgColor: "bg-yellow-500",
        textColor: "text-yellow-700",
        bgLight: "bg-yellow-50",
        borderColor: "border-yellow-200",
        statusText: "กำลังออกผล",
        icon: <Timer className="w-4 h-4 mr-1 animate-pulse" />,
      }
    }

    if (lottery.status === "closing-soon" || totalSeconds < 30 * 60) {
      // น้อยกว่า 30 นาที
      return {
        bgColor: "bg-red-500",
        textColor: "text-red-700",
        bgLight: "bg-red-50",
        borderColor: "border-red-200",
        statusText: "ปิดรับแทงเร็วๆ นี้",
        icon: <AlertCircle className="w-4 h-4 mr-1" />,
      }
    }

    if (totalSeconds < 3 * 60 * 60) {
      // น้อยกว่า 3 ชั่วโมง
      return {
        bgColor: "bg-orange-500",
        textColor: "text-orange-700",
        bgLight: "bg-orange-50",
        borderColor: "border-orange-200",
        statusText: "เปิดรับแทง",
        icon: <CheckCircle2 className="w-4 h-4 mr-1" />,
      }
    }

    return {
      bgColor: "bg-green-500",
      textColor: "text-green-700",
      bgLight: "bg-green-50",
      borderColor: "border-green-200",
      statusText: "เปิดรับแทง",
      icon: <CheckCircle2 className="w-4 h-4 mr-1" />,
    }
  }

  // แสดงความนิยมด้วยดาว
  const renderPopularity = (popularity: number) => {
    return (
      <div className="flex items-center">
        {Array.from({ length: 5 }).map((_, index) => (
          <svg
            key={index}
            xmlns="http://www.w3.org/2000/svg"
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill={index < popularity ? "#FFD700" : "none"}
            stroke={index < popularity ? "#FFD700" : "#CBD5E0"}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mr-0.5"
          >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        ))}
      </div>
    )
  }

  // แสดงนาฬิกานับถอยหลัง
  const renderCountdown = (drawDate: Date, styles: any) => {
    if (!currentTime) {
      return <span className={styles.timeText}>รอสักครู่...</span>;
    }

    return (
      <LiveCountdownTimer
        targetDate={drawDate}
        onComplete={() => {
          console.log(`Countdown for ${drawDate} completed.`);
          // Optionally trigger a re-render or status update here
        }}
      >
        {({ hours, minutes, seconds }) => {
          const totalSeconds = hours * 3600 + minutes * 60 + seconds;
          if (totalSeconds <= 0 && currentTime && drawDate.getTime() <= currentTime.getTime()) {
            return <span className={`${styles.timeText} ${styles.drawingText} text-sm`}>กำลังออกผล</span>; // Increase size for drawing text
          }

          return (
            <div className={`flex items-center justify-center font-mono tracking-tight ${styles.container || ''}`}> 
              {/* Hours */}
              <div className={`${styles.digitContainer || ''} ${styles.hoursContainer || ''} flex flex-col items-center`}>
                <span 
                  className={`${styles.digit || ''} ${styles.bgLight || 'bg-gray-100'} ${styles.textColor || 'text-gray-800'} 
                             font-bold rounded-md px-2.5 py-1.5 text-xl`}>{String(hours).padStart(2, "0")}</span>
                <span className={`${styles.label || ''} text-xs text-gray-500 mt-0.5`}>ชม.</span>
              </div>
              {/* Separator */}
              <span className={`${styles.separator || ''} ${styles.textColor || 'text-gray-800'} font-bold text-lg mx-1`}>:</span>
              {/* Minutes */}
              <div className={`${styles.digitContainer || ''} ${styles.minutesContainer || ''} flex flex-col items-center`}>
                <span 
                  className={`${styles.digit || ''} ${styles.bgLight || 'bg-gray-100'} ${styles.textColor || 'text-gray-800'} 
                             font-bold rounded-md px-2.5 py-1.5 text-xl`}>{String(minutes).padStart(2, "0")}</span>
                <span className={`${styles.label || ''} text-xs text-gray-500 mt-0.5`}>นาที</span>
              </div>
              {/* Separator */}
              <span className={`${styles.separator || ''} ${styles.textColor || 'text-gray-800'} font-bold text-lg mx-1`}>:</span>
              {/* Seconds */}
              <div className={`${styles.digitContainer || ''} ${styles.secondsContainer || ''} flex flex-col items-center`}>
                <span 
                  className={`${styles.digit || ''} ${styles.bgLight || 'bg-gray-100'} ${styles.textColor || 'text-gray-800'} 
                             font-bold rounded-md px-2.5 py-1.5 text-xl`}>{String(seconds).padStart(2, "0")}</span>
                <span className={`${styles.label || ''} text-xs text-gray-500 mt-0.5`}>วิ</span>
              </div>
            </div>
          );
        }}
      </LiveCountdownTimer>
    );
  }

  // จัดการการเปิด/ปิดการแจ้งเตือน
  const handleToggleNotification = (lotteryId: number | string) => {
    setUpcomingLotteries((prev) =>
      prev.map((lottery) =>
        lottery.id === lotteryId ? { ...lottery, notificationEnabled: !lottery.notificationEnabled } : lottery,
      ),
    )

    // แสดงข้อความแจ้งเตือนเมื่อเปิดการแจ้งเตือนครั้งแรก
    if (!showNotificationPrompt) {
      setShowNotificationPrompt(true)
      setTimeout(() => setShowNotificationPrompt(false), 3000)
    }
  }

  if (!currentTime) {
    return null // หรือแสดง loading state
  }

  return (
    <div className={`rounded-lg overflow-hidden bg-white shadow-md ${className}`}>
      {/* ส่วนหัว */}
      <div className="bg-gradient-to-r from-blue-700 to-blue-800 px-4 py-3 flex justify-between items-center">
        <h2 className="text-white font-bold flex items-center text-lg">
          <Clock className="mr-2 h-5 w-5" />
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

      {/* ส่วนเนื้อหา */}
      <div className="p-4 bg-gradient-to-b from-blue-50 to-white">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {upcomingLotteries.slice(0, maxItems).map((lottery) => {
            const styles = getStatusStyles(lottery)

            return (
              <Card
                key={lottery.id}
                className={`overflow-hidden border ${styles.borderColor} hover:shadow-md transition-all duration-300`}
              >
                {/* แถบสีด้านบน */}
                <div className={`h-1 ${styles.bgColor}`}></div>

                <CardContent className="p-3">
                  {/* ส่วนหัวการ์ด */}
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center">
                      <div className="relative w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center mr-2 overflow-hidden">
                        <Image
                          src={lottery.flagSrc || "/placeholder.svg"}
                          alt={lottery.country}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-gray-800">{lottery.name}</h3>
                        <div className="flex items-center">{renderPopularity(lottery.popularity)}</div>
                      </div>
                    </div>
                    <Badge className={`${styles.bgLight} ${styles.textColor} border-0 text-xs`}>
                      {styles.icon}
                      {styles.statusText}
                    </Badge>
                  </div>

                  {/* วันที่และเวลาออกรางวัล */}
                  <div className="bg-gray-50 rounded-md p-2 mb-2 border border-gray-200">
                    <div className="flex justify-between items-center mb-1">
                      <div className="flex items-center text-xs text-gray-600">
                        <Calendar className="w-3 h-3 mr-1" />
                        <span>
                          {lottery.drawDate.toLocaleDateString("th-TH", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                      <div className="flex items-center text-xs text-gray-600">
                        <Clock className="w-3 h-3 mr-1" />
                        <span>
                          {lottery.drawDate.toLocaleTimeString("th-TH", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}{" "}
                          น.
                        </span>
                      </div>
                    </div>

                    {/* นาฬิกานับถอยหลัง */}
                    <div className="mt-1">
                      <div className="text-sm text-center text-gray-600 mb-1.5 font-medium">เหลือเวลา</div>
                      {renderCountdown(lottery.drawDate, styles)}
                    </div>
                  </div>

                  {/* ข้อมูลเพิ่มเติม */}
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center text-xs text-gray-600">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="mr-1"
                      >
                        <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
                        <line x1="16" x2="16" y1="2" y2="6" />
                        <line x1="8" x2="8" y1="2" y2="6" />
                        <line x1="3" x2="21" y1="10" y2="10" />
                        <path d="m9 16 2 2 4-4" />
                      </svg>
                      <span>ปิดรับแทง {lottery.closeTime}</span>
                    </div>
                    <div className="flex items-center text-xs text-gray-600">
                      <DollarSign className="w-3 h-3 mr-1" />
                      <span>จ่าย {lottery.payout}</span>
                    </div>
                  </div>

                  {/* ปุ่มดำเนินการ */}
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className={`flex-1 border-gray-200 hover:bg-gray-50 text-xs h-8`}
                      onClick={() => handleToggleNotification(lottery.id)}
                    >
                      <Bell
                        className={`w-3 h-3 mr-1 ${
                          lottery.notificationEnabled ? "fill-yellow-500 text-yellow-500" : "text-gray-500"
                        }`}
                      />
                      {lottery.notificationEnabled ? "ยกเลิกเตือน" : "แจ้งเตือน"}
                    </Button>
                    <Link href={`/lottery-betting?id=${lottery.id}`} className="flex-1">
                      <Button
                        size="sm"
                        className={`w-full ${
                          lottery.status === "drawing"
                            ? "bg-gray-400 cursor-not-allowed"
                            : "bg-blue-600 hover:bg-blue-700"
                        } text-white text-xs h-8`}
                        disabled={lottery.status === "drawing"}
                      >
                        แทงหวย
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* ปุ่มดูทั้งหมด (สำหรับมือถือ) */}
        {showViewAll && (
          <div className="mt-4 text-center sm:hidden">
            <Link href="/lottery-results">
              <Button variant="outline" className="border-blue-200 text-blue-600 hover:bg-blue-50">
                ดูรายการหวยทั้งหมด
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
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* แจ้งเตือนการเปิดการแจ้งเตือน */}
      {showNotificationPrompt && (
        <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg z-50 flex items-center">
          <Bell className="w-4 h-4 mr-2" />
          <span className="text-sm">เปิดการแจ้งเตือนเมื่อใกล้ถึงเวลาออกรางวัล</span>
        </div>
      )}
    </div>
  )
}
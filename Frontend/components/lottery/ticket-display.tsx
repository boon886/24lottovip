"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { motion, AnimatePresence } from "framer-motion"
import { Clock, Award, TrendingUp, RefreshCcw, XCircle } from "lucide-react"
import { useMobile } from "@/hooks/use-mobile"
import { useLotteryTickets } from "@/hooks/use-lottery-tickets"
import { useLocalStorage } from "@/hooks/use-local-storage"
import type { LotteryTicket } from "@/types/lottery"
import confetti from "canvas-confetti"
import { toast } from "@/components/ui/use-toast"
import { NumberDisplay } from './number-display'
import { TicketActions } from './ticket-actions'
import { cn } from "@/lib/utils"

interface BetNumber {
  type: string
  number: string
  amount: number
  rate: number
  isWinning?: boolean
}

interface Ticket {
  id: string
  lotteryName: string
  drawDate: string
  numbers: BetNumber[]
  betAmount: number
  potentialWinnings: number
  status: "pending" | "completed"
}

interface NumberDisplayProps {
  numbers: BetNumber[]
  initialDisplayCount?: number
  className?: string
}

// Component to display individual numbers with proper styling
const TicketNumberDisplay = ({ numbers, initialDisplayCount = 5, className = "" }: NumberDisplayProps) => {
  const [showAll, setShowAll] = useState(false)
  const displayNumbers = showAll ? numbers : numbers.slice(0, initialDisplayCount)

  // Group numbers by bet type
  const groupedNumbers = displayNumbers.reduce<Record<string, BetNumber[]>>((acc, num) => {
    const group = acc[num.type] || []
    group.push(num)
    acc[num.type] = group
    return acc
  }, {})

  const getBetTypeColor = (type: string, isWinning?: boolean) => {
    if (typeof isWinning !== 'undefined') {
      return isWinning 
        ? "bg-gradient-to-r from-green-500 to-green-600"
        : "bg-gradient-to-r from-red-500 to-red-600"
    }

    if (type.includes("top")) return "bg-gradient-to-r from-blue-500 to-blue-600"
    if (type.includes("under")) return "bg-gradient-to-r from-purple-500 to-purple-600"
    if (type.includes("tod")) return "bg-gradient-to-r from-amber-500 to-amber-600"
    if (type.includes("run")) return "bg-gradient-to-r from-indigo-500 to-indigo-600"
    if (type.includes("door")) return "bg-gradient-to-r from-cyan-500 to-cyan-600"
    return "bg-gradient-to-r from-gray-500 to-gray-600"
  }

  const getBetTypeLabel = (type: string) => {
    switch (type) {
      case "3-digit-top": return "3 ตัวบน"
      case "3-digit-tod": return "3 ตัวโต๊ด"
      case "3-digit-reverse": return "3 ตัวบนกลับ"
      case "3-digit-top-tod": return "3 ตัวบน+โต๊ด"
      case "2-digit-top": return "2 ตัวบน"
      case "2-digit-under": return "2 ตัวล่าง"
      case "2-digit-top-reverse": return "2 ตัวบนกลับ"
      case "2-digit-under-reverse": return "2 ตัวล่างกลับ"
      case "2-digit-top-under": return "2 ตัวบน/ล่าง"
      case "2-digit-top-under-reverse": return "2 ตัวบน/ล่างกลับ"
      case "run-top": return "วิ่งบน"
      case "run-under": return "วิ่งล่าง"
      case "front-run": return "รูดหน้า"
      case "back-run": return "รูดหลัง"
      case "19-door": return "19 ประตู"
      case "19-door-under": return "19 ประตูล่าง"
      case "high-low": return "สูง/ต่ำ บน"
      default: return type
    }
  }

  return (
    <div className={cn("space-y-3", className)}>
      {Object.entries(groupedNumbers).map(([type, nums]) => (
        <div key={type} className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-600">{getBetTypeLabel(type)}</span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">
                อัตราจ่าย {nums[0].rate}
              </span>
              {nums.some(n => n.isWinning) && (
                <span className="text-xs text-green-600 font-medium bg-green-100 px-2 py-0.5 rounded-full">
                  ถูกรางวัล
                </span>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {nums.map((num, idx) => (
              <div key={`${type}-${idx}`} className="relative group">
                <div className={cn(
                  "px-3 py-1.5 rounded-md text-white font-medium shadow-sm",
                  getBetTypeColor(type, num.isWinning)
                )}>
                  {num.number}
                </div>
                <div className="absolute -top-2 -right-2 bg-blue-100 text-blue-800 text-xs font-medium px-1.5 rounded-full">
                  ฿{num.amount}
                </div>
                {num.isWinning && (
                  <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 text-green-600">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
      {numbers.length > initialDisplayCount && (
        <Button
          variant="outline"
          size="sm"
          className="w-full mt-2"
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? "แสดงน้อยลง" : `แสดงทั้งหมด (${numbers.length})`}
        </Button>
      )}
    </div>
  )
}

export function TicketDisplay() {
  const isMobile = useMobile()
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null)
  const [showConfetti, setShowConfetti] = useState(false)
  const [soundEnabled, setSoundEnabled] = useLocalStorage('lottery-sound-enabled', true)
  const [statistics, setStatistics] = useState<any>(null)
  const [isLoadingStats, setIsLoadingStats] = useState(false)

  const {
    tickets,
    isLoading,
    error,
    nextDrawTime,
    refreshTickets,
    loadTicketStatistics
  } = useLotteryTickets()

  // คำนวณเวลาที่เหลือ
  const calculateTimeLeft = useCallback(() => {
    if (!nextDrawTime) return null
    
    const now = new Date().getTime()
    const drawTime = nextDrawTime.getTime()
    const difference = drawTime - now

    if (difference <= 0) return null

    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60)
    }
  }, [nextDrawTime])

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft())

  // อัพเดทเวลาถอยหลัง
  useEffect(() => {
    if (!nextDrawTime) return

    const timer = setInterval(() => {
      const newTimeLeft = calculateTimeLeft()
      setTimeLeft(newTimeLeft)

      if (!newTimeLeft) {
        clearInterval(timer)
        refreshTickets() // รีเฟรชข้อมูลเมื่อถึงเวลาออกรางวัล
      }
    }, 1000)

    return () => clearInterval(timer)
  }, [nextDrawTime, calculateTimeLeft, refreshTickets])

  // เล่นเสียงเมื่อเลือกตั๋ว
  const playSound = async () => {
    if (!soundEnabled) return
    
    try {
      const audio = new Audio("/sounds/ball-reveal.mp3")
      audio.volume = 0.3
      await audio.play()
    } catch (error) {
      console.error("ไม่สามารถเล่นเสียงได้:", error)
    }
  }

  // แสดง confetti
  const showConfettiEffect = () => {
    if (!showConfetti) return
    
    const duration = 3 * 1000
    const end = Date.now() + duration

    const frame = () => {
      confetti({
        particleCount: 2,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ["#FFD700", "#FFA500", "#FF4500"],
      })

      confetti({
        particleCount: 2,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ["#FFD700", "#FFA500", "#FF4500"],
      })

      if (Date.now() < end) {
        requestAnimationFrame(frame)
      }
    }

    frame()
    setTimeout(() => setShowConfetti(false), duration)
  }

  useEffect(() => {
    showConfettiEffect()
  }, [showConfetti])

  // จัดการการคลิกที่ตั๋ว
  const handleTicketClick = async (ticket: Ticket) => {
    setSelectedTicket(ticket)
    await playSound()
    setShowConfetti(true)
  }

  // โหลดข้อมูลสถิติ
  const handleLoadStatistics = async (ticketId: string) => {
    try {
      setIsLoadingStats(true)
      const stats = await loadTicketStatistics(ticketId)
      setStatistics(stats)
    } catch (error) {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถโหลดข้อมูลสถิติได้ กรุณาลองใหม่อีกครั้ง",
        variant: "destructive"
      })
    } finally {
      setIsLoadingStats(false)
    }
  }

  // ปิด Modal
  const handleCloseDetail = () => {
    setSelectedTicket(null)
    setStatistics(null)
  }

  // รีเฟรชข้อมูล
  const handleRefresh = async () => {
    await refreshTickets()
    toast({
      title: "รีเฟรชข้อมูลสำเร็จ",
      description: "ข้อมูลตั๋วถูกอัพเดทแล้ว"
    })
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="border-red-500">
          <CardContent className="p-6 text-center">
            <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">เกิดข้อผิดพลาด</h3>
            <p className="text-gray-500 mb-4">{error}</p>
            <Button onClick={handleRefresh}>
              <RefreshCcw className="mr-2" /> ลองใหม่อีกครั้ง
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* ส่วนควบคุม */}
      <div className="flex justify-between items-center mb-8">
        <Button variant="outline" onClick={() => setSoundEnabled(!soundEnabled)}>
          {soundEnabled ? "🔊 ปิดเสียง" : "🔈 เปิดเสียง"}
        </Button>
        <Button onClick={handleRefresh}>
          <RefreshCcw className="mr-2" /> รีเฟรช
        </Button>
      </div>

      {/* ส่วนแสดงเวลาถอยหลัง */}
      {timeLeft && (
        <div className="mb-8">
          <Card className="bg-gradient-to-r from-purple-600 to-blue-500 text-white">
            <CardContent className="p-6">
              <h2 className="text-2xl font-bold mb-4 flex items-center">
                <Clock className="mr-2" /> เวลาที่เหลือก่อนการออกรางวัล
              </h2>
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="bg-white/20 rounded-lg p-3">
                  <div className="text-3xl font-bold">{timeLeft.days}</div>
                  <div className="text-xs">วัน</div>
                </div>
                <div className="bg-white/20 rounded-lg p-3">
                  <div className="text-3xl font-bold">{timeLeft.hours}</div>
                  <div className="text-xs">ชั่วโมง</div>
                </div>
                <div className="bg-white/20 rounded-lg p-3">
                  <div className="text-3xl font-bold">{timeLeft.minutes}</div>
                  <div className="text-xs">นาที</div>
                </div>
                <div className="bg-white/20 rounded-lg p-3">
                  <div className="text-3xl font-bold">{timeLeft.seconds}</div>
                  <div className="text-xs">วินาที</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ส่วนแสดงรายการตั๋ว */}
      <h2 className="text-2xl font-bold mb-6 flex items-center">
        <Award className="mr-2" /> โพยหวยของคุณ
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {tickets.map((ticket) => (
            <motion.div
              key={ticket.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              whileHover={{ scale: 1.03 }}
              className="h-full"
            >
              <Card
                className="h-full cursor-pointer hover:shadow-xl transition-all duration-300"
                onClick={() => handleTicketClick(ticket)}
              >
                <CardContent className="p-6 relative">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-bold">{ticket.lotteryName}</h3>
                      <p className="text-gray-500 text-sm">งวดวันที่ {ticket.drawDate}</p>
                    </div>
                    <Badge className={ticket.status === "pending" ? "bg-orange-500" : "bg-green-500"}>
                      {ticket.status === "pending" ? "รอผล" : "ออกผลแล้ว"}
                    </Badge>
                  </div>

                  <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-4 mb-4">
                    <TicketNumberDisplay numbers={ticket.numbers} />
                  </div>

                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-gray-500">เงินเดิมพัน</p>
                      <p className="font-bold">฿{ticket.betAmount.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">รางวัลที่อาจได้รับ</p>
                      <p className="font-bold text-green-600">฿{ticket.potentialWinnings.toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex justify-end">
                    <TicketActions ticket={ticket} />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Modal แสดงรายละเอียดตั๋ว */}
      {selectedTicket && (
        <div 
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
          onClick={(e) => e.target === e.currentTarget && handleCloseDetail()}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="w-full max-w-md"
          >
            <Card className="border-4 border-blue-200">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-6">
                  <h3 className="text-2xl font-bold">{selectedTicket.lotteryName}</h3>
                  <Button variant="ghost" size="sm" onClick={handleCloseDetail}>
                    ✕
                  </Button>
                </div>

                <div className="space-y-6">
                  <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-6">
                    <p className="text-center text-gray-500 mb-3">รายการแทง</p>
                    <TicketNumberDisplay 
                      numbers={selectedTicket.numbers}
                      initialDisplayCount={10}
                      className="justify-center"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-100 p-4 rounded-lg">
                      <p className="text-gray-500 text-sm">งวดวันที่</p>
                      <p className="font-bold">{selectedTicket.drawDate}</p>
                    </div>
                    <div className="bg-gray-100 p-4 rounded-lg">
                      <p className="text-gray-500 text-sm">สถานะ</p>
                      <Badge className={selectedTicket.status === "pending" ? "bg-orange-500" : "bg-green-500"}>
                        {selectedTicket.status === "pending" ? "รอผล" : "ออกผลแล้ว"}
                      </Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-100 p-4 rounded-lg">
                      <p className="text-gray-500 text-sm">เงินเดิมพัน</p>
                      <p className="font-bold">฿{selectedTicket.betAmount.toLocaleString()}</p>
                    </div>
                    <div className="bg-gray-100 p-4 rounded-lg">
                      <p className="text-gray-500 text-sm">รางวัลที่อาจได้รับ</p>
                      <p className="font-bold text-green-600">฿{selectedTicket.potentialWinnings.toLocaleString()}</p>
                    </div>
                  </div>

                  {!statistics ? (
                    <div className="flex justify-center">
                      <Button 
                        className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                        onClick={() => handleLoadStatistics(selectedTicket.id)}
                        disabled={isLoadingStats}
                      >
                        {isLoadingStats ? (
                          <div className="flex items-center">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                            กำลังโหลด...
                          </div>
                        ) : (
                          <>
                            <TrendingUp className="mr-2" /> ดูสถิติที่เกี่ยวข้อง
                          </>
                        )}
                      </Button>
                    </div>
                  ) : (
                    <div className="bg-gray-100 p-4 rounded-lg">
                      <h4 className="font-bold mb-2">สถิติที่เกี่ยวข้อง</h4>
                      {/* แสดงข้อมูลสถิติตามที่ได้รับจาก API */}
                      <pre className="text-sm overflow-auto">
                        {JSON.stringify(statistics, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      )}

      {/* แสดงข้อความเมื่อไม่มีตั๋ว */}
      {tickets.length === 0 && (
        <div className="text-center py-12">
          <div className="mb-4">
            <div className="inline-block p-4 rounded-full bg-gray-100">
              <Award className="w-12 h-12 text-gray-400" />
            </div>
          </div>
          <h3 className="text-xl font-bold mb-2">คุณยังไม่มีโพยหวย</h3>
          <p className="text-gray-500 mb-6">ซื้อโพยหวยเพื่อลุ้นรับรางวัลใหญ่</p>
          <Button className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
            ซื้อโพยหวยเลย
          </Button>
        </div>
      )}
    </div>
  )
}

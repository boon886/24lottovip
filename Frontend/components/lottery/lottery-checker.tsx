import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Trophy, X, CheckCircle, AlertTriangle, Search, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import confetti from "canvas-confetti"

interface LotteryCheckerProps {
  lotteryName: string
  drawDate: string
  results: {
    firstPrize: string
    lastTwoDigits: string
    lastThreeDigits: string
    otherPrizes: Array<{
      name: string
      numbers: string[]
    }>
  }
  onShare?: () => void
  className?: string
}

type CheckerTab = "2digits" | "3digits" | "6digits"

export default function LotteryChecker({
  lotteryName,
  drawDate,
  results,
  onShare,
  className,
}: LotteryCheckerProps) {
  const [activeTab, setActiveTab] = useState<CheckerTab>("2digits")
  const [inputValue, setInputValue] = useState<string>("")
  const [checkResult, setCheckResult] = useState<"none" | "checking" | "win" | "lose">("none")
  const [winningType, setWinningType] = useState<string>("")
  const [winningAmount, setWinningAmount] = useState<number>(0)
  
  // ฟังก์ชันตรวจรางวัล
  const checkLotteryResult = () => {
    if (!inputValue) return
    
    // แสดงสถานะกำลังตรวจสอบ
    setCheckResult("checking")
    
    // จำลองการตรวจสอบด้วยการหน่วงเวลา
    setTimeout(() => {
      let hasWon = false
      let prizeType = ""
      let prizeAmount = 0
      
      // ตรวจสอบตามประเภทที่เลือก
      if (activeTab === "2digits") {
        // ตรวจ 2 ตัวล่าง
        if (inputValue === results.lastTwoDigits) {
          hasWon = true
          prizeType = "2 ตัวล่าง"
          prizeAmount = 2000
        }
      } else if (activeTab === "3digits") {
        // ตรวจ 3 ตัวท้าย
        if (inputValue === results.lastThreeDigits) {
          hasWon = true
          prizeType = "3 ตัวท้าย"
          prizeAmount = 4000
        }
      } else if (activeTab === "6digits") {
        // ตรวจรางวัลที่ 1
        if (inputValue === results.firstPrize) {
          hasWon = true
          prizeType = "รางวัลที่ 1"
          prizeAmount = 6000000
        } else {
          // ตรวจรางวัลอื่นๆ
          results.otherPrizes.forEach((prize) => {
            if (prize.numbers.includes(inputValue)) {
              hasWon = true
              prizeType = prize.name
              
              // กำหนดเงินรางวัลตามประเภท
              switch (prize.name) {
                case "รางวัลที่ 2":
                  prizeAmount = 200000
                  break
                case "รางวัลที่ 3":
                  prizeAmount = 80000
                  break
                case "รางวัลที่ 4":
                  prizeAmount = 40000
                  break
                case "รางวัลที่ 5":
                  prizeAmount = 20000
                  break
                case "รางวัลเลขหน้า 3 ตัว":
                  prizeAmount = 4000
                  break
                case "รางวัลเลขท้าย 3 ตัว":
                  prizeAmount = 4000
                  break
                default:
                  prizeAmount = 1000
              }
            }
          })
        }
      }
      
      // แสดงผลการตรวจสอบ
      setCheckResult(hasWon ? "win" : "lose")
      setWinningType(prizeType)
      setWinningAmount(prizeAmount)
      
      // ถ้าถูกรางวัล ให้แสดงเอฟเฟกต์ confetti
      if (hasWon) {
        runSuccessConfetti()
      }
    }, 1500) // จำลองเวลาในการตรวจสอบ 1.5 วินาที
  }
  
  // ฟังก์ชันรีเซ็ต
  const resetCheckResult = () => {
    setCheckResult("none")
    setInputValue("")
    setWinningType("")
    setWinningAmount(0)
  }
  
  // ฟังก์ชันแสดง confetti เมื่อถูกรางวัล
  const runSuccessConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    })
  }
  
  return (
    <Card 
      className={cn(
        "overflow-hidden border-blue-200 bg-gradient-to-br from-blue-50 via-white to-blue-50",
        className
      )}
    >
      {/* ส่วนหัว */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-3">
        <h2 className="text-white font-bold flex items-center text-lg">
          <Trophy className="mr-2 h-5 w-5" />
          ตรวจผลรางวัล
        </h2>
        <p className="text-blue-100 text-sm mt-1">
          {lotteryName} งวดวันที่ {drawDate}
        </p>
      </div>
      
      {/* ส่วนเนื้อหา */}
      <div className="p-4">
        <div className="mb-4">
          <Tabs value={activeTab} onValueChange={(value) => { 
            setActiveTab(value as CheckerTab)
            resetCheckResult()
          }}>
            <TabsList className="grid grid-cols-3 mb-4 h-auto">
              <TabsTrigger value="2digits" className="py-2 h-auto">
                2 ตัวล่าง
              </TabsTrigger>
              <TabsTrigger value="3digits" className="py-2 h-auto">
                3 ตัวท้าย
              </TabsTrigger>
              <TabsTrigger value="6digits" className="py-2 h-auto">
                6 หลักเต็ม
              </TabsTrigger>
            </TabsList>
          </Tabs>
          
          <div className="space-y-4">
            <div className="flex space-x-2">
              <Input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={activeTab === "2digits" ? "ใส่เลข 2 หลัก" : activeTab === "3digits" ? "ใส่เลข 3 หลัก" : "ใส่เลขสลาก 6 หลัก"}
                className="border-blue-200 focus:border-blue-400 focus:ring-blue-400"
                maxLength={activeTab === "2digits" ? 2 : activeTab === "3digits" ? 3 : 6}
                disabled={checkResult === "checking"}
              />
              <Button 
                className="bg-blue-600 hover:bg-blue-700 min-w-20"
                onClick={checkLotteryResult}
                disabled={
                  !inputValue || 
                  checkResult === "checking" || 
                  (activeTab === "2digits" && inputValue.length !== 2) ||
                  (activeTab === "3digits" && inputValue.length !== 3) ||
                  (activeTab === "6digits" && inputValue.length !== 6)
                }
              >
                {checkResult === "checking" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4 mr-1" />
                )}
                <span>ตรวจ</span>
              </Button>
            </div>
            
            {/* แสดงผลการตรวจ */}
            {checkResult !== "none" && checkResult !== "checking" && (
              <div 
                className={cn(
                  "p-4 rounded-lg border transition-all animate-in fade-in duration-300 relative",
                  checkResult === "win" 
                    ? "bg-green-50 border-green-200" 
                    : "bg-red-50 border-red-200"
                )}
              >
                <button
                  onClick={resetCheckResult}
                  className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
                >
                  <X className="h-4 w-4" />
                </button>
                
                {checkResult === "win" ? (
                  <div className="flex flex-col items-center space-y-2 pt-1">
                    <CheckCircle className="h-12 w-12 text-green-500 animate-bounce" />
                    <h3 className="text-xl font-bold text-green-700">ยินดีด้วย! คุณถูกรางวัล</h3>
                    <p className="text-green-600">คุณถูก{winningType}</p>
                    <p className="text-3xl font-bold text-green-600 mt-2">
                      {winningAmount.toLocaleString()} บาท
                    </p>
                    
                    {onShare && (
                      <Button 
                        variant="outline" 
                        className="mt-2 border-green-300 text-green-700 hover:bg-green-50"
                        onClick={onShare}
                      >
                        แชร์ผลรางวัล
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-center space-y-2 pt-1">
                    <AlertTriangle className="h-12 w-12 text-red-500" />
                    <h3 className="text-xl font-bold text-red-700">เสียใจด้วย!</h3>
                    <p className="text-red-600">คุณไม่ถูกรางวัลในงวดนี้</p>
                    <p className="text-sm text-gray-500 mt-2">
                      ลองตรวจสอบเลขอื่น หรือรอลุ้นในงวดถัดไป
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        
        {/* ข้อมูลเพิ่มเติม */}
        <div className="mt-4 pt-4 border-t border-blue-100">
          <h3 className="font-medium text-blue-800 mb-2">รางวัลของงวดนี้</h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="space-y-1">
              <p className="text-gray-600">รางวัลที่ 1</p>
              <p className="font-medium">{results.firstPrize}</p>
            </div>
            <div className="space-y-1">
              <p className="text-gray-600">เลขท้าย 2 ตัว</p>
              <p className="font-medium">{results.lastTwoDigits}</p>
            </div>
            <div className="space-y-1">
              <p className="text-gray-600">เลขท้าย 3 ตัว</p>
              <p className="font-medium">{results.lastThreeDigits}</p>
            </div>
            <div className="space-y-1">
              <p className="text-gray-600">เลขหน้า 3 ตัว</p>
              <p className="font-medium">
                {results.otherPrizes.find(p => p.name === "รางวัลเลขหน้า 3 ตัว")?.numbers.join(", ") || "-"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
} 
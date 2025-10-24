import { Calendar, Clock, Ticket, Award, CheckCircle, X } from "lucide-react"
import Image from "next/image"
import { cn } from "@/lib/utils"

interface TicketDetailProps {
  orderId: string
  lotteryName: string
  drawDate: string
  drawTime: string
  betType: string
  numbers: {
    number: string
    amount: number
    isWinning: boolean
  }[]
  pricePerNumber: number
  totalAmount: number
  potentialPrize: number
  flagImage: string
  className?: string
}

export function TicketDetail({
  orderId,
  lotteryName,
  drawDate,
  drawTime,
  betType,
  numbers,
  pricePerNumber,
  totalAmount,
  potentialPrize,
  flagImage,
  className
}: TicketDetailProps) {
  // แยกเลขที่ถูกและไม่ถูกรางวัล
  const winningNumbers = numbers.filter(n => n.isWinning)
  const losingNumbers = numbers.filter(n => !n.isWinning)

  return (
    <div className={cn("p-6", className)}>
      {/* ส่วนหัว */}
      <div className="mb-4 flex justify-between items-center">
        <div className="flex items-center">
          <div className="w-10 h-10 rounded-full overflow-hidden mr-3 border-2 border-blue-200 flex items-center justify-center bg-blue-50">
            <Image
              src={flagImage}
              alt={lotteryName}
              width={32}
              height={24}
              className="object-cover"
            />
          </div>
          <div>
            <h2 className="text-xl font-bold text-blue-900">{lotteryName}</h2>
            <div className="flex items-center text-gray-600 text-sm space-x-2">
              <span className="inline-flex items-center">
                <Calendar className="h-3.5 w-3.5 mr-1" />
                {drawDate}
              </span>
              <span>•</span>
              <span className="inline-flex items-center">
                <Clock className="h-3.5 w-3.5 mr-1" />
                {drawTime}
              </span>
            </div>
          </div>
        </div>
        <div className="text-right">
          {numbers.some(n => n.isWinning) && (
            <div className="rounded-full border transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent hover:bg-blue-600 px-3 py-1 text-sm font-medium flex items-center mb-1 bg-green-100 text-green-800">
              <CheckCircle className="w-4 h-4" />
              <span className="ml-1">ถูกรางวัล</span>
            </div>
          )}
          <div className="text-xs text-gray-500">
            Order ID: <span className="font-mono font-medium">{orderId}</span>
          </div>
        </div>
      </div>

      {/* ส่วนรายละเอียดตั๋ว */}
      <div className="border-t border-b border-gray-200 py-4 mb-4">
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center">
            <Ticket className="h-5 w-5 text-blue-600 mr-2" />
            <span className="font-medium text-gray-700">รายละเอียดตั๋ว</span>
          </div>
          <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 bg-blue-50 text-blue-700 border-blue-200">
            {betType}
          </div>
        </div>
      </div>

      {/* ส่วนแสดงตัวเลข */}
      <div className="bg-gray-50 rounded-lg p-4 mb-4">
        <h3 className="text-sm font-medium text-gray-700 mb-3">
          รายการที่แทง ({numbers.length} ตัวเลข)
        </h3>
        <div className="space-y-4">
          {/* แสดงเลขที่ถูกรางวัล */}
          {winningNumbers.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-medium text-green-700">
                  เลขที่ถูกรางวัล ({winningNumbers.length} ตัวเลข)
                </h4>
                <span className="text-xs text-green-600 font-medium bg-green-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  ถูกรางวัล
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {winningNumbers.map((num, index) => (
                  <div key={index} className="relative group">
                    <div className="px-3 py-1.5 rounded-md text-white font-medium text-sm shadow-sm bg-gradient-to-r from-green-500 to-green-600 ring-2 ring-offset-2 ring-green-500 animate-pulse">
                      {num.number}
                      <div className="absolute -top-2 -right-2">
                        <div className="bg-green-500 rounded-full p-0.5">
                          <CheckCircle className="w-3 h-3 text-white" />
                        </div>
                      </div>
                    </div>
                    <div className="absolute -bottom-5 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-black text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                      <span className="flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        ถูกรางวัล
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* แสดงเลขที่ไม่ถูกรางวัล */}
          {losingNumbers.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-medium text-red-700">
                  เลขที่ไม่ถูกรางวัล ({losingNumbers.length} ตัวเลข)
                </h4>
                <span className="text-xs text-red-600 font-medium bg-red-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <X className="w-3 h-3" />
                  ไม่ถูกรางวัล
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {losingNumbers.map((num, index) => (
                  <div key={index} className="relative group">
                    <div className="px-3 py-1.5 rounded-md text-white font-medium text-sm shadow-sm bg-gradient-to-r from-red-500 to-red-600 ring-2 ring-offset-2 ring-red-500">
                      {num.number}
                      <div className="absolute -top-2 -right-2">
                        <div className="bg-red-500 rounded-full p-0.5">
                          <X className="w-3 h-3 text-white" />
                        </div>
                      </div>
                    </div>
                    <div className="absolute -bottom-5 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-black text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                      <span className="flex items-center gap-1">
                        <X className="w-3 h-3" />
                        ไม่ถูกรางวัล
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ส่วนแสดงราคา */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-blue-50 rounded-lg p-3">
          <p className="text-xs text-blue-700 mb-1">ราคาต่อตัวเลข</p>
          <p className="text-lg font-bold text-blue-900">฿{pricePerNumber}</p>
        </div>
        <div className="bg-green-50 rounded-lg p-3">
          <p className="text-xs text-green-700 mb-1">ยอดรวมทั้งหมด</p>
          <p className="text-lg font-bold text-green-900">฿{totalAmount}</p>
        </div>
      </div>

      {/* ส่วนแสดงเงินรางวัล */}
      <div className="bg-gradient-to-r from-amber-50 to-amber-100 rounded-lg p-4">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm text-amber-800 mb-1">เงินรางวัลที่อาจได้รับ</p>
            <p className="text-xl font-bold text-amber-900">฿{potentialPrize}</p>
          </div>
          <Award className="h-10 w-10 text-amber-500" />
        </div>
      </div>
    </div>
  )
} 
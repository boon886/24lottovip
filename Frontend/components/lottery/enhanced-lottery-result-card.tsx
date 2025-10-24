import Image from "next/image"
import { Badge } from "@/components/ui/badge"
import { Share2, ExternalLink, Calendar, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface EnhancedLotteryResultCardProps {
  flag?: string
  name: string
  date: string
  top3?: string
  bottom2?: string
  categories?: Array<{
    label: string
    value: string
  }>
  numbers?: Array<{
    label: string
    values: string[]
  }>
  results?: {
    firstPrize: string
    lastTwoDigits: string
    lastThreeDigits: string
    otherPrizes: Array<{
      name: string
      numbers: string[]
    }>
  }
  bgColor?: string
  textColor?: string
  headerBgColor?: string
  headerTextColor?: string
  isLatest?: boolean
  drawTime?: string | null
  onClick?: () => void
  onShare?: () => void
  isCompact?: boolean
  isPremium?: boolean
}

export default function EnhancedLotteryResultCard({
  flag = "/images/default-lottery.png",
  name,
  date,
  top3,
  bottom2,
  categories,
  numbers,
  results,
  bgColor = "bg-white",
  textColor = "text-gray-800",
  headerBgColor = "bg-gradient-to-r from-blue-500 to-purple-500",
  headerTextColor = "text-white",
  isLatest = false,
  drawTime,
  onClick,
  onShare,
  isCompact = false,
  isPremium = false,
}: EnhancedLotteryResultCardProps) {
  return (
    <div 
      className={cn(
        "rounded-xl overflow-hidden transition-all duration-200 border shadow-sm hover:shadow-md",
        bgColor,
        textColor,
        onClick && "cursor-pointer"
      )}
      onClick={onClick}
    >
      {/* ส่วนหัวการ์ด */}
      <div className={cn(
        "px-3 py-2 flex items-center justify-between",
        headerBgColor, 
        headerTextColor
      )}>
        <div className="flex items-center space-x-2">
          {flag && (
            <Image 
              src={flag} 
              alt={name} 
              width={20} 
              height={20} 
              className="rounded-full border-2 border-white/40 object-cover" 
              style={{ color: "transparent" }}
            />
          )}
          <div className="font-medium truncate max-w-[150px]">{name}</div>
          {isLatest && (
            <Badge className="bg-yellow-500 text-yellow-950 text-xs px-1.5 border border-yellow-400">
              ล่าสุด
            </Badge>
          )}
          {isPremium && (
            <Badge className="bg-gradient-to-r from-amber-500 to-yellow-500 text-xs px-1.5 border-0 text-white">
              พรีเมียม
            </Badge>
          )}
        </div>
        <div className="flex items-center space-x-2">
          {onShare && (
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onShare();
              }}
              className="text-white/80 hover:text-white p-1 rounded-full hover:bg-white/10"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
      
      {/* ส่วนข้อมูลวันที่ */}
      <div className="flex justify-between items-center px-3 py-1.5 text-xs text-gray-500 bg-gray-50 border-b">
        <div className="flex items-center space-x-1">
          <Calendar className="w-3 h-3" />
          <span>{date}</span>
        </div>
        {drawTime && (
          <div className="flex items-center space-x-1">
            <Clock className="w-3 h-3" />
            <span>{drawTime}</span>
          </div>
        )}
      </div>

      {/* ส่วนแสดงผลรางวัล */}
      <div className="p-3">
        {isCompact ? (
          // รูปแบบแสดงผลแบบกระชับ
          <div className="grid grid-cols-2 gap-2">
            <div>
              <div className="text-xs text-gray-500 text-center mb-1">3ตัวบน</div>
              <div className="border rounded-md p-2 text-center font-bold text-blue-700 bg-blue-50">{top3 || results?.lastThreeDigits || "XXX"}</div>
            </div>
            <div>
              <div className="text-xs text-gray-500 text-center mb-1">2ตัวล่าง</div>
              <div className="border rounded-md p-2 text-center font-bold text-blue-700 bg-blue-50">{bottom2 || results?.lastTwoDigits || "XX"}</div>
            </div>
          </div>
        ) : (
          // รูปแบบแสดงผลแบบเต็ม
          <div className="space-y-3">
            {/* รางวัลที่ 1 */}
            {results?.firstPrize && (
              <div>
                <div className="text-xs text-gray-500 mb-1 text-center">รางวัลที่ 1</div>
                <div className="flex justify-center">
                  <div className="flex space-x-1">
                    {results.firstPrize.split("").map((digit, idx) => (
                      <div 
                        key={idx} 
                        className="w-8 h-8 flex items-center justify-center rounded-md bg-gradient-to-b from-green-500 to-green-600 text-white font-bold shadow-sm"
                      >
                        {digit}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
            
            {/* รางวัลเลขท้าย 3 ตัว และ 2 ตัว */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <div className="text-xs text-gray-500 text-center mb-1">3ตัวท้าย</div>
                <div className="flex justify-center">
                  <div className="flex space-x-1">
                    {(top3 || results?.lastThreeDigits || "XXX").split("").map((digit, idx) => (
                      <div 
                        key={idx} 
                        className="w-6 h-6 flex items-center justify-center rounded-md bg-gradient-to-b from-blue-500 to-blue-600 text-white font-bold shadow-sm text-sm"
                      >
                        {digit}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500 text-center mb-1">2ตัวล่าง</div>
                <div className="flex justify-center">
                  <div className="flex space-x-1">
                    {(bottom2 || results?.lastTwoDigits || "XX").split("").map((digit, idx) => (
                      <div 
                        key={idx} 
                        className="w-6 h-6 flex items-center justify-center rounded-md bg-gradient-to-b from-red-500 to-red-600 text-white font-bold shadow-sm text-sm"
                      >
                        {digit}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            
            {/* รางวัลอื่นๆ */}
            {numbers && numbers.length > 0 && (
              <div className="mt-2">
                <div className="grid grid-cols-2 gap-2">
                  {numbers.map((item, index) => (
                    <div key={index} className="text-center">
                      <div className="text-xs text-gray-500 mb-1">{item.label}</div>
                      <div className="text-sm font-medium">
                        {item.values.join(", ")}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* ส่วนท้ายการ์ด */}
      <div className="px-3 py-2 bg-gray-50 border-t flex justify-between items-center">
        {isCompact ? (
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-blue-600 text-xs hover:text-blue-700 hover:bg-blue-50 w-full"
            onClick={(e) => {
              e.stopPropagation();
              onClick && onClick();
            }}
          >
            ดูรายละเอียด
            <ExternalLink className="h-3 w-3 ml-1" />
          </Button>
        ) : (
          <Button 
            variant="default" 
            size="sm" 
            className="bg-blue-500 hover:bg-blue-600 text-white text-xs w-full"
            onClick={(e) => {
              e.stopPropagation();
              onClick && onClick();
            }}
          >
            ตรวจรางวัล
          </Button>
        )}
      </div>
    </div>
  )
} 
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Flame, Sparkles, Zap, Award, Star, TrendingUp } from "lucide-react"
import { cn } from "@/lib/utils"

interface HotNumber {
  numbers: string[]
  type: string
  confidence: number
  source: string
}

interface HotNumbersSectionProps {
  hotNumbers: HotNumber[]
  onSelectNumber?: (number: string, type: string) => void
  className?: string
}

export default function HotNumbersSection({
  hotNumbers,
  onSelectNumber,
  className
}: HotNumbersSectionProps) {
  return (
    <div className={cn("rounded-xl border bg-gradient-to-br from-amber-50 via-white to-amber-50 overflow-hidden", className)}>
      {/* ส่วนหัว */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-3">
        <h2 className="text-white font-bold flex items-center text-lg">
          <Flame className="mr-2 h-5 w-5" />
          เลขเด็ดแนะนำ
        </h2>
        <p className="text-white/80 text-sm mt-1">
          วิเคราะห์จากสถิติย้อนหลังและแนวโน้มล่าสุด
        </p>
      </div>

      {/* ส่วนเนื้อหา */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
        {hotNumbers.map((item, index) => (
          <Card 
            key={index} 
            className="overflow-hidden border-amber-200 hover:border-amber-300 transition-all duration-200 bg-gradient-to-br from-white to-amber-50"
          >
            <div className="flex items-center justify-between p-3 bg-gradient-to-r from-amber-100 to-amber-50 border-b border-amber-200">
              <div className="font-medium text-amber-800 flex items-center">
                {getTypeIcon(item.type)}
                <span className="ml-2">{item.type}</span>
              </div>
              <div className="flex items-center">
                <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                {item.confidence >= 85 && <Star className="h-3 w-3 text-amber-500 fill-amber-500" />}
                {item.confidence >= 90 && <Star className="h-3 w-3 text-amber-500 fill-amber-500" />}
              </div>
            </div>
            <div className="p-4">
              <div className="flex flex-wrap gap-2 mb-3 justify-center">
                {item.numbers.map((number, idx) => (
                  <Button
                    key={idx}
                    variant="outline"
                    className="bg-white hover:bg-amber-100 border-amber-200 hover:border-amber-300 text-amber-800 font-bold shadow-sm hover:shadow flex items-center h-auto py-1.5 px-3"
                    onClick={() => onSelectNumber && onSelectNumber(number, item.type)}
                  >
                    <span className="text-amber-500 mr-1">
                      <Sparkles className="h-3.5 w-3.5 inline" />
                    </span>
                    {number}
                  </Button>
                ))}
              </div>
              <div className="flex justify-between items-center text-xs text-gray-600">
                <div>
                  แหล่งที่มา: <span className="text-amber-600">{item.source}</span>
                </div>
                <div className="flex items-center">
                  <TrendingUp className="h-3.5 w-3.5 mr-1 text-green-500" />
                  <span>ความแม่นยำ {item.confidence}%</span>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
      
      {/* ส่วนท้าย */}
      <div className="p-4 bg-amber-50 border-t border-amber-200 text-center">
        <Button 
          className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow"
        >
          <Award className="h-4 w-4 mr-2" />
          ดูเลขเด็ดทั้งหมด
        </Button>
      </div>
    </div>
  )
}

function getTypeIcon(type: string) {
  switch (type) {
    case "3 ตัวบน":
      return <Flame className="h-4 w-4 text-red-500" />;
    case "2 ตัวล่าง":
      return <Zap className="h-4 w-4 text-amber-500" />;
    case "3 ตัวโต๊ด":
      return <Award className="h-4 w-4 text-purple-500" />;
    case "2 ตัวบน":
      return <Sparkles className="h-4 w-4 text-blue-500" />;
    default:
      return <Star className="h-4 w-4 text-amber-500" />;
  }
} 
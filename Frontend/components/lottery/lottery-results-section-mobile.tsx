import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Trophy } from "lucide-react"

interface LotteryResult {
  id: string
  name: string
  flagSrc: string
  date: string
  firstPrize: string
  lastTwoDigits: string
}

interface LotteryResultsSectionMobileProps {
  results: LotteryResult[]
}

export default function LotteryResultsSectionMobile({ results }: LotteryResultsSectionMobileProps) {
  return (
    <div className="space-y-4">
      {results.map((result) => (
        <div
          key={result.id}
          className="rounded-lg bg-white text-gray-800 shadow-sm border border-blue-100 overflow-hidden hover:shadow-lg transition-all duration-300"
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
              <span className="text-xs text-white/90 drop-shadow-[0_1px_1px_rgba(0,0,0,0.7)]">{result.date}</span>
            </div>
          </div>
          <div className="p-4 bg-gradient-to-b from-blue-50/50 to-white">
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
                  className="border-blue-200 text-blue-600 hover:bg-blue-50 hover:border-blue-300 transition-all duration-300"
                >
                  <Trophy className="h-4 w-4 mr-2 text-blue-500" />
                  ดูรายละเอียดผลรางวัล
                </Button>
              </Link>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

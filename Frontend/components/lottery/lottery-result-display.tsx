import Image from "next/image"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface LotteryResultDisplayProps {
  name: string
  flagSrc: string
  date: string
  threeDigitTop?: string
  twoDigitBottom?: string
  bgColor?: string
  textColor?: string
}

export default function LotteryResultDisplay({
  name,
  flagSrc,
  date,
  threeDigitTop = "xxx",
  twoDigitBottom = "xx",
  bgColor = "bg-blue-900",
  textColor = "text-white",
}: LotteryResultDisplayProps) {
  const formattedDate = new Date(date).toLocaleDateString("th-TH", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })

  return (
    <Card className={`border-0 overflow-hidden ${bgColor} ${textColor}`}>
      <CardHeader className="p-3 pb-0 flex flex-row justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-6 h-4 relative overflow-hidden rounded-sm">
            <Image src={flagSrc || "/placeholder.svg"} alt={`${name} flag`} fill className="object-cover" />
          </div>
          <h3 className="text-sm font-medium">{name}</h3>
        </div>
        <div className="text-xs bg-black/20 px-2 py-1 rounded-full">{formattedDate}</div>
      </CardHeader>
      <CardContent className="p-3">
        <div className="grid grid-cols-2 gap-2 mb-2">
          <div className="flex flex-col items-center">
            <div className="text-xs mb-1">3ตัวบน</div>
            <div className="bg-white/10 w-full text-center py-2 rounded-md font-bold">{threeDigitTop}</div>
          </div>
          <div className="flex flex-col items-center">
            <div className="text-xs mb-1">2ตัวล่าง</div>
            <div className="bg-white/10 w-full text-center py-2 rounded-md font-bold">{twoDigitBottom}</div>
          </div>
        </div>
        <Button variant="secondary" size="sm" className="w-full bg-white/20 hover:bg-white/30 border-0">
          แทงหวย
        </Button>
      </CardContent>
    </Card>
  )
}

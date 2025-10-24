import { Button } from "@/components/ui/button"
import { Printer, Share2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface BetNumber {
  type: string
  number: string
  amount: number
  rate: number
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

interface TicketActionsProps {
  ticket: Ticket
  className?: string
}

export function TicketActions({ ticket, className }: TicketActionsProps) {
  const handlePrint = () => {
    // TODO: Implement print functionality
    console.log("Printing ticket:", ticket)
  }

  const handleShare = () => {
    // TODO: Implement share functionality
    console.log("Sharing ticket:", ticket)
  }

  return (
    <div className={cn("flex gap-2", className)}>
      <Button
        variant="outline"
        size="sm"
        className="text-blue-600 border-blue-200 hover:bg-blue-50 hover:text-blue-700"
        onClick={handlePrint}
      >
        <Printer className="h-4 w-4 mr-1" />
        พิมพ์
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="text-blue-600 border-blue-200 hover:bg-blue-50 hover:text-blue-700"
        onClick={handleShare}
      >
        <Share2 className="h-4 w-4 mr-1" />
        แชร์
      </Button>
    </div>
  )
}
 
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { CheckCircle, Wallet } from "lucide-react"
import { useRouter } from "next/navigation"

interface LotteryBettingSuccessDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  data: {
    totalAmount: number
    items: number
    potentialWinnings: number
    betId: string
    date: string
  }
  balance: number
  onContinue: () => void
}

export function LotteryBettingSuccessDialog({
  open,
  onOpenChange,
  data,
  balance,
  onContinue,
}: LotteryBettingSuccessDialogProps) {
  const router = useRouter()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 mb-4">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <DialogTitle className="text-center text-xl font-semibold text-gray-800">
            แทงหวยสำเร็จ
          </DialogTitle>
          <DialogDescription className="text-center">
            ระบบได้บันทึกรายการแทงหวยของคุณเรียบร้อยแล้ว
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
          <div className="flex justify-between border-b pb-2">
            <span className="text-gray-500">หมายเลขสลาก:</span>
            <span className="font-mono font-medium text-blue-600">{data.betId}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-gray-500">จำนวนรายการ:</span>
            <span className="font-medium">{data.items} รายการ</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-gray-500">ยอดเงินรวม:</span>
            <span className="font-semibold text-red-600">฿{data.totalAmount.toLocaleString('th-TH')}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-gray-500">เงินรางวัลที่อาจได้รับ:</span>
            <span className="font-semibold text-green-600">฿{data.potentialWinnings.toLocaleString('th-TH')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">เวลาที่แทง:</span>
            <span className="font-medium">{data.date}</span>
          </div>
        </div>
        
        <div className="bg-blue-50 p-4 rounded-lg flex items-center text-sm mt-4">
          <div className="bg-blue-100 rounded-full p-2 mr-3">
            <Wallet className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <p className="font-medium text-blue-800">ยอดเงินคงเหลือ: <span className="font-semibold">฿{balance.toLocaleString('th-TH')}</span></p>
            <p className="text-blue-600 text-xs">อัพเดตเมื่อ {new Date().toLocaleTimeString('th-TH')}</p>
          </div>
        </div>
        
        <DialogFooter className="flex justify-between mt-4 gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={onContinue}
          >
            แทงหวยต่อไป
          </Button>
          <Button
            className="flex-1 bg-blue-600 hover:bg-blue-700"
            onClick={() => {
              onOpenChange(false)
              // นำทางไปยังหน้าสลากของฉัน
              router.push("/lottery-tickets")
            }}
          >
            ดูสลากของฉัน
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
} 
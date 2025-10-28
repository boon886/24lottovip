import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { CheckCircle, TrendingUp } from "lucide-react"

interface DepositSuccessDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  data: {
    amount: string
    method: string
    reference: string
    date: string
  }
  balance: number
  onDepositAgain: () => void
  onGoToHome: () => void
}

export function DepositSuccessDialog({
  open,
  onOpenChange,
  data,
  balance,
  onDepositAgain,
  onGoToHome,
}: DepositSuccessDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 mb-4">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <DialogTitle className="text-center text-xl font-semibold text-gray-800">
            ฝากเงินสำเร็จแล้ว
          </DialogTitle>
          <DialogDescription className="text-center">
            ระบบได้อัพเดตยอดเงินในบัญชีของคุณเรียบร้อยแล้ว
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
          <div className="flex justify-between border-b pb-2">
            <span className="text-gray-500">จำนวนเงิน:</span>
            <span className="font-semibold text-green-600">฿{parseFloat(data.amount).toLocaleString('th-TH')}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-gray-500">วิธีฝาก:</span>
            <span className="font-semibold">{data.method}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-gray-500">รหัสอ้างอิง:</span>
            <span className="font-mono font-medium">{data.reference}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">เวลา:</span>
            <span className="font-medium">{data.date}</span>
          </div>
        </div>
        
        <div className="bg-blue-50 p-4 rounded-lg flex items-center text-sm mt-4">
          <div className="bg-blue-100 rounded-full p-2 mr-3">
            <TrendingUp className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <p className="font-medium text-blue-800">ยอดเงินปัจจุบัน: <span className="font-semibold">฿{balance.toLocaleString('th-TH')}</span></p>
            <p className="text-blue-600 text-xs">อัพเดตเมื่อ {new Date().toLocaleTimeString('th-TH')}</p>
          </div>
        </div>
        
        <DialogFooter className="flex justify-between mt-4 gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={onDepositAgain}
          >
            ฝากเงินอีกครั้ง
          </Button>
          <Button
            className="flex-1 bg-blue-600 hover:bg-blue-700"
            onClick={onGoToHome}
          >
            กลับสู่หน้าหลัก
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
} 
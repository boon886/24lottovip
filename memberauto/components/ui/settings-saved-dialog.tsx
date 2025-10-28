import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { CheckCircle } from "lucide-react"

interface SettingsSavedDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onClose: () => void
}

export function SettingsSavedDialog({
  open,
  onOpenChange,
  onClose,
}: SettingsSavedDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 mb-4">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <DialogTitle className="text-center text-xl font-semibold text-gray-800">
            บันทึกการตั้งค่าเรียบร้อยแล้ว
          </DialogTitle>
          <DialogDescription className="text-center">
            การตั้งค่าของคุณได้รับการบันทึกเรียบร้อยแล้ว และจะมีผลทันที
          </DialogDescription>
        </DialogHeader>
        
        <div className="p-4 bg-green-50 rounded-lg text-green-800 text-sm mt-4">
          <div className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <div>
              <p>การตั้งค่าแจ้งเตือน: บันทึกเรียบร้อย</p>
              <p>การตั้งค่าความปลอดภัย: บันทึกเรียบร้อย</p>
            </div>
          </div>
        </div>
        
        <DialogFooter className="mt-4">
          <Button
            className="w-full bg-blue-600 hover:bg-blue-700"
            onClick={onClose}
          >
            ตกลง
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
} 
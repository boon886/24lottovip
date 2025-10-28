import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { LogOut } from "lucide-react"

interface LogoutConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  onCancel: () => void
}

export function LogoutConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
  onCancel,
}: LogoutConfirmDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-100 mb-4">
            <LogOut className="h-10 w-10 text-red-600" />
          </div>
          <AlertDialogTitle className="text-center text-xl">ยืนยันการออกจากระบบ</AlertDialogTitle>
          <AlertDialogDescription className="text-center">
            คุณต้องการออกจากระบบใช่หรือไม่? หากออกจากระบบแล้ว คุณจะต้องเข้าสู่ระบบใหม่เพื่อเข้าใช้งาน
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex justify-between gap-3">
          <AlertDialogCancel 
            className="flex-1" 
            onClick={onCancel}
          >
            ยกเลิก
          </AlertDialogCancel>
          <AlertDialogAction 
            className="flex-1 bg-blue-600 hover:bg-blue-700"
            onClick={onConfirm}
          >
            ยืนยัน
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
} 
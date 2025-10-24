"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { userService } from "@/services/user"
import { useToast } from "@/components/ui/use-toast"
import { Shield, Loader2, Smartphone, Mail } from "lucide-react"

interface TwoFactorAuthProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onStatusChange: (enabled: boolean) => void
  isEnabled: boolean
}

export function TwoFactorAuth({ 
  open, 
  onOpenChange,
  onStatusChange,
  isEnabled 
}: TwoFactorAuthProps) {
  const [method, setMethod] = useState<"sms" | "email">("sms")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async () => {
    setIsSubmitting(true)
    
    try {
      const result = await userService.toggleTwoFactorAuth(!isEnabled)
      
      toast({
        title: isEnabled ? "ปิดการยืนยันตัวตนสองชั้นสำเร็จ" : "เปิดการยืนยันตัวตนสองชั้นสำเร็จ",
        description: isEnabled 
          ? "คุณได้ปิดการยืนยันตัวตนสองชั้นแล้ว" 
          : `คุณได้เปิดใช้งานการยืนยันตัวตนสองชั้นผ่าน${method === "sms" ? "SMS" : "อีเมล"}แล้ว`,
      })
      
      onStatusChange(result)
      onOpenChange(false)
    } catch (error) {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถเปลี่ยนการตั้งค่าได้ โปรดลองอีกครั้ง",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Shield className="h-5 w-5 mr-2 text-blue-500" />
            การยืนยันตัวตนสองชั้น
          </DialogTitle>
          <DialogDescription>
            {isEnabled 
              ? "ปิดการใช้งานการยืนยันตัวตนสองชั้น" 
              : "เพิ่มความปลอดภัยให้บัญชีด้วยการยืนยันตัวตนสองชั้น"
            }
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {isEnabled ? (
            <div className="bg-amber-50 p-4 rounded-md text-sm text-amber-700 mb-4">
              <p className="font-medium mb-2">คำเตือน</p>
              <p>การปิดการยืนยันตัวตนสองชั้นจะลดความปลอดภัยของบัญชีของคุณ</p>
              <p>คุณแน่ใจหรือไม่ว่าต้องการดำเนินการต่อ?</p>
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-600 mb-4">
                เลือกวิธีการที่คุณต้องการรับรหัสยืนยันตัวตน:
              </p>
              
              <div className="space-y-2 mb-4">
                <div 
                  className={`p-3 border rounded-md flex items-center ${
                    method === "sms" ? "border-blue-500 bg-blue-50" : "border-gray-200"
                  } cursor-pointer`}
                  onClick={() => setMethod("sms")}
                >
                  <div className={`p-2 rounded-full ${
                    method === "sms" ? "bg-blue-100" : "bg-gray-100"
                  } mr-3`}>
                    <Smartphone className={`h-5 w-5 ${
                      method === "sms" ? "text-blue-600" : "text-gray-500"
                    }`} />
                  </div>
                  <div>
                    <p className="font-medium text-sm">SMS</p>
                    <p className="text-xs text-gray-500">รับรหัสยืนยันทาง SMS</p>
                  </div>
                </div>
                
                <div 
                  className={`p-3 border rounded-md flex items-center ${
                    method === "email" ? "border-blue-500 bg-blue-50" : "border-gray-200"
                  } cursor-pointer`}
                  onClick={() => setMethod("email")}
                >
                  <div className={`p-2 rounded-full ${
                    method === "email" ? "bg-blue-100" : "bg-gray-100"
                  } mr-3`}>
                    <Mail className={`h-5 w-5 ${
                      method === "email" ? "text-blue-600" : "text-gray-500"
                    }`} />
                  </div>
                  <div>
                    <p className="font-medium text-sm">อีเมล</p>
                    <p className="text-xs text-gray-500">รับรหัสยืนยันทางอีเมล</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-md text-sm text-blue-700">
                <p className="font-medium mb-2">ข้อมูลเพิ่มเติม</p>
                <p>เมื่อเปิดใช้งาน คุณจะต้องใส่รหัสยืนยันทุกครั้งที่เข้าสู่ระบบจากอุปกรณ์ใหม่หรือเมื่อทำรายการสำคัญ</p>
              </div>
            </>
          )}
        </div>

        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            ยกเลิก
          </Button>
          <Button 
            onClick={handleSubmit}
            variant={isEnabled ? "destructive" : "default"}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                กำลังดำเนินการ...
              </>
            ) : isEnabled ? "ปิดการยืนยันตัวตนสองชั้น" : "เปิดใช้งาน"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
} 
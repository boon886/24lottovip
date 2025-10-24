"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { User, UserUpdateData, userService } from "@/services/user"
import { useToast } from "@/components/ui/use-toast"

interface ProfileEditFormProps {
  user: User
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (updatedUser: User) => void
}

export function ProfileEditForm({ user, open, onOpenChange, onSave }: ProfileEditFormProps) {
  const [formData, setFormData] = useState<UserUpdateData>({
    name: user.name,
    email: user.email,
    phone: user.phone,
    profileImage: user.profileImage,
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // ในระบบจริงควรอัปโหลดรูปภาพไปยัง server
      // แต่ในตัวอย่างนี้จะใช้ URL.createObjectURL เพื่อจำลองการแสดงผล
      const imageUrl = URL.createObjectURL(file)
      setFormData(prev => ({ ...prev, profileImage: imageUrl }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const updatedUser = await userService.updateUserProfile(formData)
      toast({
        title: "อัปเดตข้อมูลสำเร็จ",
        description: "ข้อมูลโปรไฟล์ของคุณถูกบันทึกเรียบร้อยแล้ว",
      })
      onSave(updatedUser)
      onOpenChange(false)
    } catch (error) {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถอัปเดตข้อมูลได้ โปรดลองอีกครั้ง",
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
          <DialogTitle>แก้ไขโปรไฟล์</DialogTitle>
          <DialogDescription>
            แก้ไขข้อมูลส่วนตัวของคุณ กดบันทึกเมื่อทำเสร็จ
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="flex flex-col items-center space-y-2">
              <Avatar className="h-24 w-24 border-4 border-white shadow-md">
                <AvatarImage src={formData.profileImage} alt={formData.name} />
                <AvatarFallback className="bg-blue-500 text-white text-2xl">
                  {formData.name?.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <Label htmlFor="profile-image" className="cursor-pointer text-sm text-blue-600 hover:text-blue-800">
                เปลี่ยนรูปโปรไฟล์
              </Label>
              <Input
                id="profile-image"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="name">ชื่อ-นามสกุล</Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="email">อีเมล</Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="phone">เบอร์โทรศัพท์</Label>
              <Input
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              ยกเลิก
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "กำลังบันทึก..." : "บันทึก"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
} 
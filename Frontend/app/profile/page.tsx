"use client";

import { useState, useEffect, useRef } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import {
  User,
  Camera,
  CreditCard,
  History,
  Settings,
  Shield,
  Edit3,
  Eye,
  EyeOff,
  Activity,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { toast } from "@/components/ui/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { BankAccountManager } from "@/components/profile/bank-account-manager";
import { ActivityLogs } from "@/components/profile/activity-logs";
import { ActivityHistoryInline } from "@/components/profile/activity-history-inline";
import { useAuthRequired } from "@/contexts/AuthContext";

export default function ProfilePage() {
  const { currentUser, logout } = useAuthRequired();

  const [isEditing, setIsEditing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeSection, setActiveSection] = useState("personal");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [profileImage, setProfileImage] = useState(
    "/placeholder.svg?height=80&width=80"
  );
  const [showImagePreview, setShowImagePreview] = useState(false);
  const [previewImage, setPreviewImage] = useState("");
  const [passwordValues, setPasswordValues] = useState({
    current: "",
    new: "",
    confirm: "",
  });
  const [passwordError, setPasswordError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [notifications, setNotifications] = useState({
    email: true,
    sms: false,
    push: true,
    lottery: true,
    promotion: true,
  });

  // ใช้ข้อมูลจาก currentUser แทนข้อมูลตายตัว - แสดงเฉพาะเบอร์โทร
  const [userInfo, setUserInfo] = useState({
    phone: currentUser?.phoneNumber || currentUser?.username || "",
  });

  const recentActivity = [
    {
      id: 1,
      type: "betting",
      lottery: "หวยรัฐบาลไทย",
      numbers: "123456",
      amount: 1000,
      date: "2024-01-20",
      status: "pending",
    },
    {
      id: 2,
      type: "win",
      lottery: "หวยลาว",
      numbers: "789012",
      amount: 5000,
      date: "2024-01-19",
      status: "won",
    },
    {
      id: 3,
      type: "betting",
      lottery: "หวยฮานอย",
      numbers: "345678",
      amount: 500,
      date: "2024-01-18",
      status: "lost",
    },
    {
      id: 4,
      type: "deposit",
      amount: 10000,
      date: "2024-01-17",
      status: "completed",
    },
  ];

  const [activities, setActivities] = useState(recentActivity);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [showActivityLogs, setShowActivityLogs] = useState(false);

  const handleSaveProfile = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsEditing(false);
      setIsLoading(false);
      toast({
        title: "บันทึกข้อมูลสำเร็จ",
        description: "ข้อมูลส่วนตัวของคุณถูกบันทึกเรียบร้อยแล้ว",
      });
    }, 1000);
  };

  const handleNotificationChange = (key: string, value: boolean) => {
    setNotifications((prev) => ({ ...prev, [key]: value }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "กรุณาอัปโหลดไฟล์รูปภาพเท่านั้น",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "ไฟล์มีขนาดใหญ่เกินไป",
        description: "กรุณาอัปโหลดไฟล์ที่มีขนาดไม่เกิน 5MB",
        variant: "destructive",
      });
      return;
    }

    const previewURL = URL.createObjectURL(file);
    setPreviewImage(previewURL);
    setShowImagePreview(true);
  };

  const confirmImageUpload = () => {
    setImageLoading(true);
    setUploadProgress(0);

    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 200);

    setTimeout(() => {
      clearInterval(interval);
      setImageLoading(false);
      setUploadProgress(100);
      setProfileImage(previewImage);
      setShowImagePreview(false);
      toast({ title: "อัพโหลดรูปโปรไฟล์สำเร็จ" });
    }, 2500);
  };

  const cancelImageUpload = () => {
    setShowImagePreview(false);
    setPreviewImage("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeProfileImage = () => {
    setProfileImage("/placeholder.svg?height=80&width=80");
    toast({ title: "ลบรูปโปรไฟล์สำเร็จ" });
  };

  const triggerImageUpload = () => {
    fileInputRef.current?.click();
  };

  const handlePasswordChange = (field: string, value: string) => {
    setPasswordError("");
    setPasswordValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleChangePassword = () => {
    if (passwordValues.new !== passwordValues.confirm) {
      setPasswordError("รหัสผ่านใหม่และการยืนยันรหัสผ่านไม่ตรงกัน");
      return;
    }
    if (passwordValues.new.length < 8) {
      setPasswordError("รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 8 ตัวอักษร");
      return;
    }
    if (!passwordValues.current) {
      setPasswordError("กรุณากรอกรหัสผ่านปัจจุบัน");
      return;
    }

    setPasswordLoading(true);
    setTimeout(() => {
      setPasswordLoading(false);
      setPasswordValues({ current: "", new: "", confirm: "" });
      toast({ title: "เปลี่ยนรหัสผ่านสำเร็จ" });
    }, 1500);
  };

  const loadMoreActivities = () => {
    setIsLoadingMore(true);
    setTimeout(() => {
      setActivities((prev) => [...prev, ...recentActivity]);
      setIsLoadingMore(false);
      setShowAll(true);
    }, 1000);
  };

  const navItems = [
    { value: "personal", label: "ข้อมูลส่วนตัว", icon: User },
    { value: "bank", label: "บัญชีธนาคาร", icon: CreditCard },
    { value: "activity", label: "ประวัติกิจกรรม", icon: History },
    { value: "security", label: "ความปลอดภัย", icon: Shield },
    { value: "notifications", label: "การแจ้งเตือน", icon: Settings },
  ];

  const renderContent = () => {
    switch (activeSection) {
      case "personal":
        return (
          <>
            <CardHeader>
              <CardTitle>ข้อมูลส่วนตัว</CardTitle>
              <CardDescription>จัดการข้อมูลส่วนตัวของคุณ</CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSaveProfile();
                }}
              >
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="phone">เบอร์โทรศัพท์</Label>
                    <div className="flex items-center">
                      <Input id="phone" value={userInfo.phone} disabled />
                      <Badge
                        variant="secondary"
                        className="ml-3 bg-green-100 text-green-800"
                      >
                        ยืนยันแล้ว
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="flex justify-end mt-6">
                  {isEditing ? (
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        onClick={() => setIsEditing(false)}
                      >
                        ยกเลิก
                      </Button>
                      <Button type="submit" disabled={isLoading}>
                        {isLoading ? "กำลังบันทึก..." : "บันทึกข้อมูล"}
                      </Button>
                    </div>
                  ) : (
                    <Button onClick={() => setIsEditing(true)}>
                      <Edit3 className="mr-2 h-4 w-4" /> แก้ไขข้อมูล
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </>
        );
      case "bank":
        return <BankAccountManager />;
      case "activity":
        return (
          <div className="space-y-6">
            {/* แสดงประวัติกิจกรรมแบบ inline ทันที */}
            <ActivityHistoryInline limit={10} showPagination={true} />

            {/* ปุ่มเปิด modal สำหรับดูรายละเอียดเพิ่มเติม */}
            <div className="flex justify-center">
              <Button
                onClick={() => setShowActivityLogs(true)}
                variant="outline"
                className="gap-2"
              >
                <History className="h-4 w-4" />
                ดูประวัติทั้งหมดแบบละเอียด
              </Button>
            </div>

            <ActivityLogs
              open={showActivityLogs}
              onOpenChange={setShowActivityLogs}
            />
          </div>
        );
      case "security":
        return (
          <>
            <CardHeader>
              <CardTitle>ความปลอดภัย</CardTitle>
              <CardDescription>
                จัดการการตั้งค่าความปลอดภัยและรหัสผ่านของคุณ
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-8">
                {/* Change Password */}
                <div>
                  <h3 className="text-lg font-medium mb-4">เปลี่ยนรหัสผ่าน</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="current-password">รหัสผ่านปัจจุบัน</Label>
                      <div className="relative">
                        <Input
                          id="current-password"
                          type={showPassword ? "text" : "password"}
                          value={passwordValues.current}
                          onChange={(e) =>
                            handlePasswordChange("current", e.target.value)
                          }
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-500"
                        >
                          {showPassword ? <EyeOff /> : <Eye />}
                        </button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="new-password">รหัสผ่านใหม่</Label>
                      <Input
                        id="new-password"
                        type="password"
                        value={passwordValues.new}
                        onChange={(e) =>
                          handlePasswordChange("new", e.target.value)
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirm-password">
                        ยืนยันรหัสผ่านใหม่
                      </Label>
                      <Input
                        id="confirm-password"
                        type="password"
                        value={passwordValues.confirm}
                        onChange={(e) =>
                          handlePasswordChange("confirm", e.target.value)
                        }
                      />
                    </div>
                    {passwordError && (
                      <p className="text-sm text-red-500">{passwordError}</p>
                    )}
                  </div>
                  <div className="mt-6 flex justify-end">
                    <Button
                      onClick={handleChangePassword}
                      disabled={passwordLoading}
                    >
                      {passwordLoading ? "กำลังเปลี่ยน..." : "เปลี่ยนรหัสผ่าน"}
                    </Button>
                  </div>
                </div>

                <Separator />

                {/* 2FA */}
                <div>
                  <h3 className="text-lg font-medium">
                    การยืนยันตัวตนสองขั้นตอน (2FA)
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                    เพิ่มความปลอดภัยให้กับบัญชีของคุณ
                  </p>
                  <div className="flex items-center justify-between p-4 border rounded-lg bg-slate-50 dark:bg-slate-700/50">
                    <div className="flex items-center gap-3">
                      <Shield className="text-green-600 dark:text-green-400" />
                      <div>
                        <p className="font-medium">เปิดใช้งาน 2FA</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          สถานะ: เปิดใช้งาน
                        </p>
                      </div>
                    </div>
                    <Button variant="outline">จัดการ</Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </>
        );
      case "notifications":
        return (
          <>
            <CardHeader>
              <CardTitle>การแจ้งเตือน</CardTitle>
              <CardDescription>
                เลือกประเภทการแจ้งเตือนที่คุณต้องการรับ
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50">
                  <div>
                    <Label
                      htmlFor="email-notifications"
                      className="font-medium"
                    >
                      การแจ้งเตือนทางอีเมล
                    </Label>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      รับข่าวสาร, โปรโมชั่น และอัปเดตต่างๆ ทางอีเมล
                    </p>
                  </div>
                  <Switch
                    id="email-notifications"
                    checked={notifications.email}
                    onCheckedChange={(val) =>
                      handleNotificationChange("email", val)
                    }
                  />
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50">
                  <div>
                    <Label htmlFor="sms-notifications" className="font-medium">
                      การแจ้งเตือนทาง SMS
                    </Label>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      รับการแจ้งเตือนที่สำคัญทาง SMS
                    </p>
                  </div>
                  <Switch
                    id="sms-notifications"
                    checked={notifications.sms}
                    onCheckedChange={(val) =>
                      handleNotificationChange("sms", val)
                    }
                  />
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50">
                  <div>
                    <Label htmlFor="push-notifications" className="font-medium">
                      Push Notifications
                    </Label>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      รับการแจ้งเตือนบนอุปกรณ์ของคุณโดยตรง
                    </p>
                  </div>
                  <Switch
                    id="push-notifications"
                    checked={notifications.push}
                    onCheckedChange={(val) =>
                      handleNotificationChange("push", val)
                    }
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50">
                  <div>
                    <Label
                      htmlFor="lottery-notifications"
                      className="font-medium"
                    >
                      การแจ้งเตือนผลหวย
                    </Label>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      รับการแจ้งเตือนเมื่อผลหวยที่คุณเล่นออกรางวัล
                    </p>
                  </div>
                  <Switch
                    id="lottery-notifications"
                    checked={notifications.lottery}
                    onCheckedChange={(val) =>
                      handleNotificationChange("lottery", val)
                    }
                  />
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50">
                  <div>
                    <Label
                      htmlFor="promotion-notifications"
                      className="font-medium"
                    >
                      การแจ้งเตือนโปรโมชั่น
                    </Label>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      รับการแจ้งเตือนเกี่ยวกับโปรโมชั่นและโบนัสพิเศษ
                    </p>
                  </div>
                  <Switch
                    id="promotion-notifications"
                    checked={notifications.promotion}
                    onCheckedChange={(val) =>
                      handleNotificationChange("promotion", val)
                    }
                  />
                </div>
              </div>
            </CardContent>
          </>
        );
      default:
        return null;
    }
  };

  const handleSaveSettings = () => {
    toast({
      title: "บันทึกการตั้งค่าสำเร็จ",
      description: "การตั้งค่าการแจ้งเตือนของคุณถูกบันทึกแล้ว",
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="container mx-auto p-4 sm:p-6 lg:p-8">
        {/* Profile Header */}
        <header className="mb-8 bg-white dark:bg-slate-800 rounded-2xl shadow-sm p-6 border border-slate-200 dark:border-slate-700">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative">
              <Avatar className="w-24 h-24 text-4xl border-4 border-white dark:border-slate-700 shadow-md">
                <AvatarImage src={profileImage} alt="User Profile" />
                <AvatarFallback>
                  {userInfo.phone.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    className="absolute bottom-0 right-0 rounded-full h-8 w-8 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700"
                  >
                    <Camera className="h-4 w-4" />
                    <span className="sr-only">เปลี่ยนรูปโปรไฟล์</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={triggerImageUpload}>
                    อัปโหลดรูปภาพ
                  </DropdownMenuItem>
                  {profileImage.includes("placeholder") ? null : (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                          ลบรูปภาพ
                        </DropdownMenuItem>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            ยืนยันการลบรูปโปรไฟล์
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            คุณแน่ใจหรือไม่ว่าต้องการลบรูปโปรไฟล์ปัจจุบัน?
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
                          <AlertDialogAction onClick={removeProfileImage}>
                            ยืนยัน
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                className="hidden"
                accept="image/*"
              />
            </div>
            <div className="text-center sm:text-left">
              <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">
                {currentUser?.name || currentUser?.username || "ผู้ใช้งาน"}
              </h1>
              <p className="text-slate-500 dark:text-slate-400 mt-1">
                เบอร์โทร: {userInfo.phone}
              </p>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Desktop Navigation */}
          <nav className="hidden lg:flex flex-col space-y-2">
            {navItems.map((item) => (
              <Button
                key={item.value}
                variant="ghost"
                className={`justify-start gap-3 px-4 py-3 h-auto text-base ${
                  activeSection === item.value
                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                    : "hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
                onClick={() => setActiveSection(item.value)}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Button>
            ))}
          </nav>

          {/* Mobile Navigation */}
          <div className="lg:hidden">
            <div className="w-full overflow-x-auto pb-2 -mb-2">
              <div className="flex space-x-2">
                {navItems.map((item) => (
                  <Button
                    key={item.value}
                    variant={
                      activeSection === item.value ? "default" : "outline"
                    }
                    className="flex-shrink-0 gap-2 px-4 py-2 h-auto"
                    onClick={() => setActiveSection(item.value)}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="lg:col-span-3">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
              {renderContent()}
            </div>
          </div>
        </div>
      </div>

      {/* Image Preview Dialog */}
      <Dialog open={showImagePreview} onOpenChange={setShowImagePreview}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ดูตัวอย่างรูปโปรไฟล์</DialogTitle>
            <DialogDescription>
              คุณต้องการใช้รูปภาพนี้เป็นรูปโปรไฟล์ใหม่หรือไม่?
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 flex justify-center">
            <img
              src={previewImage}
              alt="Profile Preview"
              className="max-h-80 rounded-lg object-contain"
            />
          </div>
          {imageLoading && (
            <div className="mt-4">
              <Progress value={uploadProgress} className="w-full" />
              <p className="text-center text-sm text-slate-500 mt-2">
                กำลังอัปโหลด... {uploadProgress}%
              </p>
            </div>
          )}
          <DialogFooter className="mt-4">
            <Button
              variant="ghost"
              onClick={cancelImageUpload}
              disabled={imageLoading}
            >
              ยกเลิก
            </Button>
            <Button onClick={confirmImageUpload} disabled={imageLoading}>
              {imageLoading ? "กำลังอัปโหลด..." : "ยืนยัน"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

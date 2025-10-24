"use client"

import { useState } from "react"
import { useNotifications, type Notification } from "@/hooks/use-notifications"
import { Bell, Check, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Link from "next/link"

// ฟังก์ชันแทนการใช้ date-fns
const formatTime = (date: Date) => {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)

  if (diffDay > 0) {
    return `${diffDay} วันที่แล้ว`
  } else if (diffHour > 0) {
    return `${diffHour} ชั่วโมงที่แล้ว`
  } else if (diffMin > 0) {
    return `${diffMin} นาทีที่แล้ว`
  } else {
    return 'เมื่อสักครู่'
  }
}

export default function NotificationsPage() {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications()
  const [activeTab, setActiveTab] = useState<string>("all")

  const getTypeColor = (type: Notification["type"]) => {
    switch (type) {
      case "lottery":
        return "bg-green-100 text-green-700"
      case "payment":
        return "bg-blue-100 text-blue-700"
      case "promotion":
        return "bg-red-100 text-red-700"
      case "system":
        return "bg-gray-100 text-gray-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  const getTypeLabel = (type: Notification["type"]) => {
    switch (type) {
      case "lottery":
        return "ผลหวย"
      case "payment":
        return "การเงิน"
      case "promotion":
        return "โปรโมชั่น"
      case "system":
        return "ระบบ"
      default:
        return "ระบบ"
    }
  }

  const getFilteredNotifications = () => {
    if (activeTab === "all") return notifications
    return notifications.filter(notification => notification.type === activeTab)
  }

  const notificationsToShow = getFilteredNotifications()

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex flex-col space-y-4">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <Bell className="h-6 w-6 text-blue-500" />
            <h1 className="text-2xl font-bold text-gray-900">การแจ้งเตือน</h1>
            {unreadCount > 0 && (
              <Badge variant="destructive" className="rounded-full">
                {unreadCount} รายการใหม่
              </Badge>
            )}
          </div>
          <Button variant="outline" size="sm" onClick={markAllAsRead} disabled={unreadCount === 0}>
            <Check className="h-4 w-4 mr-2" />
            อ่านทั้งหมดแล้ว
          </Button>
        </div>

        <Tabs defaultValue="all" className="w-full" onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-5 mb-6">
            <TabsTrigger value="all">ทั้งหมด</TabsTrigger>
            <TabsTrigger value="lottery">ผลหวย</TabsTrigger>
            <TabsTrigger value="payment">การเงิน</TabsTrigger>
            <TabsTrigger value="promotion">โปรโมชั่น</TabsTrigger>
            <TabsTrigger value="system">ระบบ</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-0">
            {notificationsToShow.length === 0 ? (
              <Card>
                <CardContent className="pt-6 flex flex-col items-center justify-center h-64">
                  <Bell className="h-12 w-12 text-gray-300 mb-4" />
                  <p className="text-gray-500 text-center">ไม่มีการแจ้งเตือนในหมวดหมู่นี้</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {notificationsToShow.map((notification) => (
                  <Link 
                    href={notification.link || "#"} 
                    key={notification.id}
                    onClick={() => !notification.isRead && markAsRead(notification.id)}
                    className="block"
                  >
                    <Card className={`overflow-hidden transition-all duration-200 hover:shadow-md ${!notification.isRead ? 'bg-blue-50 border-blue-200' : ''}`}>
                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center space-x-2">
                            <Badge className={`${getTypeColor(notification.type)}`}>
                              {getTypeLabel(notification.type)}
                            </Badge>
                            <CardTitle className="text-base font-medium">{notification.title}</CardTitle>
                          </div>
                          <CardDescription className="text-xs">
                            {formatTime(notification.createdAt)}
                          </CardDescription>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-gray-600">{notification.message}</p>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
} 
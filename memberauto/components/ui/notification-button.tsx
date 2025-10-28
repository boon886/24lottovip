"use client"

import React from "react"
import Link from "next/link"
import { Bell } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useNotifications } from "@/hooks/use-notifications"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
// import { formatDistanceToNow } from "date-fns"// import { th } from "date-fns/locale"// ฟังก์ชันแทนการใช้ date-fns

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

export default function NotificationButton({ mobileView = false }: { mobileView?: boolean }) {
  const { notifications, unreadCount, markAsRead } = useNotifications()
  
  // แสดงเฉพาะการแจ้งเตือนล่าสุด 5 รายการ
  const recentNotifications = notifications.slice(0, 5)
  
  const getBackgroundClass = (isRead: boolean) => {
    return isRead ? "" : "bg-blue-50"
  }
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon" 
          className="relative hover:bg-blue-50 transition-colors duration-200"
        >
          <Bell className="h-5 w-5 text-blue-500" />
          {unreadCount > 0 && (
            <Badge
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-red-500 text-white"
              variant="default"
              suppressHydrationWarning={true}
            >
              {unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent 
        className="w-80 border-blue-200 animate-in fade-in-80 slide-in-from-top-5"
        align={mobileView ? "center" : "end"}
      >
        <DropdownMenuLabel className="font-normal">
          <div className="flex justify-between items-center" suppressHydrationWarning={true}>
            <span className="text-sm font-semibold">การแจ้งเตือน</span>
            {unreadCount > 0 && (
              <Badge variant="destructive" className="rounded-full text-xs" suppressHydrationWarning={true}>
                {unreadCount} รายการใหม่
              </Badge>
            )}
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-blue-100" />
        
        <div className="max-h-[300px] overflow-y-auto" suppressHydrationWarning={true}>
          {recentNotifications.length === 0 ? (
            <div className="py-4 px-2 text-center text-sm text-gray-500" suppressHydrationWarning={true}>
              ไม่มีการแจ้งเตือนในขณะนี้
            </div>
          ) : (
            <DropdownMenuGroup>
              {recentNotifications.map((notification) => (
                <DropdownMenuItem 
                  key={notification.id}
                  className={`${getBackgroundClass(notification.isRead)} cursor-pointer`}
                  asChild
                >
                  <Link
                    href={notification.link || "/notifications"}
                    onClick={() => !notification.isRead && markAsRead(notification.id)}
                    className="w-full"
                  >
                    <div className="flex flex-col space-y-1 w-full" suppressHydrationWarning={true}>
                      <div className="flex justify-between items-center w-full" suppressHydrationWarning={true}>
                        <span className="font-medium text-sm">{notification.title}</span>
                        <span className="text-xs text-gray-500">
                          {formatTime(notification.createdAt)}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 line-clamp-2">{notification.message}</p>
                    </div>
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          )}
        </div>
        
        <DropdownMenuSeparator className="bg-blue-100" />
        <DropdownMenuItem className="cursor-pointer justify-center text-blue-600 hover:bg-blue-50 hover:text-blue-700" asChild>
          <Link href="/notifications" className="w-full text-center">
            ดูการแจ้งเตือนทั้งหมด
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
} 
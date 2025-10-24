"use client"

import { useState, useEffect, createContext, useContext } from "react"

// ประเภทของการแจ้งเตือน
export type NotificationType = "system" | "lottery" | "payment" | "promotion"

// โครงสร้างของข้อมูลการแจ้งเตือน
export interface Notification {
  id: string
  title: string
  message: string
  type: NotificationType
  isRead: boolean
  createdAt: Date
  link?: string
}

// สร้างข้อมูลจำลองสำหรับการแจ้งเตือน
const mockNotifications: Notification[] = [
  {
    id: "1",
    title: "มีผลออกรางวัลแล้ว",
    message: "หวยรัฐบาลไทยงวดวันที่ 16 สิงหาคม 2567 ออกผลรางวัลแล้ว",
    type: "lottery",
    isRead: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 30), // 30 นาทีที่แล้ว
    link: "/lottery-results",
  },
  {
    id: "2",
    title: "ยอดเงินเข้าบัญชี",
    message: "การฝากเงินของคุณจำนวน 500 บาทเสร็จสมบูรณ์แล้ว",
    type: "payment",
    isRead: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 ชั่วโมงที่แล้ว
    link: "/financial-summary",
  },
  {
    id: "3",
    title: "โปรโมชั่นใหม่",
    message: "แทงหวยรัฐบาลไทยวันนี้ รับโบนัส 10% ทันที",
    type: "promotion",
    isRead: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 วันที่แล้ว
    link: "/",
  },
]

interface NotificationContextType {
  notifications: Notification[]
  unreadCount: number
  markAsRead: (id: string) => void
  markAllAsRead: () => void
  addNotification: (notification: Omit<Notification, "id" | "createdAt" | "isRead">) => void
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined)

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  // เริ่มต้นด้วย array ว่างเพื่อป้องกัน hydration mismatch
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isClient, setIsClient] = useState(false)
  
  // ใช้ useEffect เพื่อโหลดข้อมูลหลังจาก client-side render
  useEffect(() => {
    setNotifications(mockNotifications);
    setIsClient(true);
  }, []);
  
  // จำนวนการแจ้งเตือนที่ยังไม่ได้อ่าน - ใช้ค่า 0 ก่อนหากยังไม่ได้ render client-side
  const unreadCount = isClient ? notifications.filter(notification => !notification.isRead).length : 0;
  
  // ทำเครื่องหมายว่าอ่านแล้ว
  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === id ? { ...notification, isRead: true } : notification
      )
    )
  }
  
  // ทำเครื่องหมายว่าอ่านทั้งหมดแล้ว
  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, isRead: true }))
    )
  }
  
  // เพิ่มการแจ้งเตือนใหม่
  const addNotification = (notification: Omit<Notification, "id" | "createdAt" | "isRead">) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      createdAt: new Date(),
      isRead: false
    }
    
    setNotifications(prev => [newNotification, ...prev])
  }
  
  return (
    <NotificationContext.Provider 
      value={{ 
        notifications, 
        unreadCount, 
        markAsRead, 
        markAllAsRead,
        addNotification
      }}
    >
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const context = useContext(NotificationContext)
  
  if (context === undefined) {
    throw new Error("useNotifications must be used within a NotificationsProvider")
  }
  
  return context
} 
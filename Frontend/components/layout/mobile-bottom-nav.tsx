"use client"

import React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  Home,
  Ticket,
  BarChart3,
  CircleDollarSign,
  Settings,
} from "lucide-react"
import { useMobile } from "@/hooks/use-mobile"
import { motion } from "framer-motion"

interface NavItem {
  title: string
  href: string
  icon: React.ComponentType<{ size?: number; className?: string }>
  badge?: string
}

const navItems: NavItem[] = [
  {
    title: "หน้าหลัก",
    href: "/",
    icon: Home,
  },
  {
    title: "โพยหวย",
    href: "/lottery-tickets",
    icon: Ticket,
    badge: "ใหม่",
  },
  {
    title: "ผลหวย",
    href: "/lottery-results",
    icon: BarChart3,
  },
  {
    title: "การเงิน",
    href: "/financial-summary",
    icon: CircleDollarSign,
  },
  {
    title: "โปรไฟล์",
    href: "/profile",
    icon: Settings,
  },
]

export default function MobileBottomNav() {
  const pathname = usePathname()
  const isMobile = useMobile()

  const isActive = (path: string) => {
    if (path === "/" && pathname === "/") return true
    if (path !== "/" && pathname && pathname.startsWith(path)) return true
    return false
  }

  if (!isMobile) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm supports-[backdrop-filter]:bg-background/60 border-t md:hidden">
      <nav className="h-16 flex items-center justify-around">
        {navItems.map(item => {
          const active = isActive(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex flex-col items-center justify-center w-full h-full text-sm font-medium transition-colors",
                active ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <div className="relative p-2">
                {active && (
                  <motion.div
                    layoutId="active-nav-item-bg"
                    className="absolute inset-0 bg-primary/10 rounded-full"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <item.icon
                  size={22}
                  className={cn(
                    "z-10 relative transition-transform",
                    active ? "scale-110" : ""
                  )}
                />
                {item.badge && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px]">{item.title}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}

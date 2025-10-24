import { cn } from "@/lib/utils"
import type React from "react"

interface ContrastTextProps {
  children: React.ReactNode
  className?: string
  backgroundColor?: string
  shadow?: "none" | "sm" | "md" | "lg"
  color?: string
}

/**
 * คอมโพเนนต์สำหรับแสดงข้อความที่มีความคมชัดสูง
 * ช่วยให้ข้อความอ่านง่ายบนพื้นหลังทุกประเภท
 */
export const ContrastText = ({
  children,
  className,
  backgroundColor = "dark",
  shadow = "md",
  color = "white",
}: ContrastTextProps) => {
  // กำหนด shadow ตามระดับที่กำหนด
  const shadowStyles = {
    none: "",
    sm: "drop-shadow-[0_1px_1px_rgba(0,0,0,0.5)]",
    md: "drop-shadow-[0_1px_2px_rgba(0,0,0,0.7)]",
    lg: "drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]",
  }

  // กำหนดสีตาม background
  const textColors = {
    white: "text-white",
    dark: "text-gray-800",
    blue: "text-blue-600",
    yellow: "text-yellow-500",
    green: "text-green-600",
    red: "text-red-600",
    purple: "text-purple-600",
  }

  // เลือกสีและ shadow ที่เหมาะสมตามพื้นหลัง
  const getContrastStyles = () => {
    if (backgroundColor === "dark") {
      return `${textColors[color as keyof typeof textColors]} ${shadowStyles[shadow]}`
    } else if (backgroundColor === "light") {
      return `${textColors[color as keyof typeof textColors]} ${shadow !== "none" ? "drop-shadow-[0_1px_0px_rgba(255,255,255,0.7)]" : ""}`
    } else {
      return `${textColors[color as keyof typeof textColors]} ${shadowStyles[shadow]}`
    }
  }

  return <span className={cn(getContrastStyles(), className)}>{children}</span>
}

export const ContrastTitle = ({ children, className, ...props }: ContrastTextProps) => {
  return (
    <ContrastText className={cn("text-lg font-bold", className)} {...props}>
      {children}
    </ContrastText>
  )
}

export const ContrastSubtitle = ({ children, className, ...props }: ContrastTextProps) => {
  return (
    <ContrastText className={cn("text-sm", className)} {...props}>
      {children}
    </ContrastText>
  )
}

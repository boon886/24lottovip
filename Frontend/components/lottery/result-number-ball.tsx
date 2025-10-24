"use client"

import { cn } from "@/lib/utils"

export const ResultNumberBall = ({ digit, type, size = 'default' }: { digit: string; type: 'top3' | 'bottom2', size?: 'default' | 'large' }) => {
  const sizeClasses = {
    default: "w-8 h-9 text-lg",
    large: "w-12 h-14 text-2xl"
  }

  const baseClasses = `flex items-center justify-center rounded-md font-bold shadow-sm border`
  const typeClasses = type === 'top3'
    ? 'bg-white text-blue-600 border-blue-200'
    : 'bg-white text-red-600 border-red-200'
  
  return (
    <div className={cn(baseClasses, typeClasses, sizeClasses[size])}>
      <span>{digit}</span>
    </div>
  )
} 
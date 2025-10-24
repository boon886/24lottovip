"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ChevronLeft } from "lucide-react"

interface BackButtonProps {
  label?: string
  className?: string
}

export function BackButton({ label = "ย้อนกลับ", className }: BackButtonProps) {
  const router = useRouter()

  return (
    <Button
      variant="ghost"
      size="sm"
      className={`text-gray-600 hover:text-blue-600 hover:bg-blue-50 ${className}`}
      onClick={() => router.back()}
    >
      <ChevronLeft className="h-4 w-4 mr-1" />
      {label}
    </Button>
  )
}

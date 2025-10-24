"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"

interface BackToHomeButtonProps {
  className?: string
  variant?: "default" | "outline" | "secondary" | "ghost" | "link" | "destructive"
  size?: "default" | "sm" | "lg" | "icon"
  useLink?: boolean
}

export function BackToHomeButton({
  className,
  variant = "outline",
  size = "default",
  useLink = true,
}: BackToHomeButtonProps) {
  const router = useRouter()

  // ถ้าใช้ Link component
  if (useLink) {
    return (
      <Link href="/" passHref>
        <Button variant={variant} size={size} className={`border-blue-200 text-blue-600 hover:bg-blue-50 ${className}`}>
          กลับหน้าหลัก
        </Button>
      </Link>
    )
  }

  // ถ้าใช้ router.push
  return (
    <Button
      variant={variant}
      size={size}
      className={`border-blue-200 text-blue-600 hover:bg-blue-50 ${className}`}
      onClick={() => router.push("/")}
    >
      กลับหน้าหลัก
    </Button>
  )
}

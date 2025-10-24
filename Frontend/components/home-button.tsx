"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Home } from "lucide-react"

export function HomeButton() {
  return (
    <Link href="/" className="w-full sm:w-auto">
      <Button className="w-full border-blue-200 text-blue-600 hover:bg-blue-50 bg-white" variant="outline">
        <Home className="mr-2 h-4 w-4" />
        กลับหน้าหลัก
      </Button>
    </Link>
  )
}

"use client"

import { useState } from "react"
import SearchInput from "./search-input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function SearchDemo() {
  const [activeVariant, setActiveVariant] = useState<"default" | "rounded" | "animated" | "gradient">("default")

  return (
    <div className="w-full max-w-3xl mx-auto p-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-center text-2xl bg-gradient-to-r from-red-500 to-yellow-500 text-transparent bg-clip-text">
            รูปแบบช่องค้นหาใหม่
          </CardTitle>
          <CardDescription className="text-center">เลือกรูปแบบช่องค้นหาที่คุณชอบ</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="default" className="w-full" onValueChange={(value) => setActiveVariant(value as any)}>
            <TabsList className="grid grid-cols-4 mb-8">
              <TabsTrigger value="default">มาตรฐาน</TabsTrigger>
              <TabsTrigger value="rounded">วงกลม</TabsTrigger>
              <TabsTrigger value="animated">แอนิเมชั่น</TabsTrigger>
              <TabsTrigger value="gradient">ไล่สี</TabsTrigger>
            </TabsList>

            <div className="p-4 border rounded-lg bg-white">
              <SearchInput
                variant={activeVariant}
                placeholder={
                  activeVariant === "default"
                    ? "ค้นหาหวยที่คุณสนใจ..."
                    : activeVariant === "rounded"
                      ? "พิมพ์ชื่อหวยที่ต้องการ..."
                      : activeVariant === "animated"
                        ? "ค้นหาหวยทั้งไทยและต่างประเทศ..."
                        : "ค้นหาหวยเพื่อเสี่ยงโชค..."
                }
                showTrending={true}
                autoFocus={true}
              />
            </div>

            <div className="mt-6 text-sm text-gray-500">
              <h3 className="font-medium text-gray-700 mb-2">คุณสมบัติของช่องค้นหาใหม่:</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>แสดงคำค้นหายอดนิยมเมื่อคลิกที่ช่องค้นหา</li>
                <li>แสดงประวัติการค้นหาล่าสุดของคุณ</li>
                <li>แสดงผลการค้นหาทันทีขณะพิมพ์</li>
                <li>มีเอฟเฟกต์แอนิเมชั่นที่สวยงาม</li>
                <li>รองรับการค้นหาทั้งชื่อหวยและประเภทหวย</li>
              </ul>
            </div>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}

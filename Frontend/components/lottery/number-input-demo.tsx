"use client"

import { useState } from "react"
import { NumberInput } from "@/components/lottery/number-input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Info, AlertCircle, CheckCircle, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"

interface BetItem {
  number: string
  betType: string
  betTypeLabel: string
  amount: number
  payout: number
}

export function NumberInputDemo() {
  const [selectedTab, setSelectedTab] = useState("3-digit")
  const [betType, setBetType] = useState("3-digit-top")
  const [betItems, setBetItems] = useState<BetItem[]>([])

  // ข้อมูลประเภทการแทง
  const betTypes = {
    "3-digit-top": { label: "3 ตัวบน", payout: 900, digits: 3 },
    "3-digit-tod": { label: "3 ตัวโต๊ด", payout: 150, digits: 3 },
    "2-digit-top": { label: "2 ตัวบน", payout: 90, digits: 2 },
    "2-digit-under": { label: "2 ตัวล่าง", payout: 90, digits: 2 },
    "run-top": { label: "วิ่งบน", payout: 3.2, digits: 1 },
    "run-under": { label: "วิ่งล่าง", payout: 4.2, digits: 1 },
  }

  // ฟังก์ชันเพิ่มรายการแทง
  const handleNumberSubmit = (number: string, betType: string) => {
    const newBet: BetItem = {
      number,
      betType,
      betTypeLabel: betTypes[betType as keyof typeof betTypes].label,
      amount: 10, // จำนวนเงินเริ่มต้น
      payout: betTypes[betType as keyof typeof betTypes].payout,
    }
    setBetItems([...betItems, newBet])
  }

  // ฟังก์ชันลบรายการแทง
  const removeBetItem = (index: number) => {
    const newBetItems = [...betItems]
    newBetItems.splice(index, 1)
    setBetItems(newBetItems)
  }

  // ฟังก์ชันเปลี่ยนประเภทการแทง
  const handleTabChange = (value: string) => {
    setSelectedTab(value)
    if (value === "3-digit") {
      setBetType("3-digit-top")
    } else if (value === "2-digit") {
      setBetType("2-digit-top")
    } else if (value === "run") {
      setBetType("run-top")
    }
  }

  // คำนวณยอดเงินทั้งหมด
  const totalAmount = betItems.reduce((sum, item) => sum + item.amount, 0)

  return (
    <div className="grid gap-6 md:grid-cols-12">
      <Card className="md:col-span-8 border-2 border-blue-500/20 overflow-hidden shadow-md bg-white">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-4 flex justify-between items-center">
          <div className="flex items-center">
            <h2 className="text-xl font-bold text-white">ป้อนตัวเลขหวย</h2>
          </div>
          <div className="flex items-center bg-white/20 rounded-md px-3 py-1 text-white">
            <span>ตัวอย่างการใช้งาน</span>
          </div>
        </div>

        <div className="grid md:grid-cols-12 divide-y md:divide-y-0 md:divide-x">
          <div className="md:col-span-7 p-4">
            <div className="mb-4">
              <h3 className="text-lg font-semibold mb-2 flex items-center">รายการแทง</h3>
              <div className="grid grid-cols-3 gap-2 mb-4">
                <div className="text-center p-2 bg-blue-50 rounded-md border border-blue-100 shadow-sm">
                  <div className="text-sm font-medium text-muted-foreground">3 ตัว</div>
                  <div className="font-bold text-blue-600">
                    {betItems.filter((item) => item.betType.includes("3-digit")).length} รายการ
                  </div>
                </div>
                <div className="text-center p-2 bg-blue-50 rounded-md border border-blue-100 shadow-sm">
                  <div className="text-sm font-medium text-muted-foreground">2 ตัว</div>
                  <div className="font-bold text-blue-600">
                    {betItems.filter((item) => item.betType.includes("2-digit")).length} รายการ
                  </div>
                </div>
                <div className="text-center p-2 bg-blue-50 rounded-md border border-blue-100 shadow-sm">
                  <div className="text-sm font-medium text-muted-foreground">วิ่ง</div>
                  <div className="font-bold text-blue-600">
                    {betItems.filter((item) => item.betType.includes("run")).length} รายการ
                  </div>
                </div>
              </div>
            </div>

            <div className="border rounded-md overflow-hidden border-blue-200 shadow-sm">
              <div className="grid grid-cols-3 bg-gradient-to-r from-blue-50 to-blue-100 p-3 border-b border-blue-200">
                <div className="font-medium">ประเภท</div>
                <div className="font-medium">เลข</div>
                <div className="font-medium text-right">ราคา</div>
              </div>
              <div className="max-h-[400px] overflow-y-auto">
                {betItems.length > 0 ? (
                  <div className="divide-y divide-blue-200">
                    {betItems.map((item, index) => (
                      <div key={index} className="grid grid-cols-3 p-3 items-center">
                        <div className="text-sm">{item.betTypeLabel}</div>
                        <div className="font-medium">{item.number}</div>
                        <div className="flex items-center justify-end">
                          <span className="font-medium mr-2">฿{item.amount}</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-100"
                            onClick={() => removeBetItem(index)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center text-muted-foreground">
                    <AlertCircle className="h-12 w-12 mx-auto mb-4 text-blue-500/50" />
                    <h3 className="text-lg font-medium mb-2">ยังไม่มีรายการแทง</h3>
                    <p className="text-sm">กรุณาเพิ่มตัวเลขที่ต้องการแทง</p>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 flex justify-between items-center p-3 bg-gradient-to-r from-blue-50 to-blue-100 rounded-md border border-blue-200 shadow-sm">
              <span className="font-medium">ยอดรวมทั้งหมด</span>
              <span className="text-xl font-bold text-blue-600">฿{totalAmount.toLocaleString()}</span>
            </div>
          </div>

          <div className="md:col-span-5 p-4">
            <div className="mb-4">
              <h3 className="text-lg font-semibold mb-2 flex items-center">เลือกประเภทการแทง</h3>
              <Tabs defaultValue="3-digit" className="w-full" value={selectedTab} onValueChange={handleTabChange}>
                <TabsList className="grid w-full grid-cols-3 h-auto p-1 bg-blue-50 border border-blue-200 rounded-md">
                  <TabsTrigger
                    value="3-digit"
                    className="py-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-blue-600 data-[state=active]:text-white"
                  >
                    3 ตัว
                  </TabsTrigger>
                  <TabsTrigger
                    value="2-digit"
                    className="py-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-blue-600 data-[state=active]:text-white"
                  >
                    2 ตัว
                  </TabsTrigger>
                  <TabsTrigger
                    value="run"
                    className="py-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-blue-600 data-[state=active]:text-white"
                  >
                    วิ่ง
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="3-digit" className="mt-4 space-y-4">
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant={betType === "3-digit-top" ? "default" : "outline"}
                      className={
                        betType === "3-digit-top"
                          ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 border-0 text-white"
                          : "border-blue-200 hover:bg-blue-50"
                      }
                      onClick={() => setBetType("3-digit-top")}
                    >
                      3 ตัวบน
                    </Button>
                    <Button
                      variant={betType === "3-digit-tod" ? "default" : "outline"}
                      className={
                        betType === "3-digit-tod"
                          ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 border-0 text-white"
                          : "border-blue-200 hover:bg-blue-50"
                      }
                      onClick={() => setBetType("3-digit-tod")}
                    >
                      3 ตัวโต๊ด
                    </Button>
                  </div>
                  <div className="text-sm text-muted-foreground flex items-center bg-blue-50 p-2 rounded-md border border-blue-100">
                    <Info className="h-4 w-4 mr-1 text-blue-500" />
                    {betType === "3-digit-top"
                      ? "3 ตัวบน: ตัวเลข 3 หลักตรงกับผลรางวัล"
                      : "3 ตัวโต๊ด: ตัวเลข 3 หลักตรงกับผลรางวัลโดยไม่เรียงลำดับ"}
                  </div>
                </TabsContent>

                <TabsContent value="2-digit" className="mt-4 space-y-4">
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant={betType === "2-digit-top" ? "default" : "outline"}
                      className={
                        betType === "2-digit-top"
                          ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 border-0 text-white"
                          : "border-blue-200 hover:bg-blue-50"
                      }
                      onClick={() => setBetType("2-digit-top")}
                    >
                      2 ตัวบน
                    </Button>
                    <Button
                      variant={betType === "2-digit-under" ? "default" : "outline"}
                      className={
                        betType === "2-digit-under"
                          ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 border-0 text-white"
                          : "border-blue-200 hover:bg-blue-50"
                      }
                      onClick={() => setBetType("2-digit-under")}
                    >
                      2 ตัวล่าง
                    </Button>
                  </div>
                  <div className="text-sm text-muted-foreground flex items-center bg-blue-50 p-2 rounded-md border border-blue-100">
                    <Info className="h-4 w-4 mr-1 text-blue-500" />
                    {betType === "2-digit-top"
                      ? "2 ตัวบน: ตัวเลข 2 หลักตรงกับผลรางวัลเลขท้าย 2 ตัว"
                      : "2 ตัวล่าง: ตัวเลข 2 หลักตรงกับผลรางวัลเลขท้าย 2 ตัว (รางวัลที่ 2)"}
                  </div>
                </TabsContent>

                <TabsContent value="run" className="mt-4 space-y-4">
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant={betType === "run-top" ? "default" : "outline"}
                      className={
                        betType === "run-top"
                          ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 border-0 text-white"
                          : "border-blue-200 hover:bg-blue-50"
                      }
                      onClick={() => setBetType("run-top")}
                    >
                      วิ่งบน
                    </Button>
                    <Button
                      variant={betType === "run-under" ? "default" : "outline"}
                      className={
                        betType === "run-under"
                          ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 border-0 text-white"
                          : "border-blue-200 hover:bg-blue-50"
                      }
                      onClick={() => setBetType("run-under")}
                    >
                      วิ่งล่าง
                    </Button>
                  </div>
                  <div className="text-sm text-muted-foreground flex items-center bg-blue-50 p-2 rounded-md border border-blue-100">
                    <Info className="h-4 w-4 mr-1 text-blue-500" />
                    {betType === "run-top"
                      ? "วิ่งบน: ตัวเลข 1 หลักมีอยู่ในผลรางวัลที่ 1"
                      : "วิ่งล่าง: ตัวเลข 1 หลักมีอยู่ในผลรางวัลเลขท้าย 2 ตัว"}
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            <NumberInput
              maxDigits={betTypes[betType as keyof typeof betTypes].digits}
              onNumberSubmit={handleNumberSubmit}
              betType={betType}
              betTypeLabel={betTypes[betType as keyof typeof betTypes].label}
              payout={betTypes[betType as keyof typeof betTypes].payout}
            />
          </div>
        </div>
      </Card>

      <Card className="md:col-span-4 border-2 border-blue-500/20 overflow-hidden shadow-md bg-white">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 border-b border-blue-200">
          <CardTitle className="flex items-center text-lg">
            <Info className="h-5 w-5 mr-2 text-blue-500" />
            คำแนะนำการใช้งาน
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="space-y-4">
            <div className="flex items-start space-x-2">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <h4 className="font-medium">ป้อนตัวเลขได้หลายวิธี</h4>
                <p className="text-sm text-muted-foreground">
                  สามารถป้อนตัวเลขได้ทั้งจากปุ่มกดและคีย์บอร์ด หรือกดปุ่ม "สุ่มเลข" เพื่อสุ่มตัวเลขอัตโนมัติ
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-2">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <h4 className="font-medium">ตรวจสอบความถูกต้องทันที</h4>
                <p className="text-sm text-muted-foreground">
                  ระบบจะตรวจสอบความถูกต้องของตัวเลขทันทีที่ป้อน และแสดงข้อความแจ้งเตือนหากไม่ถูกต้อง
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-2">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <h4 className="font-medium">ปรับจำนวนเงินได้ง่าย</h4>
                <p className="text-sm text-muted-foreground">
                  สามารถปรับจำนวนเงินได้ตามต้องการ โดยกดปุ่ม + หรือ - หรือเลือกจากปุ่มลัด
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-2">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <h4 className="font-medium">รองรับทุกอุปกรณ์</h4>
                <p className="text-sm text-muted-foreground">
                  ใช้งานได้ทั้งบนคอมพิวเตอร์และอุปกรณ์มือถือ โดยปรับการแสดงผลให้เหมาะสมกับขนาดหน้าจอ
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

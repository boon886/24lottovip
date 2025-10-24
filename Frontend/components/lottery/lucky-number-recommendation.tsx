"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, TrendingUp, Sparkles, CalendarPlus, Moon, Gift, Users, ArrowRight } from "lucide-react"
import { format } from "date-fns"
import { th } from "date-fns/locale"

// ข้อมูลจำลองสำหรับเลขเด็ดตามสถิติ
const statisticalNumbers = [
  { number: "123", type: "3 ตัวบน", frequency: 5, lastDrawn: "15/04/2023", payout: 900 },
  { number: "56", type: "2 ตัวบน", frequency: 8, lastDrawn: "01/05/2023", payout: 90 },
  { number: "789", type: "3 ตัวบน", frequency: 3, lastDrawn: "16/03/2023", payout: 900 },
  { number: "42", type: "2 ตัวล่าง", frequency: 7, lastDrawn: "16/04/2023", payout: 90 },
  { number: "999", type: "3 ตัวบน", frequency: 2, lastDrawn: "01/01/2023", payout: 900 },
  { number: "00", type: "2 ตัวล่าง", frequency: 6, lastDrawn: "16/02/2023", payout: 90 },
]

// ข้อมูลจำลองสำหรับเลขเด็ดตามความฝัน
const dreamNumbers = [
  { dream: "ฝันเห็นงู", numbers: ["01", "17", "35", "56"], description: "งูเป็นสัญลักษณ์ของความมั่งคั่งและการเปลี่ยนแปลง" },
  { dream: "ฝันเห็นช้าง", numbers: ["09", "29", "49", "99"], description: "ช้างเป็นสัญลักษณ์ของความแข็งแกร่งและความมั่นคง" },
  { dream: "ฝันเห็นแมว", numbers: ["05", "15", "25", "45"], description: "แมวเป็นสัญลักษณ์ของความเฉลียวฉลาดและโชคลาภ" },
  { dream: "ฝันเห็นปลา", numbers: ["04", "24", "44", "64"], description: "ปลาเป็นสัญลักษณ์ของความอุดมสมบูรณ์และความมั่งคั่ง" },
  { dream: "ฝันเห็นเงิน", numbers: ["28", "82", "65", "56"], description: "เงินเป็นสัญลักษณ์ของความมั่งคั่งและความสำเร็จ" },
  { dream: "ฝันเห็นน้ำ", numbers: ["02", "20", "42", "24"], description: "น้ำเป็นสัญลักษณ์ของการไหลเวียนและความอุดมสมบูรณ์" },
]

// ข้อมูลจำลองสำหรับเลขเด็ดตามวันเกิด
const getBirthdayNumbers = (date: Date) => {
  const day = date.getDate().toString().padStart(2, "0")
  const month = (date.getMonth() + 1).toString().padStart(2, "0")
  const year = date.getFullYear().toString().slice(-2)

  return {
    twoDigits: [day, month, year],
    threeDigits: [day + month.charAt(0), month + year.charAt(0), year + day.charAt(0)],
    combinations: [
      day.split("").reverse().join(""),
      month.split("").reverse().join(""),
      (Number.parseInt(day) + Number.parseInt(month)).toString().padStart(2, "0"),
    ],
  }
}

// ข้อมูลจำลองสำหรับเลขเด็ดยอดนิยม
const popularNumbers = [
  { number: "789", type: "3 ตัวบน", bets: 1245, trend: "เพิ่มขึ้น", payout: 900 },
  { number: "56", type: "2 ตัวบน", bets: 2356, trend: "เพิ่มขึ้น", payout: 90 },
  { number: "123", type: "3 ตัวบน", bets: 987, trend: "คงที่", payout: 900 },
  { number: "99", type: "2 ตัวล่าง", bets: 1876, trend: "เพิ่มขึ้น", payout: 90 },
  { number: "555", type: "3 ตัวบน", bets: 765, trend: "ลดลง", payout: 900 },
  { number: "42", type: "2 ตัวล่าง", bets: 1543, trend: "เพิ่มขึ้น", payout: 90 },
]

// ข้อมูลจำลองสำหรับเลขเด็ดตามเหตุการณ์
const eventNumbers = [
  {
    event: "วันสงกรานต์",
    date: "13/04/2023",
    numbers: ["13", "04", "23", "913"],
    description: "วันขึ้นปีใหม่ไทย เป็นช่วงเวลาแห่งการเริ่มต้นใหม่",
  },
  {
    event: "วันลอยกระทง",
    date: "27/11/2023",
    numbers: ["27", "11", "23", "271"],
    description: "วันแห่งการขอขมาพระแม่คงคาและลอยความทุกข์",
  },
  {
    event: "วันปีใหม่",
    date: "01/01/2024",
    numbers: ["01", "01", "24", "101"],
    description: "วันเริ่มต้นศักราชใหม่ เป็นช่วงเวลาแห่งความหวัง",
  },
  {
    event: "วันตรุษจีน",
    date: "10/02/2024",
    numbers: ["10", "02", "24", "102"],
    description: "วันขึ้นปีใหม่จีน เป็นช่วงเวลาแห่งความเฉลิมฉลอง",
  },
]

export function LuckyNumberRecommendation() {
  const [selectedTab, setSelectedTab] = useState("statistical")
  const [date, setDate] = useState<Date | undefined>(new Date())
  const [selectedDream, setSelectedDream] = useState<string>("")

  // คำนวณเลขจากวันเกิด
  const birthdayNumbers = date ? getBirthdayNumbers(date) : null

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-yellow-500" />
          ระบบแนะนำเลขเด็ด
        </CardTitle>
        <CardDescription>ค้นหาเลขเด็ดจากสถิติ วันเกิด ความฝัน และเหตุการณ์สำคัญ</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
          <TabsList className="grid grid-cols-2 md:grid-cols-5 mb-4">
            <TabsTrigger value="statistical" className="flex items-center gap-1">
              <TrendingUp className="h-4 w-4" />
              <span className="hidden md:inline">สถิติ</span>
            </TabsTrigger>
            <TabsTrigger value="birthday" className="flex items-center gap-1">
              <CalendarPlus className="h-4 w-4" />
              <span className="hidden md:inline">วันเกิด</span>
            </TabsTrigger>
            <TabsTrigger value="dream" className="flex items-center gap-1">
              <Moon className="h-4 w-4" />
              <span className="hidden md:inline">ความฝัน</span>
            </TabsTrigger>
            <TabsTrigger value="event" className="flex items-center gap-1">
              <Gift className="h-4 w-4" />
              <span className="hidden md:inline">เหตุการณ์</span>
            </TabsTrigger>
            <TabsTrigger value="popular" className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              <span className="hidden md:inline">ยอดนิยม</span>
            </TabsTrigger>
          </TabsList>

          {/* แท็บสถิติ */}
          <TabsContent value="statistical" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {statisticalNumbers.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                >
                  <Card className="overflow-hidden border hover:border-yellow-300 hover:shadow-md transition-all duration-300">
                    <div className="h-1 bg-gradient-to-r from-yellow-400 to-amber-500"></div>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-3xl font-bold">{item.number}</h3>
                        <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">{item.type}</Badge>
                      </div>

                      <div className="space-y-2 text-sm text-gray-500 mb-3">
                        <div className="flex justify-between">
                          <span>ความถี่:</span>
                          <span className="font-medium">{item.frequency} ครั้ง</span>
                        </div>
                        <div className="flex justify-between">
                          <span>ออกล่าสุด:</span>
                          <span className="font-medium">{item.lastDrawn}</span>
                        </div>
                        <div className="flex justify-between text-green-600">
                          <span>อัตราจ่าย:</span>
                          <span className="font-medium">x{item.payout}</span>
                        </div>
                      </div>

                      <Button variant="outline" className="w-full border-dashed">
                        แทงเลขนี้
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
              <h3 className="font-medium text-amber-800 mb-2 flex items-center">
                <TrendingUp className="h-4 w-4 mr-2" />
                เกี่ยวกับสถิติ
              </h3>
              <p className="text-sm text-amber-700">
                เลขเด็ดจากสถิติคำนวณจากความถี่ในการออกรางวัลย้อนหลัง 5 ปี โดยวิเคราะห์รูปแบบและแนวโน้มการออกรางวัล ทั้งนี้
                โปรดระลึกว่าการออกรางวัลหวยเป็นเรื่องของโอกาสและความบังเอิญ
              </p>
            </div>
          </TabsContent>

          {/* แท็บวันเกิด */}
          <TabsContent value="birthday" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-medium mb-3">เลือกวันเกิดของคุณ</h3>
                <div className="mb-4">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left font-normal">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {date ? format(date, "dd MMMM yyyy", { locale: th }) : "เลือกวันเกิด"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar mode="single" selected={date} onSelect={setDate} initialFocus />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 mb-4">
                  <h3 className="font-medium text-blue-800 mb-2 flex items-center">
                    <CalendarPlus className="h-4 w-4 mr-2" />
                    เกี่ยวกับเลขวันเกิด
                  </h3>
                  <p className="text-sm text-blue-700">
                    เลขวันเกิดถือเป็นเลขนำโชคเฉพาะตัว ระบบจะคำนวณเลขมงคลจากวัน เดือน และปีเกิดของคุณ
                    รวมถึงการสลับตำแหน่งและการรวมตัวเลขเพื่อสร้างชุดเลขที่มีความหมายพิเศษสำหรับคุณโดยเฉพาะ
                  </p>
                </div>
              </div>

              {birthdayNumbers && (
                <div className="space-y-4">
                  <div className="bg-white p-4 rounded-lg border shadow-sm">
                    <h3 className="text-lg font-medium mb-3">เลขเด็ดจากวันเกิดของคุณ</h3>

                    <div className="space-y-4">
                      <div>
                        <h4 className="text-sm font-medium text-gray-500 mb-2">เลข 2 ตัว</h4>
                        <div className="flex flex-wrap gap-2">
                          {birthdayNumbers.twoDigits.map((number, index) => (
                            <Badge
                              key={index}
                              className="px-3 py-1 text-base bg-blue-100 text-blue-800 hover:bg-blue-200"
                            >
                              {number}
                            </Badge>
                          ))}
                          {birthdayNumbers.combinations.map((number, index) => (
                            <Badge
                              key={index}
                              className="px-3 py-1 text-base bg-blue-50 text-blue-800 hover:bg-blue-100"
                            >
                              {number}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="text-sm font-medium text-gray-500 mb-2">เลข 3 ตัว</h4>
                        <div className="flex flex-wrap gap-2">
                          {birthdayNumbers.threeDigits.map((number, index) => (
                            <Badge
                              key={index}
                              className="px-3 py-1 text-base bg-indigo-100 text-indigo-800 hover:bg-indigo-200"
                            >
                              {number}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <Button className="w-full mt-2">แทงเลขวันเกิด</Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>

          {/* แท็บความฝัน */}
          <TabsContent value="dream" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-medium mb-3">เลือกความฝันของคุณ</h3>
                <Select value={selectedDream} onValueChange={setSelectedDream}>
                  <SelectTrigger>
                    <SelectValue placeholder="เลือกความฝัน" />
                  </SelectTrigger>
                  <SelectContent>
                    {dreamNumbers.map((dream, index) => (
                      <SelectItem key={index} value={dream.dream}>
                        {dream.dream}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <div className="mt-4">
                  <Input placeholder="หรือค้นหาความฝันของคุณ..." className="mb-2" />
                  <p className="text-xs text-gray-500">ตัวอย่าง: ฝันเห็นงู, ฝันเห็นเงิน, ฝันเห็นคนตาย</p>
                </div>

                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200 mt-4">
                  <h3 className="font-medium text-purple-800 mb-2 flex items-center">
                    <Moon className="h-4 w-4 mr-2" />
                    เกี่ยวกับเลขจากความฝัน
                  </h3>
                  <p className="text-sm text-purple-700">
                    ตำราทำนายฝันมีมาแต่โบราณ โดยเชื่อว่าความฝันเป็นสัญญาณบอกเหตุและมีความเชื่อมโยงกับตัวเลข ระบบนี้รวบรวมตำราทำนายฝันกว่า
                    500 เรื่อง พร้อมเลขเด็ดที่เกี่ยวข้องกับความฝันนั้นๆ
                  </p>
                </div>
              </div>

              {selectedDream && (
                <div className="space-y-4">
                  {dreamNumbers
                    .filter((dream) => dream.dream === selectedDream)
                    .map((dream, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3 }}
                        className="bg-white p-4 rounded-lg border shadow-sm"
                      >
                        <h3 className="text-lg font-medium mb-2">{dream.dream}</h3>
                        <p className="text-sm text-gray-600 mb-4">{dream.description}</p>

                        <div className="space-y-3">
                          <h4 className="text-sm font-medium text-gray-500">เลขแนะนำ:</h4>
                          <div className="flex flex-wrap gap-2">
                            {dream.numbers.map((number, idx) => (
                              <Badge
                                key={idx}
                                className={`px-3 py-1 text-base ${
                                  number.length === 2
                                    ? "bg-purple-100 text-purple-800 hover:bg-purple-200"
                                    : "bg-indigo-100 text-indigo-800 hover:bg-indigo-200"
                                }`}
                              >
                                {number}
                              </Badge>
                            ))}
                          </div>

                          <Button className="w-full mt-2">แทงเลขจากความฝัน</Button>
                        </div>
                      </motion.div>
                    ))}
                </div>
              )}
            </div>
          </TabsContent>

          {/* แท็บเหตุการณ์ */}
          <TabsContent value="event" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
              {eventNumbers.map((event, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                >
                  <Card className="overflow-hidden border hover:border-green-300 hover:shadow-md transition-all duration-300">
                    <div className="h-1 bg-gradient-to-r from-green-400 to-emerald-500"></div>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xl font-bold">{event.event}</h3>
                        <Badge className="bg-green-100 text-green-800 hover:bg-green-200">{event.date}</Badge>
                      </div>

                      <p className="text-sm text-gray-600 mb-3">{event.description}</p>

                      <div className="mb-3">
                        <h4 className="text-sm font-medium text-gray-500 mb-2">เลขแนะนำ:</h4>
                        <div className="flex flex-wrap gap-2">
                          {event.numbers.map((number, idx) => (
                            <Badge
                              key={idx}
                              className={`px-3 py-1 text-base ${
                                number.length === 2
                                  ? "bg-green-100 text-green-800 hover:bg-green-200"
                                  : "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                              }`}
                            >
                              {number}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <Button variant="outline" className="w-full border-dashed">
                        แทงเลขนี้
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <h3 className="font-medium text-green-800 mb-2 flex items-center">
                <Gift className="h-4 w-4 mr-2" />
                เกี่ยวกับเลขจากเหตุการณ์
              </h3>
              <p className="text-sm text-green-700">
                เลขจากเหตุการณ์สำคัญคำนวณจากวันที่ของเหตุการณ์นั้นๆ รวมถึงความสำคัญและความหมายของเหตุการณ์
                เหตุการณ์สำคัญทางวัฒนธรรมและประเพณีไทยมักมีตัวเลขที่เกี่ยวข้องซึ่งถูกนำมาใช้ในการเสี่ยงโชค
              </p>
            </div>
          </TabsContent>

          {/* แท็บยอดนิยม */}
          <TabsContent value="popular" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {popularNumbers.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                >
                  <Card className="overflow-hidden border hover:border-red-300 hover:shadow-md transition-all duration-300">
                    <div className="h-1 bg-gradient-to-r from-red-400 to-pink-500"></div>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-3xl font-bold">{item.number}</h3>
                        <Badge className="bg-red-100 text-red-800 hover:bg-red-200">{item.type}</Badge>
                      </div>

                      <div className="space-y-2 text-sm text-gray-500 mb-3">
                        <div className="flex justify-between">
                          <span>จำนวนผู้แทง:</span>
                          <span className="font-medium">{item.bets.toLocaleString()} คน</span>
                        </div>
                        <div className="flex justify-between">
                          <span>แนวโน้ม:</span>
                          <span
                            className={`font-medium ${
                              item.trend === "เพิ่มขึ้น"
                                ? "text-green-600"
                                : item.trend === "ลดลง"
                                  ? "text-red-600"
                                  : "text-gray-600"
                            }`}
                          >
                            {item.trend}
                          </span>
                        </div>
                        <div className="flex justify-between text-green-600">
                          <span>อัตราจ่าย:</span>
                          <span className="font-medium">x{item.payout}</span>
                        </div>
                      </div>

                      <Button variant="outline" className="w-full border-dashed">
                        แทงเลขนี้
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            <div className="bg-red-50 p-4 rounded-lg border border-red-200">
              <h3 className="font-medium text-red-800 mb-2 flex items-center">
                <Users className="h-4 w-4 mr-2" />
                เกี่ยวกับเลขยอดนิยม
              </h3>
              <p className="text-sm text-red-700">
                เลขยอดนิยมคือเลขที่มีผู้เลือกแทงมากที่สุดในงวดปัจจุบัน แสดงถึงความนิยมและความเชื่อมั่นของผู้เล่น อย่างไรก็ตาม
                การที่มีคนแทงมากไม่ได้หมายความว่าโอกาสถูกรางวัลจะสูงขึ้น
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="outline" size="sm">
          ดูเลขเด็ดทั้งหมด
        </Button>
        <Button
          size="sm"
          className="bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-600 hover:to-amber-600"
        >
          วิเคราะห์เลขเด็ดส่วนตัว <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  )
}

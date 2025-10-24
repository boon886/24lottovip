"use client"

import React, { useState } from "react"
import { CountdownTimer } from "@/components/countdown-timer"
import LiveCountdownTimer from "@/components/live-countdown-timer"
import { CountdownVariants } from "@/components/countdown-variants"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Clock, Code, LucideArrowLeft } from "lucide-react"
import Link from "next/link"

export default function CountdownDemoPage() {
  const [futureTime, setFutureTime] = useState<Date>(() => {
    const time = new Date()
    time.setHours(time.getHours() + 4)
    time.setMinutes(time.getMinutes() + 30)
    return time
  })

  const [hours, setHours] = useState(4)
  const [minutes, setMinutes] = useState(30)
  const [seconds, setSeconds] = useState(15)
  const [variant, setVariant] = useState<"default" | "fancy" | "minimal" | "glass">("default")
  const [size, setSize] = useState<"sm" | "md" | "lg">("md")
  const [showLabels, setShowLabels] = useState(true)
  const [showTitle, setShowTitle] = useState(true)

  const handleTimeComplete = () => {
    alert("นับถอยหลังเสร็จสิ้น!")
  }

  const addTime = (hours: number) => {
    const newTime = new Date(futureTime)
    newTime.setHours(newTime.getHours() + hours)
    setFutureTime(newTime)
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <Link href="/" className="flex items-center text-blue-600 hover:text-blue-800 mb-6">
        <LucideArrowLeft className="w-4 h-4 mr-2" />
        <span>กลับหน้าหลัก</span>
      </Link>
      
      <div className="flex items-center mb-6">
        <Clock className="w-6 h-6 mr-2 text-blue-600" />
        <h1 className="text-2xl font-bold">ตัวอย่างนาฬิกานับถอยหลัง</h1>
      </div>
      
      <Tabs defaultValue="interactive">
        <TabsList className="mb-4">
          <TabsTrigger value="interactive">ตัวอย่างแบบโต้ตอบ</TabsTrigger>
          <TabsTrigger value="variants">รูปแบบทั้งหมด</TabsTrigger>
          <TabsTrigger value="live">นับถอยหลังตามเวลาจริง</TabsTrigger>
          <TabsTrigger value="yeekee">ตัวอย่างหวยยี่กี</TabsTrigger>
          <TabsTrigger value="usage">วิธีใช้งาน</TabsTrigger>
        </TabsList>
        
        <TabsContent value="interactive">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>ตัวอย่างแบบโต้ตอบ</CardTitle>
                <CardDescription>ปรับแต่งนาฬิกานับถอยหลังตามต้องการ</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">เวลา (ชั่วโมง)</label>
                    <Input 
                      type="number" 
                      min="0" 
                      max="99"
                      value={hours} 
                      onChange={(e) => setHours(parseInt(e.target.value) || 0)} 
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">เวลา (นาที)</label>
                    <Input 
                      type="number" 
                      min="0" 
                      max="59"
                      value={minutes} 
                      onChange={(e) => setMinutes(parseInt(e.target.value) || 0)} 
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">เวลา (วินาที)</label>
                    <Input 
                      type="number" 
                      min="0" 
                      max="59"
                      value={seconds} 
                      onChange={(e) => setSeconds(parseInt(e.target.value) || 0)} 
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">รูปแบบ</label>
                    <select 
                      value={variant} 
                      onChange={(e) => setVariant(e.target.value as any)} 
                      className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50 p-2"
                    >
                      <option value="default">Default</option>
                      <option value="fancy">Fancy</option>
                      <option value="minimal">Minimal</option>
                      <option value="glass">Glass</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">ขนาด</label>
                    <select 
                      value={size} 
                      onChange={(e) => setSize(e.target.value as any)} 
                      className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50 p-2"
                    >
                      <option value="sm">เล็ก (sm)</option>
                      <option value="md">กลาง (md)</option>
                      <option value="lg">ใหญ่ (lg)</option>
                    </select>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input 
                      type="checkbox" 
                      id="showLabels" 
                      checked={showLabels} 
                      onChange={(e) => setShowLabels(e.target.checked)}
                      className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                    />
                    <label htmlFor="showLabels" className="text-sm font-medium text-gray-700">แสดงป้ายชื่อ</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input 
                      type="checkbox" 
                      id="showTitle" 
                      checked={showTitle} 
                      onChange={(e) => setShowTitle(e.target.checked)}
                      className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                    />
                    <label htmlFor="showTitle" className="text-sm font-medium text-gray-700">แสดงหัวข้อ</label>
                  </div>
                </div>
                
                <div className={variant === "glass" ? "p-8 bg-gray-900 rounded-lg" : ""}>
                  <CountdownTimer 
                    hours={hours}
                    minutes={minutes}
                    seconds={seconds}
                    variant={variant}
                    size={size}
                    showLabels={showLabels}
                    showTitle={showTitle}
                  />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>โค้ดตัวอย่าง</CardTitle>
                <CardDescription>โค้ดสำหรับการใช้งานคอมโพเนนต์นี้</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-gray-900 rounded-lg p-4 text-gray-100 overflow-auto text-sm">
                  <pre>
                    <code>
{`import { CountdownTimer } from "@/components/countdown-timer"

// ใช้งานแบบพื้นฐาน
<CountdownTimer 
  hours={${hours}}
  minutes={${minutes}}
  seconds={${seconds}}
  variant="${variant}"
  size="${size}"
  ${showLabels ? 'showLabels={true}' : 'showLabels={false}'}
  ${showTitle ? 'showTitle={true}' : 'showTitle={false}'}
/>

// ใช้งานพร้อมกับ callback เมื่อนับถอยหลังเสร็จสิ้น
<CountdownTimer 
  hours={${hours}}
  minutes={${minutes}}
  seconds={${seconds}}
  onComplete={() => {
    console.log("นับถอยหลังเสร็จสิ้น!")
  }}
/>`}
                    </code>
                  </pre>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="variants">
          <Card>
            <CardHeader>
              <CardTitle>รูปแบบทั้งหมด</CardTitle>
              <CardDescription>ตัวอย่างรูปแบบและขนาดต่างๆ ที่มีให้ใช้งาน</CardDescription>
            </CardHeader>
            <CardContent>
              <CountdownVariants />
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="live">
          <Card>
            <CardHeader>
              <CardTitle>นับถอยหลังตามเวลาจริง</CardTitle>
              <CardDescription>นับถอยหลังไปจนถึงเวลาที่กำหนด</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-6">
                <p className="mb-2">นับถอยหลังไปถึง: {futureTime.toLocaleString('th-TH')}</p>
                <div className="flex space-x-2 mb-6">
                  <Button onClick={() => addTime(1)} variant="outline">+1 ชั่วโมง</Button>
                  <Button onClick={() => addTime(6)} variant="outline">+6 ชั่วโมง</Button>
                  <Button onClick={() => addTime(24)} variant="outline">+1 วัน</Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-medium mb-2">แบบ Default</h3>
                    <LiveCountdownTimer 
                      targetDate={futureTime}
                      variant="default"
                      onComplete={handleTimeComplete}
                    />
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-medium mb-2">แบบ Fancy</h3>
                    <LiveCountdownTimer 
                      targetDate={futureTime}
                      variant="fancy"
                      onComplete={handleTimeComplete}
                    />
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-medium mb-2">แบบ Minimal</h3>
                    <LiveCountdownTimer 
                      targetDate={futureTime}
                      variant="minimal"
                      onComplete={handleTimeComplete}
                    />
                  </div>
                  
                  <div className="p-8 bg-gray-900 rounded-lg">
                    <h3 className="text-lg font-medium mb-2 text-white">แบบ Glass</h3>
                    <LiveCountdownTimer 
                      targetDate={futureTime}
                      variant="glass"
                      onComplete={handleTimeComplete}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="yeekee">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="flex items-center">
                    <Clock className="w-6 h-6 mr-2 text-blue-600" />
                    หวยยี่กี
                  </CardTitle>
                  <CardDescription>ระบบหวยยี่กีออนไลน์ เปิดให้แทง 88 รอบต่อวัน ตั้งแต่ 06:00 - 03:45 น.</CardDescription>
                </div>
                <div className="flex items-center space-x-2">
                  <Button variant="outline" size="sm" className="hidden md:flex">
                    <Clock className="w-4 h-4 mr-1" />
                    ตารางเวลา
                  </Button>
                  <Button variant="outline" size="sm" className="hidden md:flex">
                    กติกา
                  </Button>
                  <Button size="sm">
                    เริ่มแทงหวย
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-8">
                {/* Quick Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-600 mb-1">รอบทั้งหมดวันนี้</p>
                    <p className="text-2xl font-bold">88 รอบ</p>
                    <p className="text-xs text-gray-500">06:00 - 03:45 น.</p>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg">
                    <p className="text-sm text-green-600 mb-1">รอบที่เล่นได้</p>
                    <p className="text-2xl font-bold">75 รอบ</p>
                    <p className="text-xs text-gray-500">เหลืออีก 13 รอบ</p>
                  </div>
                  <div className="p-4 bg-purple-50 rounded-lg">
                    <p className="text-sm text-purple-600 mb-1">ยอดเดิมพันวันนี้</p>
                    <p className="text-2xl font-bold">฿45,250</p>
                    <p className="text-xs text-gray-500">จาก 1,245 รายการ</p>
                  </div>
                  <div className="p-4 bg-orange-50 rounded-lg">
                    <p className="text-sm text-orange-600 mb-1">รางวัลที่ออก</p>
                    <p className="text-2xl font-bold">75 ครั้ง</p>
                    <p className="text-xs text-gray-500">ถูกรางวัล 158 รายการ</p>
                  </div>
                </div>

                {/* รอบปัจจุบันและรอบถัดไป */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* รอบปัจจุบัน */}
                  <div className="order-2 md:order-1">
                    <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-6 shadow-lg border border-gray-700">
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <div>
                            <div className="flex items-center">
                              <h3 className="text-xl font-bold text-white">รอบปัจจุบัน</h3>
                              <span className="ml-2 px-2 py-0.5 bg-green-500/20 text-green-400 text-xs rounded-full border border-green-500/30">
                                กำลังรับแทง
                              </span>
                            </div>
                            <div className="flex items-center mt-1 space-x-2">
                              <p className="text-gray-400">รอบที่ 87</p>
                              <span className="text-gray-600">•</span>
                              <p className="text-gray-400">14:45 น.</p>
                              <Button variant="link" size="sm" className="text-blue-400 p-0 h-auto">
                                ดูรายละเอียด
                              </Button>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="px-3 py-1 bg-green-500 text-white text-sm font-medium rounded-full animate-pulse flex items-center">
                              <span className="w-2 h-2 bg-white rounded-full mr-1.5 animate-ping" />
                              Live
                            </span>
                          </div>
                        </div>

                        <div className="bg-black/30 rounded-lg p-4">
                          <LiveCountdownTimer 
                            targetDate={new Date(new Date().setHours(14, 45, 0, 0))}
                            variant="glass"
                            size="lg"
                            title="ปิดรับในอีก"
                            showLabels={true}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="text-center p-3 bg-white/5 rounded-lg">
                            <p className="text-gray-400 text-sm mb-1">เลขเข้าแล้ว</p>
                            <p className="text-2xl font-bold text-white">2,451</p>
                            <p className="text-xs text-gray-500 mt-1">+124 ใน 5 นาทีที่ผ่านมา</p>
                          </div>
                          <div className="text-center p-3 bg-white/5 rounded-lg">
                            <p className="text-gray-400 text-sm mb-1">ยอดรวม</p>
                            <p className="text-2xl font-bold text-white">฿12,450</p>
                            <p className="text-xs text-gray-500 mt-1">เฉลี่ย ฿5.08 ต่อรายการ</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <Button variant="secondary" className="w-full">
                            สถิติรอบนี้
                          </Button>
                          <Button className="w-full bg-green-500 hover:bg-green-600">
                            แทงหวยรอบนี้
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* รอบถัดไป */}
                  <div className="order-1 md:order-2">
                    <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
                      <div className="space-y-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="flex items-center">
                              <h3 className="text-xl font-bold text-gray-900">รอบถัดไป</h3>
                              <span className="ml-2 px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">
                                รอเปิดรอบ
                              </span>
                            </div>
                            <div className="flex items-center mt-1 space-x-2">
                              <p className="text-gray-500">รอบที่ 88</p>
                              <span className="text-gray-300">•</span>
                              <p className="text-gray-500">15:00 น.</p>
                              <Button variant="link" size="sm" className="text-blue-600 p-0 h-auto">
                                แจ้งเตือน
                              </Button>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Button variant="outline" size="sm">
                              <Clock className="w-4 h-4 mr-1" />
                              ดูรอบถัดไป
                            </Button>
                          </div>
                        </div>

                        <div className="bg-gray-50 rounded-lg p-4">
                          <LiveCountdownTimer 
                            targetDate={new Date(new Date().setHours(15, 0, 0, 0))}
                            variant="fancy"
                            size="md"
                            title="เริ่มในอีก"
                            showLabels={true}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="text-center p-3 bg-gray-50 rounded-lg">
                            <p className="text-gray-600 text-sm mb-1">อัตราจ่าย</p>
                            <p className="text-xl font-bold text-gray-900">x850</p>
                            <p className="text-xs text-gray-500 mt-1">สำหรับเลขตรง</p>
                          </div>
                          <div className="text-center p-3 bg-gray-50 rounded-lg">
                            <p className="text-gray-600 text-sm mb-1">เงินรางวัลรวม</p>
                            <p className="text-xl font-bold text-gray-900">฿85,000</p>
                            <p className="text-xs text-gray-500 mt-1">สูงสุดต่อรายการ</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <Button variant="outline" className="w-full">
                            ดูสถิติย้อนหลัง
                          </Button>
                          <Button variant="secondary" className="w-full">
                            วางแผนการแทง
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ตารางรอบ */}
                <div>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                    <div>
                      <h3 className="text-lg font-medium">ตารางรอบวันนี้</h3>
                      <p className="text-sm text-gray-500">อัพเดทล่าสุด: {new Date().toLocaleTimeString('th-TH')}</p>
                    </div>
                    <div className="flex items-center space-x-2 w-full sm:w-auto">
                      <select className="rounded-md border-gray-300 text-sm w-full sm:w-auto">
                        <option>แสดงทั้งหมด</option>
                        <option>รอบที่เปิดรับ</option>
                        <option>รอบที่ปิดแล้ว</option>
                        <option>รอบที่ถูกรางวัล</option>
                      </select>
                      <Button variant="outline" size="sm" className="hidden sm:flex">
                        <LucideArrowLeft className="w-4 h-4 mr-1" />
                        รอบก่อนหน้า
                      </Button>
                      <Button variant="outline" size="sm" className="hidden sm:flex">
                        รอบถัดไป
                        <LucideArrowLeft className="w-4 h-4 ml-1 rotate-180" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-4">
                    {Array.from({ length: 24 }, (_, i) => i + 85).map((round) => {
                      const isActive = round === 87;
                      const isPast = round < 87;
                      const isWinning = isPast && [85, 86].includes(round);
                      return (
                        <div 
                          key={round}
                          className={`
                            p-4 rounded-lg border transition-all hover:shadow-md cursor-pointer
                            ${isActive ? 'border-blue-500 bg-blue-50/50' : 'border-gray-200'}
                            ${isPast ? 'opacity-90 hover:opacity-100' : ''}
                            ${isWinning ? 'border-green-200 bg-green-50/50' : ''}
                          `}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <span className="font-medium">รอบ {round}</span>
                              <p className="text-xs text-gray-500 mt-0.5">
                                {14 + Math.floor((round - 85) / 4)}:{String(15 * ((round - 85) % 4)).padStart(2, '0')}
                              </p>
                            </div>
                            {isActive && (
                              <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full flex items-center">
                                <span className="w-1 h-1 bg-blue-500 rounded-full mr-1 animate-ping" />
                                Live
                              </span>
                            )}
                            {isPast && !isWinning && (
                              <span className="px-1.5 py-0.5 bg-gray-100 text-gray-600 text-xs rounded">
                                จบแล้ว
                              </span>
                            )}
                            {isWinning && (
                              <span className="px-1.5 py-0.5 bg-green-100 text-green-700 text-xs rounded">
                                ถูกรางวัล
                              </span>
                            )}
                          </div>
                          {isPast ? (
                            <div className="space-y-2">
                              <div className="text-center py-1">
                                <span className="text-xl font-bold text-gray-900">428</span>
                                <p className="text-xs text-gray-500">ผลรางวัล</p>
                              </div>
                              <div className="grid grid-cols-2 gap-2 text-center text-xs">
                                <div className="p-1 bg-gray-50 rounded">
                                  <p className="text-gray-600">2,145</p>
                                  <p className="text-gray-500">รายการ</p>
                                </div>
                                <div className="p-1 bg-gray-50 rounded">
                                  <p className="text-gray-600">฿8,580</p>
                                  <p className="text-gray-500">ยอดรวม</p>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <CountdownTimer 
                                hours={0}
                                minutes={15}
                                seconds={0}
                                variant={isActive ? "fancy" : "minimal"}
                                size="sm"
                                showLabels={false}
                                showTitle={false}
                              />
                              <div className="grid grid-cols-2 gap-2 text-center text-xs">
                                <div className="p-1 bg-gray-50 rounded">
                                  <p className="text-gray-600">1,245</p>
                                  <p className="text-gray-500">รายการ</p>
                                </div>
                                <div className="p-1 bg-gray-50 rounded">
                                  <p className="text-gray-600">฿6,225</p>
                                  <p className="text-gray-500">ยอดรวม</p>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* สถิติและข้อมูลเพิ่มเติม */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center">
                        <span className="w-2 h-2 bg-blue-500 rounded-full mr-2" />
                        สถิติรอบล่าสุด
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {[86, 85, 84].map((round) => (
                          <div key={round} className="flex items-center p-2 bg-gray-50 rounded hover:bg-gray-100 transition-colors cursor-pointer">
                            <div className="w-12 h-12 bg-blue-100 rounded flex items-center justify-center mr-3">
                              <span className="text-blue-600 font-bold">{round}</span>
                            </div>
                            <div className="flex-1">
                              <div className="flex justify-between items-start">
                                <span className="text-sm font-medium">รอบที่ {round}</span>
                                <span className="text-lg font-bold">428</span>
                              </div>
                              <div className="flex justify-between items-center mt-1">
                                <span className="text-xs text-gray-500">14:45 น.</span>
                                <span className="text-xs text-green-600">ถูกรางวัล 12 ราย</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center">
                        <span className="w-2 h-2 bg-purple-500 rounded-full mr-2" />
                        เวลาออกผลย้อนหลัง
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {[86, 85, 84].map((round) => (
                          <div key={round} className="flex items-center p-2 bg-gray-50 rounded hover:bg-gray-100 transition-colors cursor-pointer">
                            <div className="w-12 h-12 bg-purple-100 rounded flex items-center justify-center mr-3">
                              <Clock className="w-5 h-5 text-purple-600" />
                            </div>
                            <div className="flex-1">
                              <div className="flex justify-between items-start">
                                <span className="text-sm font-medium">รอบที่ {round}</span>
                                <span className="text-sm font-medium">14:45:32</span>
                              </div>
                              <div className="flex justify-between items-center mt-1">
                                <span className="text-xs text-gray-500">ตรงเวลา</span>
                                <span className="text-xs text-purple-600">ดูรายละเอียด</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center">
                        <span className="w-2 h-2 bg-green-500 rounded-full mr-2" />
                        สถิติการเข้าเล่น
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {[86, 85, 84].map((round) => (
                          <div key={round} className="flex items-center p-2 bg-gray-50 rounded hover:bg-gray-100 transition-colors cursor-pointer">
                            <div className="w-12 h-12 bg-green-100 rounded flex items-center justify-center mr-3">
                              <span className="text-green-600 font-bold">
                                {Math.floor(Math.random() * 20) + 80}%
                              </span>
                            </div>
                            <div className="flex-1">
                              <div className="flex justify-between items-start">
                                <span className="text-sm font-medium">รอบที่ {round}</span>
                                <span className="text-sm font-medium">2,145 ครั้ง</span>
                              </div>
                              <div className="flex justify-between items-center mt-1">
                                <span className="text-xs text-gray-500">ยอดรวม ฿10,725</span>
                                <span className="text-xs text-green-600">เพิ่มขึ้น 15%</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Quick Actions */}
                <div className="flex flex-wrap gap-4 justify-center">
                  <Button variant="outline" className="flex-1 max-w-[200px]">
                    <Clock className="w-4 h-4 mr-2" />
                    ตารางเวลาทั้งหมด
                  </Button>
                  <Button variant="outline" className="flex-1 max-w-[200px]">
                    <Code className="w-4 h-4 mr-2" />
                    สูตรหวยยี่กี
                  </Button>
                  <Button variant="outline" className="flex-1 max-w-[200px]">
                    วิธีการเล่น
                  </Button>
                  <Button className="flex-1 max-w-[200px]">
                    เริ่มแทงหวย
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="usage">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Code className="w-5 h-5 mr-2" />
                วิธีใช้งาน
              </CardTitle>
              <CardDescription>คำแนะนำการใช้งานคอมโพเนนต์นาฬิกานับถอยหลัง</CardDescription>
            </CardHeader>
            <CardContent className="prose max-w-none">
              <div className="space-y-4">
                <div>
                  <h3>การใช้งานแบบพื้นฐาน</h3>
                  <p>มีคอมโพเนนต์ให้เลือกใช้ 2 แบบ:</p>
                  <ul>
                    <li><code>CountdownTimer</code> - แสดงเวลาแบบคงที่</li>
                    <li><code>LiveCountdownTimer</code> - นับถอยหลังเวลาจริงไปจนถึงเวลาที่กำหนด</li>
                  </ul>
                </div>
                
                <div>
                  <h3>CountdownTimer Props</h3>
                  <ul>
                    <li><code>hours</code> - จำนวนชั่วโมง (บังคับ)</li>
                    <li><code>minutes</code> - จำนวนนาที (บังคับ)</li>
                    <li><code>seconds</code> - จำนวนวินาที (บังคับ)</li>
                    <li><code>variant</code> - รูปแบบ (default, fancy, minimal, glass)</li>
                    <li><code>size</code> - ขนาด (sm, md, lg)</li>
                    <li><code>showLabels</code> - แสดงป้ายชื่อใต้ตัวเลข (true/false)</li>
                    <li><code>showTitle</code> - แสดงหัวข้อด้านบน (true/false)</li>
                    <li><code>title</code> - ข้อความหัวข้อ (ค่าเริ่มต้น: "เหลือเวลา")</li>
                    <li><code>className</code> - คลาสเพิ่มเติม</li>
                    <li><code>onComplete</code> - ฟังก์ชันที่จะเรียกเมื่อนับถอยหลังเสร็จสิ้น</li>
                  </ul>
                </div>
                
                <div>
                  <h3>LiveCountdownTimer Props</h3>
                  <p>รับพารามิเตอร์เหมือนกับ CountdownTimer แต่ใช้ targetDate แทน hours, minutes, seconds</p>
                  <ul>
                    <li><code>targetDate</code> - วันและเวลาเป้าหมาย (Date object)</li>
                    <li><code>variant, size, showLabels, showTitle, title, className, onComplete</code> - เหมือนกับ CountdownTimer</li>
                  </ul>
                </div>
                
                <div>
                  <h3>ตัวอย่างโค้ด</h3>
                  <pre>
                    <code>
{`// นำเข้าคอมโพเนนต์
import { CountdownTimer } from "@/components/countdown-timer"
import { LiveCountdownTimer } from "@/components/live-countdown-timer"

// แสดงเวลาแบบคงที่
<CountdownTimer 
  hours={4}
  minutes={30}
  seconds={15}
  variant="fancy"
  size="md"
/>

// นับถอยหลังไปจนถึงเวลาที่กำหนด
<LiveCountdownTimer 
  targetDate={new Date('2023-12-31T23:59:59')}
  variant="glass"
  size="lg"
  onComplete={() => alert('สวัสดีปีใหม่!')}
/>`}
                    </code>
                  </pre>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
} 
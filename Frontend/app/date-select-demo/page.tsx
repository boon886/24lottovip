"use client"

import { useState } from "react"
import { Calendar, DateRange } from "@/components/ui/calendar"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { format, addDays } from "date-fns"
import { th } from "date-fns/locale"
import { CalendarIcon, ChevronRight, Check } from "lucide-react"

export default function DateSelectDemo() {
  const [date, setDate] = useState<Date | undefined>(new Date())
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(),
    to: addDays(new Date(), 7),
  })

  return (
    <div className="container mx-auto py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold mb-2">ตัวอย่างปฏิทิน Popover</h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            คลิกที่ช่องเลือกวันที่เพื่อเปิดปฏิทิน สามารถเลือกวันเดียวหรือช่วงวันได้
          </p>
        </div>

        <Card className="overflow-hidden border-0 shadow-lg">
          <CardHeader className="bg-gray-50 border-b">
            <CardTitle>การใช้งานปฏิทินในฟอร์ม</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700">เลือกวันเดียว</label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left font-normal">
                        <CalendarIcon className="mr-2 h-4 w-4 text-blue-500" />
                        {date ? format(date, "d MMMM yyyy", { locale: th }) : <span className="text-gray-500">เลือกวันที่</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={date}
                        onSelect={(newDate) => {
                          if (newDate instanceof Date || newDate === undefined) {
                            setDate(newDate)
                          }
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700">เลือกช่วงวัน</label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left font-normal">
                        <CalendarIcon className="mr-2 h-4 w-4 text-blue-500" />
                        {dateRange?.from ? (
                          dateRange.to ? (
                            <>
                              {format(dateRange.from, "d MMM", { locale: th })} - {format(dateRange.to, "d MMM, yyyy", { locale: th })}
                            </>
                          ) : (
                            format(dateRange.from, "d MMMM yyyy", { locale: th })
                          )
                        ) : (
                          <span className="text-gray-500">เลือกช่วงวันที่</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="range"
                        selected={dateRange}
                        onSelect={(newRange) => {
                          if (newRange === undefined || "from" in newRange) {
                            setDateRange(newRange as DateRange | undefined)
                          }
                        }}
                        numberOfMonths={2}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 mt-6 md:mt-0">
                <h4 className="font-medium text-gray-800 mb-4 border-b pb-2">ข้อมูลที่เลือก</h4>
                <ul className="space-y-3 text-sm">
                  <li className="flex justify-between">
                    <span className="text-gray-600">วันที่เริ่มต้น:</span>
                    <span className="font-medium text-gray-900">{date ? format(date, "dd/MM/yyyy", { locale: th }) : "-"}</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-gray-600">ช่วงวันที่:</span>
                    <span className="font-medium text-right text-gray-900">
                      {dateRange?.from ? format(dateRange.from, "dd/MM/yy") : "-"}
                      {dateRange?.to ? ` ถึง ${format(dateRange.to, "dd/MM/yy")}` : ""}
                    </span>
                  </li>
                  <li className="flex justify-between items-center pt-3 border-t">
                    <Button className="w-full bg-blue-600 hover:bg-blue-700">
                      <Check className="h-4 w-4 mr-2" /> ยืนยันข้อมูล
                    </Button>
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
} 
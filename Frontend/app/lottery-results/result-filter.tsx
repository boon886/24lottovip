"use client"

import * as React from "react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { CalendarIcon, Filter, X } from "lucide-react"
import { lotteries } from "@/data/lotteries" // สมมติว่ามีข้อมูลหวยจากไฟล์นี้
import { format } from "date-fns"

// สมมติว่ามีประเภทรางวัลเหล่านี้
const prizeTypes = [
    { value: "all", label: "ทุกรางวัล" },
    { value: "top3", label: "3 ตัวบน" },
    { value: "bottom2", label: "2 ตัวล่าง" },
    { value: "top3_tod", label: "3 ตัวโต๊ด" },
    { value: "front3", label: "3 ตัวหน้า" },
    { value: "back3", label: "3 ตัวท้าย" },
    { value: "bottom3", label: "3 ตัวล่าง" },
    { value: "top2", label: "2 ตัวบน" },
    { value: "yeekee_direct", label: "ยี่กี - ตรง" },
    { value: "yeekee_tod", label: "ยี่กี - โต๊ด" },
]


export function LotteryResultFilter({ onFilterChange, onReset }: { onFilterChange: (filters: any) => void, onReset: () => void }) {
  const [lottery, setLottery] = React.useState<string>("all")
  const [prizeType, setPrizeType] = React.useState<string>("all")
  const [date, setDate] = React.useState<Date | undefined>()

  const handleFilter = () => {
    onFilterChange({ lottery, prizeType, date })
  }
  
  const handleReset = () => {
    setLottery("all");
    setPrizeType("all");
    setDate(undefined);
    onReset();
  }

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border mb-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
        <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">ชื่อหวย</label>
            <Select value={lottery} onValueChange={setLottery}>
                <SelectTrigger>
                    <SelectValue placeholder="เลือกหวย" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">หวยทั้งหมด</SelectItem>
                    {lotteries.map((l) => (
                        <SelectItem key={l.id} value={String(l.id)}>{l.name}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
        <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">ประเภทรางวัล</label>
            <Select value={prizeType} onValueChange={setPrizeType}>
                <SelectTrigger>
                    <SelectValue placeholder="ประเภทรางวัล" />
                </SelectTrigger>
                <SelectContent>
                    {prizeTypes.map((p) => (
                        <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
        <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">วันที่</label>
            <Popover>
                <PopoverTrigger asChild>
                <Button
                    variant={"outline"}
                    className="w-full justify-start text-left font-normal"
                >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP") : <span>เลือกวันที่</span>}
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
        <div className="flex gap-2">
            <Button onClick={handleFilter} className="w-full">
                <Filter className="mr-2 h-4 w-4" /> ค้นหา
            </Button>
            <Button onClick={handleReset} variant="ghost" className="w-full">
                <X className="mr-2 h-4 w-4" /> ล้างค่า
            </Button>
        </div>
      </div>
    </div>
  )
} 
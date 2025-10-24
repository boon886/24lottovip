import { useState } from "react"
import { Search, CalendarIcon, Filter, X, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { format } from "date-fns"
import { th } from "date-fns/locale"

interface LotteryResultsHeaderProps {
  searchQuery: string
  setSearchQuery: (query: string) => void
  date: Date | undefined
  setDate: (date: Date | undefined) => void
  categoryFilter: string
  setCategoryFilter: (category: string) => void
}

export default function LotteryResultsHeader({
  searchQuery,
  setSearchQuery,
  date,
  setDate,
  categoryFilter,
  setCategoryFilter,
}: LotteryResultsHeaderProps) {
  return (
    <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 md:p-6 rounded-lg shadow-lg">
      <div className="flex flex-col space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl md:text-2xl font-bold text-white flex items-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mr-2"
            >
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <path d="M3 6h18" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            ผลหวยล่าสุด
          </h1>
          <div className="text-xs md:text-sm text-blue-100">อัพเดทล่าสุด: {format(new Date(), "d MMM yyyy HH:mm", { locale: th })}</div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* ช่องค้นหา */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              type="text"
              placeholder="ค้นหาหวย..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-10 py-2 w-full border-0 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-white focus:border-transparent shadow-sm"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                aria-label="ล้างการค้นหา"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* ตัวเลือกประเภทหวย */}
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="bg-white border-0 rounded-full h-10 pl-4">
              <div className="flex items-center">
                <Filter className="h-4 w-4 mr-2 text-gray-500" />
                <SelectValue placeholder="หมวดหมู่ทั้งหมด" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>หมวดหมู่หวย</SelectLabel>
                <SelectItem value="all">ทั้งหมด</SelectItem>
                <SelectItem value="thai">หวยไทย</SelectItem>
                <SelectItem value="international">หวยต่างประเทศ</SelectItem>
                <SelectItem value="laos">หวยลาว</SelectItem>
                <SelectItem value="hanoi">หวยฮานอย</SelectItem>
                <SelectItem value="stock">หวยหุ้น</SelectItem>
                <SelectItem value="vip">หวย VIP</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>

          {/* ปฏิทินเลือกวันที่ */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="bg-white border-0 rounded-full h-10 pl-4 flex justify-between items-center text-left font-normal"
              >
                <div className="flex items-center">
                  <CalendarIcon className="h-4 w-4 mr-2 text-gray-500" />
                  {date ? (
                    format(date, "d MMMM yyyy", { locale: th })
                  ) : (
                    <span className="text-gray-500">เลือกวันที่</span>
                  )}
                </div>
                <ChevronDown className="h-4 w-4 text-gray-500" />
              </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="bg-white rounded-lg p-4 shadow-lg min-w-[280px]">
              {/* ปรับปรุงหัวปฏิทิน */}
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-semibold text-gray-700">เลือกวันที่</span>
                {date && (
                  <Button variant="ghost" size="icon" onClick={() => setDate(undefined)}>
                    <X className="h-4 w-4 text-gray-500" />
                  </Button>
                )}
              </div>
              {/* ปฏิทิน */}
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                locale={th}
                className="w-full border rounded-md"
              />
              {/* ปุ่มล้างและวันนี้ */}
              <div className="flex justify-end mt-3 space-x-2">
                {date && (
                  <Button variant="outline" size="sm" onClick={() => setDate(undefined)}>
                    ล้าง
                  </Button>
                )}
                <Button variant="default" size="sm" onClick={() => setDate(new Date())}>
                  วันนี้
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </div>
  )
} 
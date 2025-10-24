import { useState } from "react"
import { Search, Filter, CalendarIcon, X, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { format } from "date-fns"
import { th } from "date-fns/locale"
import { Badge } from "@/components/ui/badge"

interface LotteryResultsHeaderProps {
  onSearch: (query: string) => void
  onDateSelect: (date: Date | undefined) => void
  onClearFilters: () => void
  searchQuery: string
  selectedDate?: Date
  hasFilters: boolean
}

export default function LotteryResultsHeader({
  onSearch,
  onDateSelect,
  onClearFilters,
  searchQuery,
  selectedDate,
  hasFilters,
}: LotteryResultsHeaderProps) {
  const [tempSearchQuery, setTempSearchQuery] = useState(searchQuery)
  const [calendarOpen, setCalendarOpen] = useState(false)

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSearch(tempSearchQuery)
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-blue-200 p-4 mb-6">
      <h1 className="text-2xl md:text-3xl font-bold text-blue-800 mb-4">ตรวจผลหวย อัพเดทล่าสุด</h1>
      <p className="text-blue-600 mb-6">ตรวจผลสลากกินแบ่งรัฐบาล หวยหุ้น หวยต่างประเทศ อัพเดทรวดเร็ว ถูกต้อง แม่นยำ</p>

      <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-2">
        {/* ช่องค้นหา */}
        <form onSubmit={handleSearchSubmit} className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-400" />
            <Input
              placeholder="ค้นหาตามชื่อหวย เช่น รัฐบาล, หวยลาว, ฮานอย"
              value={tempSearchQuery}
              onChange={(e) => setTempSearchQuery(e.target.value)}
              className="pl-10 border-blue-200 focus:border-blue-400 bg-blue-50/50"
            />
            {tempSearchQuery && (
              <button
                type="button"
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                onClick={() => {
                  setTempSearchQuery("")
                  if (searchQuery) onSearch("")
                }}
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </form>

        {/* ปุ่มเลือกวันที่ */}
        <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={`md:w-auto justify-start border-blue-200 text-blue-700 ${
                selectedDate ? "bg-blue-50" : "bg-white"
              }`}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {selectedDate ? (
                format(selectedDate, "d MMMM yyyy", { locale: th })
              ) : (
                <span>เลือกวันที่</span>
              )}
              <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) => {
                onDateSelect(date)
                setCalendarOpen(false)
              }}
              initialFocus
            />
          </PopoverContent>
        </Popover>

        {/* ปุ่มล้างตัวกรอง */}
        {hasFilters && (
          <Button
            variant="outline"
            className="border-red-200 text-red-600 hover:bg-red-50 bg-white"
            onClick={onClearFilters}
          >
            <X className="h-4 w-4 mr-2" />
            ล้างตัวกรอง
          </Button>
        )}
      </div>

      {/* แสดงตัวกรองที่เลือก */}
      {hasFilters && (
        <div className="mt-4 flex flex-wrap gap-2">
          {searchQuery && (
            <Badge variant="outline" className="bg-blue-50 border-blue-200 text-blue-700">
              ค้นหา: {searchQuery}
              <button className="ml-1" onClick={() => onSearch("")}>
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          {selectedDate && (
            <Badge variant="outline" className="bg-blue-50 border-blue-200 text-blue-700">
              วันที่: {format(selectedDate, "d MMMM yyyy", { locale: th })}
              <button className="ml-1" onClick={() => onDateSelect(undefined)}>
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
        </div>
      )}
    </div>
  )
} 
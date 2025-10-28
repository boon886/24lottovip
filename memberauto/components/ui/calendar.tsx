"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  isAfter,
  isBefore,
  setMonth,
  setYear,
} from "date-fns"
import { th } from "date-fns/locale"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

export interface DateRange {
  from?: Date
  to?: Date
}

export type CalendarProps = Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> & {
  mode?: "single" | "range"
  selected?: Date | DateRange
  onSelect?: (date: Date | DateRange | undefined) => void
  initialFocus?: boolean
  numberOfMonths?: number
  defaultMonth?: Date
  showOutsideDays?: boolean
}

function Calendar({
  className,
  mode = "single",
  selected,
  onSelect,
  defaultMonth,
  showOutsideDays = true,
}: CalendarProps) {
  const [currentMonth, setCurrentMonth] = React.useState(
    defaultMonth || (selected instanceof Date ? selected : (selected?.from || new Date()))
  )

  const years = Array.from({ length: (2030 - 2020) + 1 }, (_, i) => 2020 + i);
  const months = Array.from({ length: 12 }, (_, i) => new Date(0, i)).map(
    (month) => format(month, "LLLL", { locale: th })
  );

  const handleYearChange = (year: number) => {
    setCurrentMonth(setYear(currentMonth, year))
  }

  const handleMonthChange = (monthIndex: number) => {
    setCurrentMonth(setMonth(currentMonth, monthIndex))
  }

  const handlePrevMonth = () => {
    setCurrentMonth((prev) => subMonths(prev, 1))
  }

  const handleNextMonth = () => {
    setCurrentMonth((prev) => addMonths(prev, 1))
  }

  const handleDayClick = (day: Date) => {
    if (!onSelect) return

    if (mode === "single") {
      onSelect(day)
    } else if (mode === "range") {
      const range = selected as DateRange
      if (!range?.from || range.to) {
        onSelect({ from: day, to: undefined })
      } else {
        if (isBefore(day, range.from)) {
          onSelect({ from: day, to: undefined })
        } else {
          onSelect({ from: range.from, to: day })
        }
      }
    }
  }
  
  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const startDate = startOfWeek(monthStart, { locale: th })
  const endDate = endOfWeek(monthEnd, { locale: th })

  const days = eachDayOfInterval({ start: startDate, end: endDate })
  const weekDays = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"]

  return (
    <div className={cn("p-3", className)}>
      <div className="space-y-4">
        <div className="flex justify-between items-center">
            <div className="flex gap-2">
                <select
                    value={currentMonth.getMonth()}
                    onChange={(e) => handleMonthChange(parseInt(e.target.value))}
                    className="text-sm font-medium border-none bg-transparent focus:ring-0"
                >
                    {months.map((month, i) => (
                        <option key={month} value={i}>
                            {month}
                        </option>
                    ))}
                </select>
                <select
                    value={currentMonth.getFullYear()}
                    onChange={(e) => handleYearChange(parseInt(e.target.value))}
                    className="text-sm font-medium border-none bg-transparent focus:ring-0"
                >
                    {years.map((year) => (
                        <option key={year} value={year}>
                            {year}
                        </option>
                    ))}
                </select>
            </div>
          <div className="flex items-center space-x-1">
            <button
              onClick={handlePrevMonth}
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-7 w-7 bg-transparent p-0 hover:bg-blue-50"
              )}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={handleNextMonth}
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-7 w-7 bg-transparent p-0 hover:bg-blue-50"
              )}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="w-full border-collapse space-y-1">
          <div className="grid grid-cols-7 text-center text-xs text-gray-500">
            {weekDays.map((day) => (
              <div key={day} className="font-medium">
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {days.map((day) => {
              const isOutside = !isSameMonth(day, currentMonth)
              if (isOutside && !showOutsideDays) {
                return <div key={day.toString()} className="h-9 w-9 p-0" />
              }
              
              const isSelected =
                mode === "single" && selected instanceof Date
                  ? isSameDay(day, selected)
                  : mode === "range" &&
                    (selected as DateRange)?.from &&
                    isSameDay(day, (selected as DateRange).from!)
                    ? true
                    : mode === "range" &&
                      (selected as DateRange)?.to &&
                      isSameDay(day, (selected as DateRange).to!)
                    ? true
                    : false
              
              const isInRange =
                mode === "range" &&
                (selected as DateRange)?.from &&
                (selected as DateRange)?.to
                  ? isAfter(day, (selected as DateRange).from!) &&
                    isBefore(day, (selected as DateRange).to!)
                  : false

              const dayClasses = cn(
                buttonVariants({ variant: "ghost" }),
                "h-9 w-9 p-0 font-normal aria-selected:opacity-100 hover:bg-blue-100 rounded-md",
                isToday(day) && !isSelected && "bg-blue-100 text-blue-700",
                isSelected && "bg-blue-600 text-white hover:bg-blue-600 hover:text-white focus:bg-blue-600 focus:text-white rounded-md",
                isInRange && "bg-blue-50 text-blue-700 rounded-none",
                isOutside && "day-outside text-muted-foreground opacity-50",
                 mode === "range" && (selected as DateRange)?.from && isSameDay(day, (selected as DateRange).from!) && "rounded-r-none bg-blue-600 text-white",
                 mode === "range" && (selected as DateRange)?.to && isSameDay(day, (selected as DateRange).to!) && "rounded-l-none bg-blue-600 text-white"
              )

              return (
                <div key={day.toString()} className="flex justify-center text-center text-sm p-0">
                  <button
                    onClick={() => handleDayClick(day)}
                    className={dayClasses}
                  >
                    {format(day, "d")}
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

Calendar.displayName = "Calendar"

export { Calendar }

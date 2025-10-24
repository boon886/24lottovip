"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Search, X, Sparkles, TrendingUp, Clock, History } from "lucide-react"
import { useRouter } from "next/navigation"
import { lotteries } from "@/data/lotteries"
import type { Lottery } from "@/types/lottery"

interface SearchInputProps {
  placeholder?: string
  variant?: "rounded" | "default" | "animated" | "gradient"
  className?: string
  onSearch?: (term: string) => void
  autoFocus?: boolean
  initialValue?: string
  showTrending?: boolean
}

export default function SearchInput({
  placeholder = "ค้นหาหวย...",
  variant = "default",
  className = "",
  onSearch,
  autoFocus = false,
  initialValue = "",
  showTrending = false,
}: SearchInputProps) {
  const [searchTerm, setSearchTerm] = useState(initialValue)
  const [showResults, setShowResults] = useState(false)
  const [filteredLotteries, setFilteredLotteries] = useState<Lottery[]>([])
  const [isFocused, setIsFocused] = useState(false)
  const router = useRouter()
  const wrapperRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // คำค้นหายอดนิยม
  const trendingSearches = ["หวยรัฐบาล", "หวยหุ้นไทย", "หวยลาว", "หวยฮานอย", "จับยี่กี"]

  // ประวัติการค้นหาล่าสุด (จำลอง)
  const recentSearches = ["หวยหุ้นเกาหลี", "หวยมาเลเซีย", "หวยฮานอยพิเศษ"]

  // กรองรายการหวยตามคำค้นหา
  useEffect(() => {
    if (searchTerm.trim().length >= 2) {
      const filtered = lotteries
        .filter(
          (lottery) =>
            lottery.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            lottery.type.toLowerCase().includes(searchTerm.toLowerCase()),
        )
        .slice(0, 5) // แสดงเฉพาะ 5 รายการแรก
      setFilteredLotteries(filtered)
      setShowResults(true)
    } else {
      setFilteredLotteries([])
      setShowResults(false)
    }
  }, [searchTerm])

  // ปิดผลการค้นหาเมื่อคลิกนอกช่องค้นหา
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowResults(false)
        setIsFocused(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [wrapperRef])

  // ฟังก์ชันค้นหา
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchTerm.trim()) {
      if (onSearch) {
        onSearch(searchTerm)
      } else {
        router.push(`/search?q=${encodeURIComponent(searchTerm.trim())}`)
      }
      setShowResults(false)
    }
  }

  // ฟังก์ชันล้างการค้นหา
  const clearSearch = () => {
    setSearchTerm("")
    setShowResults(false)
    if (inputRef.current) {
      inputRef.current.focus()
    }
  }

  // ฟังก์ชันเลือกคำค้นหายอดนิยม
  const selectTrendingSearch = (term: string) => {
    setSearchTerm(term)
    if (onSearch) {
      onSearch(term)
    } else {
      router.push(`/search?q=${encodeURIComponent(term)}`)
    }
    setShowResults(false)
  }

  // เลือกคลาสตามประเภทของช่องค้นหา
  let inputClass = ""
  let wrapperClass = "relative w-full"

  switch (variant) {
    case "rounded":
      inputClass =
        "pl-10 pr-10 py-2 w-full border border-gray-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      break
    case "animated":
      inputClass =
        "pl-10 pr-10 py-2 w-full border-b-2 border-blue-500 rounded-none text-sm focus:outline-none bg-transparent transition-all duration-300"
      wrapperClass = "relative w-full border-b border-gray-200 hover:border-blue-300 transition-all duration-300"
      break
    case "gradient":
      inputClass =
        "pl-10 pr-10 py-3 w-full border-none rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500 shadow-lg bg-gradient-to-r from-red-50 to-yellow-50 focus:from-white focus:to-white transition-all duration-300"
      break
    default:
      inputClass =
        "pl-10 pr-10 py-2 w-full border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
  }

  return (
    <div className={wrapperClass} ref={wrapperRef}>
      <form onSubmit={handleSearch} className="relative">
        <Search
          className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
            isFocused ? "text-blue-500" : "text-gray-400"
          } transition-colors duration-300`}
          size={18}
        />
        <input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          className={`${inputClass} ${className} ${variant === "gradient" && isFocused ? "shadow-xl" : ""}`}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onFocus={() => {
            setIsFocused(true)
            if (searchTerm.trim().length >= 2) {
              setShowResults(true)
            }
          }}
          autoFocus={autoFocus}
        />
        {searchTerm && (
          <button
            type="button"
            onClick={clearSearch}
            className={`absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-300`}
          >
            <X size={16} />
          </button>
        )}
      </form>

      {/* แสดงผลการค้นหาทันที */}
      {(showResults || (isFocused && showTrending)) && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-xl border border-gray-100 z-50 max-h-96 overflow-y-auto animate-fadeIn">
          {/* แสดงคำค้นหายอดนิยมเมื่อไม่มีคำค้นหา */}
          {searchTerm.trim().length < 2 && showTrending && (
            <div className="p-2">
              <div className="flex items-center px-3 py-2 text-sm font-medium text-gray-500">
                <TrendingUp size={16} className="mr-2 text-blue-500" />
                คำค้นหายอดนิยม
              </div>
              <div className="flex flex-wrap gap-2 p-2">
                {trendingSearches.map((term) => (
                  <button
                    key={term}
                    className="px-3 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-full text-sm transition-colors duration-200"
                    onClick={() => selectTrendingSearch(term)}
                  >
                    {term}
                  </button>
                ))}
              </div>

              {recentSearches.length > 0 && (
                <>
                  <div className="flex items-center px-3 py-2 mt-2 text-sm font-medium text-gray-500">
                    <History size={16} className="mr-2 text-gray-500" />
                    ค้นหาล่าสุด
                  </div>
                  <div className="flex flex-col gap-1 px-2">
                    {recentSearches.map((term) => (
                      <button
                        key={term}
                        className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md text-sm text-left text-gray-700 transition-colors duration-200"
                        onClick={() => selectTrendingSearch(term)}
                      >
                        <Clock size={14} className="mr-2 text-gray-400" />
                        {term}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* แสดงผลการค้นหา */}
          {filteredLotteries.length > 0 ? (
            <>
              {filteredLotteries.map((lottery) => (
                <div
                  key={lottery.id}
                  className="p-3 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors duration-200"
                  onClick={() => {
                    router.push(`/lottery-betting?id=${lottery.id}`)
                    setShowResults(false)
                  }}
                >
                  <div className="font-medium">{lottery.name}</div>
                  <div className="text-sm text-gray-500">
                    {lottery.type} • ออกรางวัล {lottery.drawTime}
                  </div>
                </div>
              ))}
              <div
                className="p-3 text-center text-blue-600 hover:bg-blue-50 cursor-pointer font-medium transition-colors duration-200"
                onClick={() => {
                  router.push(`/search?q=${encodeURIComponent(searchTerm)}`)
                  setShowResults(false)
                }}
              >
                ดูผลการค้นหาทั้งหมด
              </div>
            </>
          ) : (
            searchTerm.trim().length >= 2 && (
              <div className="p-4 text-center text-gray-500">
                ไม่พบรายการหวยที่ตรงกับ "{searchTerm}"
                <div className="mt-2">
                  <Sparkles size={16} className="inline-block mr-1 text-yellow-500" />
                  <span className="text-sm">ลองค้นหาด้วยคำอื่น หรือเลือกจากคำยอดนิยม</span>
                </div>
              </div>
            )
          )}
        </div>
      )}
    </div>
  )
}

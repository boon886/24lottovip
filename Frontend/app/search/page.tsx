"use client"

import { useState, useMemo, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { lotteries } from "@/data/lotteries"
import {
  Search,
  Filter,
  ChevronDown,
  X,
  Frown,
} from "lucide-react"
import Link from "next/link"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import LotteryCard from "@/components/lottery-card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type Lottery = typeof lotteries[0] & { category?: string };

export default function SearchPage() {
  const searchParams = useSearchParams()
  const initialSearchTerm = searchParams?.get("q") || ""
  const initialCategory = searchParams?.get("category") || "all"

  const [searchTerm, setSearchTerm] = useState(initialSearchTerm)
  const [selectedCategories, setSelectedCategories] = useState<string[]>([
    initialCategory,
  ])

  useEffect(() => {
    setSearchTerm(initialSearchTerm)
  }, [initialSearchTerm])

  const handleCategoryChange = (category: string) => {
    setSelectedCategories((prev) => {
      if (category === "all") {
        return ["all"]
      }
      // Allow multi-select, but remove 'all' if a specific category is chosen
      const newCategories = prev.includes("all")
        ? [category]
        : prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
      
      if (newCategories.length === 0) return ["all"];
      return newCategories;
    })
  }

  const categoryInfo = [
    { id: "all", name: "ทั้งหมด" },
    { id: "หวยไทย", name: "หวยไทย" },
    { id: "รัฐบาล", name: "รัฐบาล" },
    { id: "แม่โขง", name: "แม่โขง" },
    { id: "รายวัน", name: "รายวัน" },
    { id: "หวยหุ้น", name: "หวยหุ้น" },
    { id: "หวยหุ้น VIP", name: "หวยหุ้น VIP" },
    { id: "ต่างประเทศ", name: "ต่างประเทศ" },
    { id: "จับยี่กี", name: "จับยี่กี" }, // Assuming Yeekee is a category
  ]

  const filteredLotteries = useMemo(() => {
    return lotteries.filter((lottery: Lottery) => {
      const termMatch =
        searchTerm === "" ||
        lottery.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lottery.type?.toLowerCase().includes(searchTerm.toLowerCase())

      const categoryMatch =
        selectedCategories.includes("all") ||
        selectedCategories.includes(lottery.category || "")

      return termMatch && categoryMatch
    })
  }, [searchTerm, selectedCategories])

  const popularSearches = ["รัฐบาล", "หวยหุ้น", "ลาว", "ฮานอย", "ยี่กี", "ออมสิน", "ธกส."]

  return (
    <div className="bg-gradient-to-b from-gray-50 to-white min-h-screen">
      <div className="container mx-auto py-8 px-4">
        {/* Header Section */}
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 mb-2">
            ค้นหาหวยที่ใช่สำหรับคุณ
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            สำรวจและค้นหาหวยหลากหลายประเภท ทั้งหวยไทย หวยต่างประเทศ และอื่นๆอีกมากมาย
          </p>
        </header>

        {/* Search and Filter Section */}
        <div className="sticky top-12 z-40 bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-6 mb-8 border border-gray-200">
          <div className="flex flex-wrap gap-x-4 gap-y-3 items-center">
            <div className="relative flex-grow min-w-[250px] lg:flex-grow-0 lg:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                type="text"
                placeholder="ค้นหาชื่อหวย..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-10 py-3 h-12 text-base w-full border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-lg"
              />
              {searchTerm && (
                <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8" onClick={() => setSearchTerm('')}>
                  <X className="h-4 w-4 text-gray-500"/>
                </Button>
              )}
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="h-12 text-base justify-between w-full sm:w-auto border-gray-300 rounded-lg">
                  <div className="flex items-center">
                    <Filter className="h-4 w-4 mr-2" />
                    <span>
                      {selectedCategories.includes("all")
                        ? "ทุกประเภท"
                        : selectedCategories.length > 1
                        ? `${selectedCategories.length} ประเภท`
                        : categoryInfo.find(c => c.id === selectedCategories[0])?.name
                      }
                    </span>
                  </div>
                  <ChevronDown className="h-4 w-4 opacity-50" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56">
                <DropdownMenuLabel>เลือกประเภทหวย</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {categoryInfo.map((cat) => (
                  <DropdownMenuCheckboxItem
                    key={cat.id}
                    checked={selectedCategories.includes(cat.id)}
                    onSelect={(e) => e.preventDefault()}
                    onClick={() => handleCategoryChange(cat.id)}
                  >
                    {cat.name}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          
            {/* Popular Searches */}
            <div className="flex gap-2 items-center flex-wrap">
               <span className="text-sm font-medium text-gray-600 shrink-0">ยอดนิยม:</span>
               {popularSearches.map((term) => (
                 <Link key={term} href={`/search?q=${encodeURIComponent(term)}`}>
                   <Badge
                     variant="outline"
                     className="bg-gray-100 hover:bg-gray-200 text-gray-800 border-gray-200 cursor-pointer py-1 px-3 transition-colors"
                   >
                     {term}
                   </Badge>
                 </Link>
               ))}
             </div>
          </div>
        </div>

        {/* Results Section */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">
              ผลการค้นหา
            </h2>
            <span className="text-gray-500 font-medium">
              {filteredLotteries.length} รายการ
            </span>
          </div>

          {filteredLotteries.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredLotteries.map((lottery) => (
                <LotteryCard key={lottery.id} lottery={lottery} />
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center border-2 border-dashed border-gray-200 shadow-none bg-gray-50">
              <div className="flex flex-col items-center gap-4 max-w-md mx-auto">
                <Frown className="h-16 w-16 text-gray-400" />
                <h3 className="text-2xl font-semibold text-gray-800">
                  ไม่พบรายการหวย
                </h3>
                <p className="text-gray-600">
                  ขออภัย ไม่พบรายการหวยที่ตรงกับการค้นหาของคุณ ลองปรับเปลี่ยนคำค้นหาหรือตัวกรอง
                </p>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedCategories(["all"]);
                  }}
                  className="mt-2"
                >
                  ล้างการค้นหาทั้งหมด
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

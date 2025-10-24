"use client"

import { useState } from "react"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, TrendingUp, Flag, Hash } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface SearchFiltersProps {
  onFilterChange: (filter: string) => void
  totalResults: number
}

export default function SearchFilters({ onFilterChange, totalResults }: SearchFiltersProps) {
  const [activeFilter, setActiveFilter] = useState("all")

  const handleFilterChange = (value: string) => {
    setActiveFilter(value)
    onFilterChange(value)
  }

  return (
    <div className="w-full mb-6 animate-fadeIn">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-medium">
          ผลการค้นหา{" "}
          <Badge variant="outline" className="ml-2 bg-blue-500/10 text-blue-400">
            {totalResults}
          </Badge>
        </h2>
      </div>

      <Tabs defaultValue="all" className="w-full" onValueChange={handleFilterChange}>
        <TabsList className="grid grid-cols-3 md:grid-cols-6 bg-blue-900/20 p-1 rounded-xl">
          <TabsTrigger value="all" className="data-[state=active]:bg-blue-600">
            <Search className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">ทั้งหมด</span>
          </TabsTrigger>
          <TabsTrigger value="thai" className="data-[state=active]:bg-blue-600">
            <Flag className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">หวยไทย</span>
          </TabsTrigger>
          <TabsTrigger value="stock" className="data-[state=active]:bg-blue-600">
            <TrendingUp className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">หวยหุ้น</span>
          </TabsTrigger>
          <TabsTrigger value="laos" className="data-[state=active]:bg-blue-600">
            <Flag className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">หวยลาว</span>
          </TabsTrigger>
          <TabsTrigger value="hanoi" className="data-[state=active]:bg-blue-600">
            <Flag className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">หวยฮานอย</span>
          </TabsTrigger>
          <TabsTrigger value="yeekee" className="data-[state=active]:bg-blue-600">
            <Hash className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">จับยี่กี</span>
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="flex flex-wrap gap-2 mt-4">
        <Badge variant="outline" className="bg-blue-500/10 text-blue-400 cursor-pointer hover:bg-blue-500/20">
          #หวยออนไลน์
        </Badge>
        <Badge variant="outline" className="bg-blue-500/10 text-blue-400 cursor-pointer hover:bg-blue-500/20">
          #เลขเด็ด
        </Badge>
        <Badge variant="outline" className="bg-blue-500/10 text-blue-400 cursor-pointer hover:bg-blue-500/20">
          #แทงหวย
        </Badge>
        <Badge variant="outline" className="bg-blue-500/10 text-blue-400 cursor-pointer hover:bg-blue-500/20">
          #หวยรัฐบาล
        </Badge>
      </div>
    </div>
  )
}

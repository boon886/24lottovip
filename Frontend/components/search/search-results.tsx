"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Clock, TrendingUp, Flag, Hash, Search } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"

interface SearchResult {
  id: string
  title: string
  type: string
  category: string
  drawTime: string
  status: "open" | "closed" | "upcoming"
  imageUrl?: string
}

interface SearchResultsProps {
  results: SearchResult[]
  isLoading: boolean
  filter: string
}

export default function SearchResults({ results, isLoading, filter }: SearchResultsProps) {
  const [filteredResults, setFilteredResults] = useState<SearchResult[]>([])
  const [visibleResults, setVisibleResults] = useState<number>(12)

  useEffect(() => {
    if (filter === "all") {
      setFilteredResults(results)
    } else {
      setFilteredResults(results.filter((result) => result.category === filter))
    }
    setVisibleResults(12)
  }, [results, filter])

  const loadMore = () => {
    setVisibleResults((prev) => prev + 12)
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "thai":
        return <Flag className="h-4 w-4 text-blue-400" />
      case "stock":
        return <TrendingUp className="h-4 w-4 text-green-400" />
      case "yeekee":
        return <Hash className="h-4 w-4 text-purple-400" />
      default:
        return <Flag className="h-4 w-4 text-yellow-400" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "open":
        return <Badge className="bg-green-500/20 text-green-400 hover:bg-green-500/30">เปิดรับแทง</Badge>
      case "closed":
        return <Badge className="bg-red-500/20 text-red-400 hover:bg-red-500/30">ปิดรับแทง</Badge>
      case "upcoming":
        return <Badge className="bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30">กำลังจะมาถึง</Badge>
      default:
        return null
    }
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fadeIn">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="bg-blue-900/20 border-blue-800/50 overflow-hidden">
            <CardContent className="p-0">
              <div className="p-4">
                <Skeleton className="h-6 w-3/4 bg-blue-800/30 mb-4" />
                <div className="flex items-center gap-2 mb-3">
                  <Skeleton className="h-4 w-4 rounded-full bg-blue-800/30" />
                  <Skeleton className="h-4 w-1/3 bg-blue-800/30" />
                </div>
                <div className="flex items-center gap-2">
                  <Skeleton className="h-4 w-4 rounded-full bg-blue-800/30" />
                  <Skeleton className="h-4 w-1/2 bg-blue-800/30" />
                </div>
              </div>
              <div className="border-t border-blue-800/50 p-3 flex justify-between items-center">
                <Skeleton className="h-6 w-1/3 bg-blue-800/30" />
                <Skeleton className="h-8 w-1/4 rounded-md bg-blue-800/30" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (filteredResults.length === 0) {
    return (
      <Card className="bg-blue-900/20 border-blue-800/50 p-8 text-center animate-fadeIn">
        <div className="flex flex-col items-center gap-4">
          <Search className="h-12 w-12 text-blue-400 opacity-50" />
          <h3 className="text-xl font-medium text-blue-100">ไม่พบผลการค้นหา</h3>
          <p className="text-blue-300 max-w-md mx-auto">ลองค้นหาด้วยคำค้นอื่น หรือลองเลือกหมวดหมู่อื่นเพื่อดูผลลัพธ์เพิ่มเติม</p>
          <Button variant="outline" className="mt-2 border-blue-500 text-blue-400 hover:bg-blue-500/20">
            ดูหวยทั้งหมด
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredResults.slice(0, visibleResults).map((result) => (
          <Card
            key={result.id}
            className="bg-blue-900/20 border-blue-800/50 overflow-hidden hover:border-blue-600/50 transition-all duration-300"
          >
            <CardContent className="p-0">
              <div className="p-4">
                <h3 className="font-medium text-lg text-blue-100 mb-2">{result.title}</h3>
                <div className="flex items-center gap-2 text-sm text-blue-300 mb-1.5">
                  {getCategoryIcon(result.category)}
                  <span>{result.type}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-blue-300">
                  <Clock className="h-4 w-4 text-blue-400" />
                  <span>{result.drawTime}</span>
                </div>
              </div>
              <div className="border-t border-blue-800/50 p-3 flex justify-between items-center">
                {getStatusBadge(result.status)}
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                  แทงหวย
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredResults.length > visibleResults && (
        <div className="flex justify-center mt-8">
          <Button variant="outline" onClick={loadMore} className="border-blue-500 text-blue-400 hover:bg-blue-500/20">
            โหลดเพิ่มเติม
          </Button>
        </div>
      )}
    </div>
  )
}

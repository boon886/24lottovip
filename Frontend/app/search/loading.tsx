import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent } from "@/components/ui/card"

export default function Loading() {
  return (
    <div className="container mx-auto py-6 px-4">
      {/* ส่วนหัวของหน้าค้นหา (Skeleton) */}
      <Card className="mb-6 overflow-hidden border-0 shadow-lg">
        <div className="h-2 bg-gradient-to-r from-red-500 to-yellow-500"></div>
        <CardContent className="p-6">
          <Skeleton className="h-8 w-2/3 mb-2" />
          <Skeleton className="h-4 w-1/2 mb-4" />
          <Skeleton className="h-10 w-full max-w-md" />
        </CardContent>
      </Card>

      {/* คำค้นหายอดนิยม (Skeleton) */}
      <div className="mb-6">
        <Skeleton className="h-6 w-40 mb-3" />
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-24 rounded-full" />
          ))}
        </div>
      </div>

      {/* แท็บสำหรับกรองหมวดหมู่ (Skeleton) */}
      <Skeleton className="h-12 w-full mb-6 rounded-lg" />

      {/* ผลการค้นหา (Skeleton) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Card key={i} className="overflow-hidden border-0 shadow-md">
            <div className="h-2 bg-gradient-to-r from-gray-200 to-gray-300"></div>
            <CardContent className="p-4">
              <div className="flex justify-between items-start mb-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <Skeleton className="h-4 w-1/2 mb-3" />
              <Skeleton className="h-4 w-2/3 mb-4" />
              <Skeleton className="h-10 w-full rounded-md" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

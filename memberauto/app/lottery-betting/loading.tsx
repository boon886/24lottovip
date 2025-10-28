import { Skeleton } from "@/components/ui/skeleton"

export default function LotteryBettingLoading() {
  return (
    <div className="max-w-7xl mx-auto bg-gradient-to-b from-red-50 to-amber-50 min-h-screen">
      {/* ส่วนหัวหวย */}
      <div className="bg-gradient-to-r from-red-600 to-amber-600 p-3 flex justify-between items-center sticky top-0 z-10 shadow-md">
        <div className="flex items-center">
          <Skeleton className="w-10 h-10 rounded-full" />
          <div className="flex flex-col ml-2">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-3 w-32 mt-1" />
          </div>
        </div>
        <Skeleton className="h-8 w-32 rounded-full" />
      </div>

      {/* ส่วนเนื้อหา */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4">
        {/* ส่วนซ้าย - รายการที่เลือก */}
        <div className="md:col-span-5 bg-white p-4 rounded-xl shadow-lg border border-amber-200">
          <div className="flex justify-between items-center mb-4">
            <Skeleton className="h-6 w-32" />
            <div className="flex space-x-2">
              <Skeleton className="h-8 w-24" />
              <Skeleton className="h-8 w-24" />
            </div>
          </div>

          <div className="text-center py-10 border-2 border-dashed border-amber-200 rounded-lg bg-amber-50">
            <Skeleton className="h-16 w-16 rounded-full mx-auto mb-4" />
            <Skeleton className="h-6 w-48 mx-auto mb-2" />
            <Skeleton className="h-4 w-64 mx-auto" />
          </div>

          <div className="mt-4 space-y-2">
            <Skeleton className="h-12 w-full rounded-md" />
            <Skeleton className="h-12 w-full rounded-md" />
            <Skeleton className="h-12 w-full mt-4" />
          </div>
        </div>

        {/* ส่วนขวา - ป้อนตัวเลข */}
        <div className="md:col-span-7 bg-white p-4 rounded-xl shadow-lg border border-amber-200">
          <Skeleton className="h-10 w-full mb-6" />

          <div className="grid grid-cols-4 gap-2 mb-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 mb-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>

          <Skeleton className="h-16 w-full mb-6 rounded-xl" />

          <div className="grid grid-cols-3 gap-2 mb-6">
            {Array.from({ length: 12 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    </div>
  )
}

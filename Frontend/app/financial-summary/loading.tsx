import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <div className="space-y-6">
      {/* ส่วนหัว */}
      <Skeleton className="h-32 w-full rounded-xl" />

      {/* ส่วนแสดงรางวัลล่าสุด */}
      <Skeleton className="h-64 w-full rounded-lg" />

      {/* บัตรสรุปข้อมูลสำคัญ */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Skeleton className="h-28 w-full rounded-lg" />
        <Skeleton className="h-28 w-full rounded-lg" />
        <Skeleton className="h-28 w-full rounded-lg" />
        <Skeleton className="h-28 w-full rounded-lg" />
      </div>

      {/* การแจ้งเตือนสำคัญ */}
      <Skeleton className="h-48 w-full rounded-lg" />

      {/* กราฟแนวโน้มยอดเงินและโอกาสชนะ */}
      <div className="grid gap-6 md:grid-cols-2">
        <Skeleton className="h-80 w-full rounded-lg" />
        <Skeleton className="h-80 w-full rounded-lg" />
      </div>

      {/* กราฟรายรับ-รายจ่ายและผลตอบแทนการลงทุน */}
      <div className="grid gap-6 md:grid-cols-2">
        <Skeleton className="h-80 w-full rounded-lg" />
        <Skeleton className="h-80 w-full rounded-lg" />
      </div>

      {/* แหล่งที่มาของรายได้และการฝาก/ถอน */}
      <div className="grid gap-6 md:grid-cols-7">
        <Skeleton className="h-80 w-full md:col-span-3 rounded-lg" />
        <Skeleton className="h-80 w-full md:col-span-4 rounded-lg" />
      </div>

      {/* ประวัติธุรกรรม */}
      <Skeleton className="h-96 w-full rounded-lg" />

      {/* ส่วนโปรโมชั่นและโบนัส */}
      <Skeleton className="h-64 w-full rounded-lg" />
    </div>
  )
}

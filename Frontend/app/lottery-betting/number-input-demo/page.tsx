import { NumberInputDemo } from "@/components/lottery/number-input-demo"

export default function NumberInputDemoPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">ตัวอย่างช่องป้อนตัวเลขหวย</h1>
          <p className="text-muted-foreground">ตัวอย่างการใช้งานคอมโพเนนต์ NumberInput สำหรับการป้อนตัวเลขหวย</p>
        </div>
      </div>

      <NumberInputDemo />
    </div>
  )
}

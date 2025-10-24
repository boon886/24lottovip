import { OtherBettingOptions } from "@/components/lottery/other-betting-options"
import { Breadcrumb } from "@/components/breadcrumb"
import { PageHeader } from "@/components/page-header"
import { BackButton } from "@/components/back-button"

export default function OtherOptionsPage() {
  return (
    <div className="container mx-auto px-4 py-6">
      <Breadcrumb
        items={[
          { label: "หน้าหลัก", href: "/" },
          { label: "แทงหวย", href: "/lottery-betting" },
          { label: "ตัวเลือกอื่นๆ", href: "/lottery-betting/other-options" },
        ]}
      />

      <div className="flex items-center mb-6">
        <BackButton href="/lottery-betting" />
        <PageHeader title="ตัวเลือกอื่นๆ" className="ml-2" />
      </div>

      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <OtherBettingOptions />
      </div>
    </div>
  )
}

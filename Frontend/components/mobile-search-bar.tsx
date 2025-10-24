"use client"

import SearchInput from "@/components/search-input"

export default function MobileSearchBar() {
  return (
    <div className="fixed top-0 left-0 right-0 bg-white p-3 shadow-md z-40">
      <SearchInput variant="rounded" placeholder="ค้นหาหวยที่คุณต้องการ..." />
    </div>
  )
}

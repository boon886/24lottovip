"use client"

import { useState, useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import LotteryCard from "@/components/lottery-card"
import type { Lottery } from "@/types/lottery"
import SearchInput from "@/components/search-input"

interface LotteryListProps {
  lotteries: Lottery[]
  initialSearchTerm?: string
}

export default function LotteryList({ lotteries, initialSearchTerm = "" }: LotteryListProps) {
  const [searchTerm, setSearchTerm] = useState(initialSearchTerm)
  const [filteredLotteries, setFilteredLotteries] = useState(lotteries)

  // ฟังก์ชันกรองรายการหวยตามคำค้นหา
  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredLotteries(lotteries)
    } else {
      const filtered = lotteries.filter(
        (lottery) =>
          lottery.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          lottery.type.toLowerCase().includes(searchTerm.toLowerCase()),
      )
      setFilteredLotteries(filtered)
    }
  }, [searchTerm, lotteries])

  // กลุ่มหวยตามประเภท
  const thaiLotteries = filteredLotteries.filter(
    (lottery) => lottery.name.includes("รัฐบาลไทย") || lottery.name.includes("ออมสิน") || lottery.name.includes("ธกส"),
  )

  const internationalLotteries = filteredLotteries.filter(
    (lottery) =>
      lottery.name.includes("นิเคอิ") ||
      lottery.name.includes("เวียดนาม") ||
      lottery.name.includes("จีน") ||
      lottery.name.includes("ฮั่งเส็ง") ||
      lottery.name.includes("ไต้หวัน") ||
      lottery.name.includes("เกาหลี") ||
      lottery.name.includes("สิงค์โปร์") ||
      lottery.name.includes("อินเดีย") ||
      lottery.name.includes("เยอรมัน") ||
      lottery.name.includes("อังกฤษ") ||
      lottery.name.includes("รัสเซีย") ||
      lottery.name.includes("ดาวโจนส์") ||
      lottery.name.includes("อียิปต์"),
  )

  const laoLotteries = filteredLotteries.filter((lottery) => lottery.name.includes("ลาว"))

  const hanoiLotteries = filteredLotteries.filter((lottery) => lottery.name.includes("ฮานอย"))

  const mekongLotteries = filteredLotteries.filter((lottery) => lottery.name.includes("แม่โขง"))

  // ฟังก์ชันจัดการการค้นหา
  const handleSearch = (term: string) => {
    setSearchTerm(term)
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white text-center mb-8">รายการหวยทั้งหมด</h1>

      {/* เพิ่มช่องค้นหาในหน้ารายการหวย */}
      <div className="w-full max-w-md mx-auto mb-6">
        <SearchInput
          variant="default"
          initialValue={searchTerm}
          onSearch={handleSearch}
          autoFocus={initialSearchTerm !== ""}
        />
      </div>

      {/* แสดงผลลัพธ์การค้นหา */}
      {searchTerm && (
        <div className="mb-4 p-3 bg-blue-900/50 rounded-lg text-center text-white">
          ผลการค้นหา: <span className="font-bold">"{searchTerm}"</span> ({filteredLotteries.length} รายการ)
        </div>
      )}

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid grid-cols-3 md:grid-cols-6 bg-[#162942] p-1 rounded-lg mb-6">
          <TabsTrigger value="all" className="text-white data-[state=active]:bg-[#243a5a]">
            ทั้งหมด
          </TabsTrigger>
          <TabsTrigger value="thai" className="text-white data-[state=active]:bg-[#243a5a]">
            หวยไทย
          </TabsTrigger>
          <TabsTrigger value="international" className="text-white data-[state=active]:bg-[#243a5a]">
            หวยหุ้น
          </TabsTrigger>
          <TabsTrigger value="lao" className="text-white data-[state=active]:bg-[#243a5a]">
            หวยลาว
          </TabsTrigger>
          <TabsTrigger value="hanoi" className="text-white data-[state=active]:bg-[#243a5a]">
            หวยฮานอย
          </TabsTrigger>
          <TabsTrigger value="mekong" className="text-white data-[state=active]:bg-[#243a5a]">
            หวยแม่โขง
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-0">
          {filteredLotteries.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredLotteries.map((lottery) => (
                <LotteryCard key={lottery.id} lottery={lottery} />
              ))}
            </div>
          ) : (
            <div className="text-center py-10 text-white">
              <p className="text-xl">ไม่พบรายการหวยที่ตรงกับคำค้นหา</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="thai" className="mt-0">
          {thaiLotteries.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {thaiLotteries.map((lottery) => (
                <LotteryCard key={lottery.id} lottery={lottery} />
              ))}
            </div>
          ) : (
            <div className="text-center py-10 text-white">
              <p className="text-xl">ไม่พบรายการหวยไทยที่ตรงกับคำค้นหา</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="international" className="mt-0">
          {internationalLotteries.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {internationalLotteries.map((lottery) => (
                <LotteryCard key={lottery.id} lottery={lottery} />
              ))}
            </div>
          ) : (
            <div className="text-center py-10 text-white">
              <p className="text-xl">ไม่พบรายการหวยหุ้นที่ตรงกับคำค้นหา</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="lao" className="mt-0">
          {laoLotteries.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {laoLotteries.map((lottery) => (
                <LotteryCard key={lottery.id} lottery={lottery} />
              ))}
            </div>
          ) : (
            <div className="text-center py-10 text-white">
              <p className="text-xl">ไม่พบรายการหวยลาวที่ตรงกับคำค้นหา</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="hanoi" className="mt-0">
          {hanoiLotteries.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {hanoiLotteries.map((lottery) => (
                <LotteryCard key={lottery.id} lottery={lottery} />
              ))}
            </div>
          ) : (
            <div className="text-center py-10 text-white">
              <p className="text-xl">ไม่พบรายการหวยฮานอยที่ตรงกับคำค้นหา</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="mekong" className="mt-0">
          {mekongLotteries.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {mekongLotteries.map((lottery) => (
                <LotteryCard key={lottery.id} lottery={lottery} />
              ))}
            </div>
          ) : (
            <div className="text-center py-10 text-white">
              <p className="text-xl">ไม่พบรายการหวยแม่โขงที่ตรงกับคำค้นหา</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";
import { Search, Clock, TrendingUp, Star } from "lucide-react";
import Image from "next/image";
import { lotteries } from "@/data/lotteries";
import type { Lottery } from "@/types/lottery";

export default function LotteryPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  // จัดกลุ่มหวยตาม category
  const categories = Array.from(new Set(lotteries.map((l) => l.category)));

  // กรองหวยตาม search query และ category
  const filteredLotteries = lotteries.filter((lottery) => {
    const matchesSearch = lottery.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" || lottery.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // จำนวนหวยในแต่ละ category
  const lotteryCounts = categories.reduce((acc, category) => {
    acc[category] = lotteries.filter((l) => l.category === category).length;
    return acc;
  }, {} as Record<string, number>);

  const handleSelectLottery = (lottery: Lottery) => {
    // Navigate to betting page with lottery info
    router.push(
      `/lottery-betting?id=${lottery.id}&type=${encodeURIComponent(
        lottery.category
      )}&round=${new Date().getTime()}`
    );
  };

  const handleSearch = (value: string) => {
    setSearchQuery(value);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 via-white to-zinc-50 dark:from-zinc-900 dark:via-zinc-950 dark:to-zinc-900">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            เลือกหวยที่ต้องการ
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 text-lg">
            เลือกหวยที่คุณต้องการแทง
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-6 max-w-2xl mx-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400 w-5 h-5" />
            <Input
              type="text"
              placeholder="ค้นหาหวย..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-10 h-12 text-lg"
            />
          </div>
        </div>

        {/* Category Tabs */}
        <Tabs
          value={selectedCategory}
          onValueChange={setSelectedCategory}
          className="mb-8"
        >
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-2 h-auto p-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl">
            <TabsTrigger
              value="all"
              className="data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-700"
            >
              ทั้งหมด ({lotteries.length})
            </TabsTrigger>
            {categories.map((category) => (
              <TabsTrigger
                key={category}
                value={category}
                className="data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-700"
              >
                {category} ({lotteryCounts[category]})
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={selectedCategory} className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredLotteries.map((lottery) => (
                <Card
                  key={lottery.id}
                  className="group hover:shadow-lg transition-all duration-300 cursor-pointer hover:scale-105 hover:border-blue-500 dark:hover:border-blue-400"
                  onClick={() => handleSelectLottery(lottery)}
                >
                  <CardContent className="p-6">
                    <div className="flex flex-col items-center text-center space-y-4">
                      {/* Flag Image */}
                      <div className="relative w-20 h-20 rounded-full overflow-hidden bg-white shadow-lg group-hover:shadow-xl transition-shadow">
                        <Image
                          src={lottery.image}
                          alt={lottery.name}
                          fill
                          className="object-cover"
                          sizes="80px"
                        />
                      </div>

                      {/* Lottery Name */}
                      <div>
                        <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-50 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {lottery.name}
                        </h3>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                          {lottery.category}
                        </p>
                      </div>

                      {/* Payout Info */}
                      <div className="w-full bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg p-3">
                        <div className="flex items-center justify-center gap-2 text-zinc-700 dark:text-zinc-300">
                          <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                          <span className="text-sm font-medium">
                            อัตราจ่าย: {lottery.payout}
                          </span>
                        </div>
                      </div>

                      {/* VIP Badge */}
                      {lottery.payout.includes("950") && (
                        <div className="flex items-center gap-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400 px-3 py-1 rounded-full">
                          <Star className="w-4 h-4 fill-current" />
                          <span className="text-xs font-semibold">VIP</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Empty State */}
            {filteredLotteries.length === 0 && (
              <div className="text-center py-12">
                <p className="text-zinc-500 dark:text-zinc-400 text-lg">
                  ไม่พบหวยที่ค้นหา
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

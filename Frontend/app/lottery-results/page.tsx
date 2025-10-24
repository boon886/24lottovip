"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { LotteryResultFilter } from "./result-filter";
import { lotteries as allLotteries } from "@/data/lotteries";
import LotteryResultCard from "@/components/lottery/lottery-result-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Search } from "lucide-react";
import { lotteryService } from "@/services/lottery";
import { AlertCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { usePageSessionKeepAlive } from "@/hooks/useSessionKeepAlive";

// ประเภทข้อมูลสำหรับผลหวย
interface LotteryResult {
  _id: string;
  lottoId: string;
  name:
    | {
        th?: string;
        en?: string;
      }
    | string
    | Array<{
        th?: string;
        en?: string;
      }>;
  closeAt: string;
  status: string;
  result: {
    topThreeDigits?: string;
    lastTwoDigits?: string;
    aw_3up?: string;
    aw_2up?: string;
    aw_2down?: string;
    t3?: string[];
    run1up?: string[];
    run1down?: string[];
    "3บน"?: string;
    "3โต้ด"?: string;
    "2ล่าง"?: string;
    วิ่งบน?: string;
    วิ่งล่าง?: string;
  };
  round?: number;
  detail?: any;
  // ข้อมูลสำหรับ LotteryResultCard
  id: string;
  date: string;
  time?: string;
  cardStatus: "completed" | "drawing" | "open";
  results?: {
    topThreeDigits: string;
    lastTwoDigits: string;
  };
  rating?: number;
  image?: string;
}

// ประเภทข้อมูลสำหรับ categories
interface LotteryCategory {
  _id: string;
  name: {
    th?: string;
    en?: string;
  };
  sortOrder?: number;
  itemsCount: number;
  items: any[];
}

export default function LotteryResultsPage() {
  // Auth และ Session Keep Alive
  const { isAuthenticated, authLoading } = useAuth();
  const { performRefresh: refreshResultsSession } = usePageSessionKeepAlive({
    refreshInterval: 3 * 60 * 1000, // 3 minutes
    enabled: isAuthenticated,
    pageName: "lottery-results",
  });

  const [filteredResults, setFilteredResults] = useState<LotteryResult[]>([]);
  const [allResults, setAllResults] = useState<LotteryResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<LotteryCategory[]>([]);
  const [categoryOrder, setCategoryOrder] = useState<string[]>([]);

  // ดึงข้อมูล categories จาก API
  const fetchCategories = useCallback(async () => {
    try {
      console.log("🔍 Fetching lottery categories...");
      const categoriesData = await lotteryService.getLotteryCategories();

      console.log("📦 Categories data:", categoriesData);

      // สร้าง categoryOrder array จากข้อมูลที่ได้
      const orderArray = categoriesData.map(
        (category: LotteryCategory) =>
          category.name?.th || category.name?.en || "ไม่ระบุ"
      );

      console.log("📋 Category order array:", orderArray);

      setCategories(categoriesData);
      setCategoryOrder(orderArray);
    } catch (err) {
      console.error("❌ Error fetching categories:", err);

      // Fallback: ใช้ข้อมูล default ถ้า API ไม่ทำงาน
      const fallbackCategories = [
        "หวยรัฐบาลไทย",
        "หุ้น VIP",
        "หวยต่างประเทศ",
        "หวยหุ้น",
        "หวยรายวัน",
        "หวยแม่โขง",
        "หวยคริปโต",
      ];

      setCategoryOrder(fallbackCategories);
      console.log("🔄 Using fallback categories:", fallbackCategories);
    }
  }, []);

  // ดึงข้อมูลผลหวยจาก API ใหม่
  const fetchLotteryResults = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      console.log("🔍 Fetching lottery results from closed periods API...");

      // ใช้ API ใหม่ที่ดึงข้อมูลผลหวยที่ปิดแล้ว
      const results = await lotteryService.getClosedLotteryResults();
      console.log("📦 Raw API results:", results);
      console.log("📊 Number of results received:", results.length);

      if (results.length === 0) {
        console.log("⚠️ No results received from API");
        setError("ไม่พบผลรางวัลในวันนี้");
        setAllResults([]);
        setFilteredResults([]);
        return;
      }

      // แปลงข้อมูลให้เข้ากับรูปแบบที่ต้องการ
      const transformedResults = results.map((period: any) => {
        const closeDate = new Date(period.closeAt);
        const name =
          period.name?.th || period.name?.en || period.name || "ไม่ระบุชื่อ";
        const result = period.result || {};

        // แปลงผลรางวัลให้เป็นรูปแบบมาตรฐาน
        let topThreeDigits = "000";
        let lastTwoDigits = "00";

        if (result["3บน"]) {
          topThreeDigits = result["3บน"];
        } else if (result.topThreeDigits) {
          topThreeDigits = result.topThreeDigits;
        } else if (result.aw_3up) {
          topThreeDigits = result.aw_3up;
        }

        if (result["2ล่าง"]) {
          lastTwoDigits = result["2ล่าง"];
        } else if (result.lastTwoDigits) {
          lastTwoDigits = result.lastTwoDigits;
        } else if (result.aw_2up) {
          lastTwoDigits = result.aw_2up;
        }

        console.log(
          `📊 Transformed result for ${name}: 3บน=${topThreeDigits}, 2ล่าง=${lastTwoDigits}`
        );

        return {
          _id: period._id,
          lottoId: period.lottoId,
          name: period.name,
          closeAt: period.closeAt,
          status: period.status,
          result: period.result,
          round: period.round,
          detail: period.detail,
          // แปลงข้อมูลสำหรับ LotteryResultCard
          id: period._id,
          date: closeDate.toISOString(),
          time: closeDate.toLocaleTimeString("th-TH", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          cardStatus: "completed" as const,
          results: {
            topThreeDigits: topThreeDigits,
            lastTwoDigits: lastTwoDigits,
          },
          rating: 4, // ค่าเริ่มต้น
        };
      });

      console.log("🔄 Transformed results:", transformedResults);
      console.log(
        "📊 Number of transformed results:",
        transformedResults.length
      );
      setAllResults(transformedResults);
      setFilteredResults(transformedResults);
    } catch (error) {
      console.error("❌ Error fetching lottery results:", error);
      setError("เกิดข้อผิดพลาดในการดึงข้อมูลผลรางวัล");
      setAllResults([]);
      setFilteredResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ฟังก์ชันสำหรับดึงข้อมูลผลหวยตามวันที่
  const fetchLotteryResultsByDate = useCallback(async (date: string) => {
    try {
      setIsLoading(true);
      setError(null);

      console.log("🔍 Fetching lottery results for date:", date);

      // ใช้ API ใหม่ที่ดึงข้อมูลตามวันที่
      const results = await lotteryService.getClosedLotteryResultsByDate(date);
      console.log("📦 Raw API results for date:", results);

      // แปลงข้อมูลให้เข้ากับโครงสร้างที่ต้องการ
      const transformedResults = results.map((period: any) => {
        // Parse name field ที่อาจเป็น string, object, หรือ array ของ objects
        let name = "ไม่ระบุชื่อ";
        if (typeof period.name === "string") {
          name = period.name;
        } else if (Array.isArray(period.name)) {
          // กรณีที่เป็น array ของ objects เช่น [{ th: "...", en: "..." }]
          const firstItem = period.name[0];
          if (firstItem && typeof firstItem === "object") {
            name = firstItem.th || firstItem.en || "ไม่ระบุชื่อ";
          } else if (typeof firstItem === "string") {
            name = firstItem;
          }
        } else if (period.name && typeof period.name === "object") {
          // กรณีที่เป็น object เดียว เช่น { th: "...", en: "..." }
          name = period.name.th || period.name.en || "ไม่ระบุชื่อ";
        }

        const closeDate = new Date(period.closeAt);

        // แปลงผลรางวัลให้เป็นรูปแบบที่แสดงได้
        const result = period.result || {};

        // แปลงผลรางวัลจากรูปแบบ API (3บน, 3โต้ด, 2ล่าง) เป็นรูปแบบที่ต้องการ
        let topThreeDigits = "000";
        let lastTwoDigits = "00";

        if (result["3บน"]) {
          topThreeDigits = result["3บน"];
        } else if (result.topThreeDigits) {
          topThreeDigits = result.topThreeDigits;
        } else if (result.aw_3up) {
          topThreeDigits = result.aw_3up;
        }

        if (result["2ล่าง"]) {
          lastTwoDigits = result["2ล่าง"];
        } else if (result.lastTwoDigits) {
          lastTwoDigits = result.lastTwoDigits;
        } else if (result.aw_2up) {
          lastTwoDigits = result.aw_2up;
        }

        return {
          _id: period._id,
          lottoId: period.lottoId,
          name: period.name,
          closeAt: period.closeAt,
          status: period.status,
          result: period.result,
          round: period.round,
          detail: period.detail,
          // แปลงข้อมูลสำหรับ LotteryResultCard
          id: period._id,
          date: closeDate.toISOString(),
          time: closeDate.toLocaleTimeString("th-TH", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          cardStatus: "completed" as const,
          results: {
            topThreeDigits: topThreeDigits,
            lastTwoDigits: lastTwoDigits,
          },
          rating: 4, // ค่าเริ่มต้น
        };
      });

      console.log("🔄 Transformed results for date:", transformedResults);
      setAllResults(transformedResults);
      setFilteredResults(transformedResults);
    } catch (err) {
      console.error("❌ Error fetching lottery results by date:", err);
      setError("ไม่สามารถดึงข้อมูลผลหวยตามวันที่ได้");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // ดึงข้อมูล categories ก่อน
    fetchCategories().then(() => {
      // จากนั้นดึงข้อมูลผลหวย
      fetchLotteryResults();
    });
  }, [fetchCategories, fetchLotteryResults]);

  const handleFilterChange = useCallback(
    (filters: any) => {
      setIsLoading(true);
      console.log("Applying filters:", filters);

      // กรองข้อมูลตามเงื่อนไข
      setTimeout(() => {
        let results = allResults;

        if (filters.lottery && filters.lottery !== "all") {
          results = results.filter(
            (r) => String(r.lottoId) === String(filters.lottery)
          );
        }

        if (filters.date) {
          results = results.filter((r) => {
            const resultDate = new Date(r.closeAt);
            const filterDate = filters.date as Date;
            return (
              resultDate.getDate() === filterDate.getDate() &&
              resultDate.getMonth() === filterDate.getMonth() &&
              resultDate.getFullYear() === filterDate.getFullYear()
            );
          });
        }

        setFilteredResults(results);
        setIsLoading(false);
        console.log("Filtered results count:", results.length);
      }, 300);
    },
    [allResults]
  );

  const handleResetFilters = useCallback(() => {
    setIsLoading(true);
    setTimeout(() => {
      setFilteredResults(allResults);
      setIsLoading(false);
    }, 300);
  }, [allResults]);

  const handleViewDetail = (lottery: any) => {
    // ในอนาคตจะนำทางไปยังหน้ารายละเอียด
    console.log("View details for:", lottery.name);
  };

  const handleBet = (lottery: any) => {
    // ในอนาคตจะนำทางไปยังหน้าแทงหวย
    console.log("Bet on:", lottery.name);
  };

  // ฟังก์ชันสำหรับได้รับชื่อหมวดหมู่จากผลหวย
  const getCategoryName = (result: LotteryResult): string => {
    // Parse name field ที่อาจเป็น string, object, หรือ array ของ objects
    let name = "";
    if (typeof result.name === "string") {
      name = result.name;
    } else if (Array.isArray(result.name)) {
      // กรณีที่เป็น array ของ objects เช่น [{ th: "...", en: "..." }]
      const firstItem = result.name[0];
      if (firstItem && typeof firstItem === "object") {
        name = firstItem.th || firstItem.en || "";
      } else if (typeof firstItem === "string") {
        name = firstItem;
      }
    } else if (result.name && typeof result.name === "object") {
      // กรณีที่เป็น object เดียว เช่น { th: "...", en: "..." }
      name = result.name.th || result.name.en || "";
    }

    // แยกหมวดหมู่ตามชื่อหวยจริงจาก lotto_periods
    if (name.includes("ยี่กี")) {
      return "หวยยี่กี";
    } else if (name.includes("หวยหุ้น")) {
      return "หวยหุ้น";
    } else if (name.includes("หวยลาว") || name.includes("ลาว")) {
      return "หวยลาว";
    } else if (name.includes("รัฐบาล")) {
      return "หวยรัฐบาล";
    } else if (name.includes("หวยไทย") || name.includes("ไทย")) {
      return "หวยไทย";
    } else if (name.includes("แม่โขง")) {
      return "หวยแม่โขง";
    } else if (name.includes("รายวัน")) {
      return "หวยรายวัน";
    } else if (name.includes("ต่างประเทศ") || name.includes("ต่างชาติ")) {
      return "หวยต่างประเทศ";
    } else {
      return "อื่น ๆ";
    }
  };

  // ฟังก์ชันดึงชื่อหวยสำหรับแสดงผล
  const getDisplayName = (result: LotteryResult): string => {
    if (typeof result.name === "string") {
      return result.name;
    } else if (Array.isArray(result.name)) {
      const firstItem = result.name[0];
      if (firstItem && typeof firstItem === "object") {
        return firstItem.th || firstItem.en || "ไม่ระบุชื่อ";
      } else if (typeof firstItem === "string") {
        return firstItem;
      }
    } else if (result.name && typeof result.name === "object") {
      return result.name.th || result.name.en || "ไม่ระบุชื่อ";
    }
    return "ไม่ระบุชื่อ";
  };

  const groupedResults = useMemo(() => {
    console.log(
      "🔍 Grouping results, filteredResults count:",
      filteredResults.length
    );
    console.log("📋 Using category order:", categoryOrder);

    const groups = filteredResults.reduce((acc, result) => {
      // กำหนดหมวดหมู่ตามชื่อหวย
      let category = "อื่น ๆ";

      // Parse name field ที่อาจเป็น string, object, หรือ array ของ objects
      let name = "";
      if (typeof result.name === "string") {
        name = result.name;
      } else if (Array.isArray(result.name)) {
        // กรณีที่เป็น array ของ objects เช่น [{ th: "...", en: "..." }]
        const firstItem = result.name[0];
        if (firstItem && typeof firstItem === "object") {
          name = firstItem.th || firstItem.en || "";
        } else if (typeof firstItem === "string") {
          name = firstItem;
        }
      } else if (result.name && typeof result.name === "object") {
        // กรณีที่เป็น object เดียว เช่น { th: "...", en: "..." }
        name = result.name.th || result.name.en || "";
      }

      // แยกหมวดหมู่ตามชื่อหวยจริงจาก lotto_periods
      if (name.includes("ยี่กี")) {
        category = "หวยยี่กี";
      } else if (name.includes("หวยหุ้น")) {
        category = "หวยหุ้น";
      } else if (name.includes("หวยลาว") || name.includes("ลาว")) {
        category = "หวยลาว";
      } else if (name.includes("รัฐบาล")) {
        category = "หวยรัฐบาล";
      } else if (name.includes("หวยไทย") || name.includes("ไทย")) {
        category = "หวยไทย";
      } else if (name.includes("แม่โขง")) {
        category = "หวยแม่โขง";
      } else if (name.includes("รายวัน")) {
        category = "หวยรายวัน";
      } else if (name.includes("ต่างประเทศ") || name.includes("ต่างชาติ")) {
        category = "หวยต่างประเทศ";
      }

      console.log(`🏷️ แยกหมวดหมู่: "${name}" -> "${category}"`);

      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(result);
      return acc;
    }, {} as Record<string, LotteryResult[]>);

    console.log("📊 Groups created:", Object.keys(groups));
    console.log(
      "📊 Groups with data:",
      Object.entries(groups).map(([key, value]) => `${key}: ${value.length}`)
    );

    // เรียงลำดับหมวดหมู่ตาม categoryOrder ที่ได้จาก API
    return Object.keys(groups)
      .sort((a, b) => {
        const indexA = categoryOrder.indexOf(a);
        const indexB = categoryOrder.indexOf(b);
        if (indexA === -1) return 1;
        if (indexB === -1) return -1;
        return indexA - indexB;
      })
      .reduce((acc, key) => {
        acc[key] = groups[key];
        return acc;
      }, {} as Record<string, LotteryResult[]>);
  }, [filteredResults, categoryOrder]);

  // Debug log สำหรับการแสดงผล
  useEffect(() => {
    console.log(
      "🎯 Rendering results, filteredResults count:",
      filteredResults.length
    );
    console.log("🎯 Grouped results keys:", Object.keys(groupedResults));
    console.log("🎯 Category order:", categoryOrder);
  }, [filteredResults, groupedResults, categoryOrder]);

  const renderSkeleton = () => (
    <div className="space-y-8">
      {categoryOrder.slice(0, 3).map((category) => (
        <div key={category}>
          <Skeleton className="h-8 w-1/4 mb-4" />
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="h-40 w-full rounded-lg" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="container mx-auto py-6 px-4">
      <div className="text-center mb-6">
        <h1 className="text-3xl font-bold tracking-tight">ตรวจผลรางวัล</h1>
        <p className="text-muted-foreground mt-2">
          ค้นหาและตรวจสอบผลรางวัลหวยย้อนหลังทั้งหมดได้ที่นี่
        </p>
      </div>

      {error && (
        <Alert className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>แจ้งเตือน</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <LotteryResultFilter
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      {isLoading ? (
        renderSkeleton()
      ) : filteredResults.length > 0 ? (
        <div className="space-y-8">
          {Object.entries(groupedResults).map(([category, results]) => {
            return (
              <div key={category}>
                <h2 className="text-2xl font-bold tracking-tight mb-4">
                  {category}
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {results.map((result) => {
                    // แปลงข้อมูลให้เข้ากับ LotteryResultCard interface
                    const displayName = getDisplayName(result);

                    const cardData = {
                      id: result.id,
                      name: displayName,
                      image: result.image || "/images/default-lottery.png",
                      status: result.cardStatus,
                      date: result.date,
                      time: result.time,
                      results: result.results,
                      rating: result.rating,
                    };

                    return (
                      <LotteryResultCard
                        key={result._id}
                        lottery={cardData}
                        onViewDetail={handleViewDetail}
                        onBet={handleBet}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Alert className="mt-6">
          <Search className="h-4 w-4" />
          <AlertTitle>ไม่พบผลรางวัล</AlertTitle>
          <AlertDescription>
            ไม่พบผลรางวัลที่ตรงกับเงื่อนไขการค้นหาของคุณ
            ลองเปลี่ยนเงื่อนไขการค้นหาแล้วลองอีกครั้ง
          </AlertDescription>
        </Alert>
      )}
    </div>
  );

  // ฟังก์ชันแสดงเนื้อหาหลัก
  const renderMainContent = () => {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-center mb-8 text-blue-800">
          ผลรางวัลล่าสุด
        </h1>

        <LotteryResultFilter
          onFilterChange={handleFilterChange}
          onReset={handleResetFilters}
        />

        {isLoading ? (
          <div className="space-y-4 mt-8">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </div>
        ) : error ? (
          <Alert className="mt-6">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>เกิดข้อผิดพลาด</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : filteredResults.length > 0 ? (
          <div className="mt-8">
            {categoryOrder.map((categoryName, categoryIndex) => {
              const categoryResults = filteredResults.filter((result) =>
                getCategoryName(result).includes(categoryName)
              );

              if (categoryResults.length === 0) return null;

              return (
                <div key={categoryIndex} className="mb-12">
                  <h2 className="text-2xl font-bold mb-6 text-blue-700 border-b-2 border-blue-200 pb-2">
                    {categoryName}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {categoryResults.map((result, index) => {
                      console.log(`Rendering result ${index}:`, result);

                      const displayName = getDisplayName(result);
                      const cardData = {
                        id: result.id,
                        name: displayName,
                        image: result.image || "/images/default-lottery.png",
                        status: result.cardStatus,
                        date: result.date,
                        time: result.time,
                        results: result.results,
                        rating: result.rating,
                      };

                      return (
                        <LotteryResultCard
                          key={`${result.id}-${index}`}
                          lottery={cardData}
                          onViewDetail={handleViewDetail}
                          onBet={handleBet}
                        />
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <Alert className="mt-6">
            <Search className="h-4 w-4" />
            <AlertTitle>ไม่พบผลรางวัล</AlertTitle>
            <AlertDescription>
              ไม่พบผลรางวัลที่ตรงกับเงื่อนไขการค้นหาของคุณ
              ลองเปลี่ยนเงื่อนไขการค้นหาแล้วลองอีกครั้ง
            </AlertDescription>
          </Alert>
        )}
      </div>
    );
  };

  // แสดง loading state ระหว่างตรวจสอบ authentication
  if (authLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">กำลังตรวจสอบการเข้าสู่ระบบ...</p>
        </div>
      </div>
    );
  }

  // แสดงข้อความแจ้งหากไม่ได้ authenticated
  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Alert className="mt-6">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>กรุณาเข้าสู่ระบบ</AlertTitle>
          <AlertDescription>
            คุณต้องเข้าสู่ระบบก่อนจึงจะสามารถดูผลรางวัลได้
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // แสดงเนื้อหาหลักเมื่อ authenticated แล้ว
  return renderMainContent();
}

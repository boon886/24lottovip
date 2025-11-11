"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Calendar, 
  Clock, 
  Trophy, 
  Loader2, 
  RefreshCw,
  ArrowRight,
  CheckCircle,
  XCircle
} from "lucide-react";
import { cn } from "@/lib/utils";
import { buildApiUrl } from "@/utils/apiConfig";

interface LotteryPeriod {
  _id: string;
  lottoId: string;
  name: string | { th?: string; en?: string };
  closeAt: string;
  status: "open" | "closed";
  result?: {
    "3บน"?: string;
    "3โต้ด"?: string;
    "2ล่าง"?: string;
    วิ่งบน?: string;
    วิ่งล่าง?: string;
    [key: string]: any;
  };
  day_rounds?: string;
}

export default function Home() {
  const router = useRouter();
  const [periods, setPeriods] = useState<LotteryPeriod[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  // ดึงวันที่ปัจจุบันในรูปแบบ YYYY-MM-DD
  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // ดึงข้อมูล periods
  const fetchPeriods = async (date?: string) => {
    try {
      setIsLoading(true);
      setError(null);

      const targetDate = date || getTodayDate();
      const url = date 
        ? buildApiUrl(`/lottery/periods/date/${targetDate}`)
        : buildApiUrl('/lottery/periods');

      console.log('🔍 Fetching periods from:', url);

      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('📦 Periods data received:', data);

      setPeriods(Array.isArray(data) ? data : []);
      setSelectedDate(targetDate);
    } catch (err: any) {
      console.error('❌ Error fetching periods:', err);
      setError(err.message || 'เกิดข้อผิดพลาดในการดึงข้อมูล');
      setPeriods([]);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPeriods();
  }, []);

  // จัดรูปแบบชื่อหวย
  const getLotteryName = (name: string | { th?: string; en?: string } | undefined): string => {
    if (!name) return "ไม่ระบุ";
    if (typeof name === "string") return name;
    if (typeof name === "object") {
      return name.th || name.en || "ไม่ระบุ";
    }
    return "ไม่ระบุ";
  };

  // จัดรูปแบบวันที่
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleString("th-TH", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateString;
    }
  };

  // จัดรูปแบบเวลา
  const formatTime = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleString("th-TH", {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateString;
    }
  };

  // จัดรูปแบบวันที่สำหรับ input
  const formatDateForInput = (dateString: string) => {
    return dateString; // YYYY-MM-DD format
  };

  // จัดกลุ่ม periods ตาม lottoId
  const groupedPeriods = periods.reduce((acc, period) => {
    const lottoId = period.lottoId?.toString() || "unknown";
    if (!acc[lottoId]) {
      acc[lottoId] = [];
    }
    acc[lottoId].push(period);
    return acc;
  }, {} as Record<string, LotteryPeriod[]>);

  // นับจำนวน periods ตาม status
  const openCount = periods.filter(p => p.status === "open").length;
  const closedCount = periods.filter(p => p.status === "closed").length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-4 md:py-8 px-4 md:px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
                <Trophy className="h-6 w-6 md:h-8 md:w-8 text-yellow-500" />
                รายการหวยประจำวัน
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                ข้อมูลหวยแต่ละวันจาก lotto_periods
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsRefreshing(true);
                fetchPeriods(selectedDate);
              }}
              disabled={isLoading || isRefreshing}
              className="border-blue-200 text-blue-600 hover:bg-blue-50"
            >
              <RefreshCw
                className={cn("h-4 w-4 mr-2", (isLoading || isRefreshing) && "animate-spin")}
              />
              รีเฟรช
            </Button>
          </div>

          {/* Date Selector */}
          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-500" />
              <label htmlFor="date-select" className="text-sm font-medium text-gray-700">
                เลือกวันที่:
              </label>
            </div>
            <input
              id="date-select"
              type="date"
              value={selectedDate || getTodayDate()}
              onChange={(e) => {
                const date = e.target.value;
                if (date) {
                  fetchPeriods(date);
                }
              }}
              max={getTodayDate()}
              className="px-4 py-2 border border-blue-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white shadow-sm"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchPeriods(getTodayDate())}
              className="border-blue-200 text-blue-600 hover:bg-blue-50"
            >
              วันนี้
            </Button>
          </div>

          {/* Summary */}
          <div className="flex gap-4 mb-4">
            <Badge className="bg-green-500 text-white px-3 py-1">
              <CheckCircle className="h-3 w-3 mr-1" />
              เปิดรับแทง: {openCount} รอบ
            </Badge>
            <Badge className="bg-gray-500 text-white px-3 py-1">
              <XCircle className="h-3 w-3 mr-1" />
              ปิดแล้ว: {closedCount} รอบ
            </Badge>
            <Badge className="bg-blue-500 text-white px-3 py-1">
              รวมทั้งหมด: {periods.length} รอบ
            </Badge>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            <span className="ml-3 text-gray-600">กำลังโหลดข้อมูล...</span>
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-6 text-center">
              <XCircle className="h-12 w-12 mx-auto mb-4 text-red-500" />
              <p className="text-red-700 font-medium">{error}</p>
              <Button
                variant="outline"
                className="mt-4 border-red-200 text-red-600 hover:bg-red-50"
                onClick={() => fetchPeriods(selectedDate)}
              >
                ลองอีกครั้ง
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Periods List */}
        {!isLoading && !error && (
          <>
            {periods.length === 0 ? (
              <Card className="border-blue-200 bg-white">
                <CardContent className="p-12 text-center">
                  <Calendar className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-500 text-lg font-medium mb-2">
                    ไม่พบข้อมูลหวยสำหรับวันที่เลือก
                  </p>
                  <p className="text-gray-400 text-sm">
                    กรุณาเลือกวันที่อื่นหรือลองอีกครั้งในภายหลัง
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {Object.entries(groupedPeriods).map(([lottoId, lottoPeriods]) => (
                  <Card
                    key={lottoId}
                    className="border-2 border-blue-200 shadow-md hover:shadow-lg transition-shadow"
                  >
                    <CardHeader>
                      <CardTitle className="text-lg font-bold text-gray-800">
                        {getLotteryName(lottoPeriods[0]?.name)}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {lottoPeriods.map((period) => (
                          <div
                            key={period._id}
                            className={cn(
                              "p-4 rounded-lg border-2 transition-all",
                              period.status === "open"
                                ? "border-green-300 bg-green-50 hover:bg-green-100"
                                : "border-gray-300 bg-gray-50 hover:bg-gray-100"
                            )}
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  {period.status === "open" ? (
                                    <Badge className="bg-green-500 text-white">
                                      <Clock className="h-3 w-3 mr-1" />
                                      เปิดรับแทง
                                    </Badge>
                                  ) : (
                                    <Badge className="bg-gray-500 text-white">
                                      <CheckCircle className="h-3 w-3 mr-1" />
                                      ปิดแล้ว
                                    </Badge>
                                  )}
                                  <span className="text-xs text-gray-500 font-mono bg-gray-100 px-2 py-0.5 rounded">
                                    #{period._id.slice(-6)}
                                  </span>
                                </div>

                                <div className="space-y-1">
                                  <div className="flex items-center gap-2 text-sm text-gray-600">
                                    <Clock className="h-4 w-4" />
                                    <span>ปิดรับแทง: {formatTime(period.closeAt)}</span>
                                  </div>
                                  <div className="flex items-center gap-2 text-sm text-gray-600">
                                    <Calendar className="h-4 w-4" />
                                    <span>{formatDate(period.closeAt)}</span>
                                  </div>
                                </div>

                                {/* แสดงผลหวยถ้ามี */}
                                {period.status === "closed" && period.result && (
                                  <div className="mt-3 pt-3 border-t border-gray-200">
                                    <p className="text-xs font-semibold text-gray-700 mb-2">
                                      ผลหวย:
                                    </p>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                      {period.result["3บน"] && (
                                        <div className="bg-white p-2 rounded border">
                                          <div className="text-xs text-gray-500">3 บน</div>
                                          <div className="text-sm font-bold text-blue-600">
                                            {period.result["3บน"]}
                                          </div>
                                        </div>
                                      )}
                                      {period.result["2ล่าง"] && (
                                        <div className="bg-white p-2 rounded border">
                                          <div className="text-xs text-gray-500">2 ล่าง</div>
                                          <div className="text-sm font-bold text-blue-600">
                                            {period.result["2ล่าง"]}
                                          </div>
                                        </div>
                                      )}
                                      {period.result["3โต้ด"] && (
                                        <div className="bg-white p-2 rounded border">
                                          <div className="text-xs text-gray-500">3 โต้ด</div>
                                          <div className="text-sm font-bold text-blue-600">
                                            {period.result["3โต้ด"]}
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                )}
                              </div>

                              <div className="ml-4">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    router.push(`/lottery-betting?pid=${period._id}`);
                                  }}
                                  className="border-blue-200 text-blue-600 hover:bg-blue-50"
                                >
                                  {period.status === "open" ? "แทงหวย" : "ดูรายละเอียด"}
                                  <ArrowRight className="h-4 w-4 ml-1" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
